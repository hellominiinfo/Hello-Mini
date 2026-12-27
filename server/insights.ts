/** Visitor tracking: which app and country people come from, what they look at, and the step where they leave. */
import { z } from "zod";
import { sql } from "./db";
import { rateLimit, requireAdmin } from "./auth";
import { getSettings } from "./store";
import { BOT } from "./extras";
import { HttpError, clientGeo, clientIp, json, readJson, sha256 } from "./util";

// ---------------------------------------------------------------- where did this visit come from?
const HOSTS: [RegExp, string][] = [
  [/(^|\.)(facebook\.com|fb\.com|fb\.me|fb\.watch)$/, "facebook"], [/(^|\.)(messenger\.com|m\.me)$/, "messenger"],
  [/(^|\.)instagram\.com$/, "instagram"], [/(^|\.)threads\.(net|com)$/, "threads"], [/(^|\.)tiktok\.com$/, "tiktok"],
  [/(^|\.)(whatsapp\.com|wa\.me)$/, "whatsapp"], [/(^|\.)(youtube\.com|youtu\.be)$/, "youtube"],
  [/(^|\.)google\.[a-z.]{2,6}$/, "google"], [/(^|\.)bing\.com$/, "bing"], [/(^|\.)(duckduckgo\.com|yahoo\.com|yandex\.[a-z]+)$/, "search"],
  [/(^|\.)(t\.me|telegram\.(org|me))$/, "telegram"], [/(^|\.)(twitter\.com|t\.co|x\.com)$/, "x"], [/(^|\.)pinterest\.[a-z.]{2,6}$/, "pinterest"],
  [/(^|\.)linkedin\.com$|^lnkd\.in$/, "linkedin"], [/(^|\.)(imo\.im|imo\.com)$/, "imo"],
];
const APP_REF: [RegExp, string][] = [
  [/com\.whatsapp/, "whatsapp"], [/com\.facebook\.orca/, "messenger"], [/com\.facebook/, "facebook"], [/com\.instagram/, "instagram"],
  [/musically|ugc\.trill/, "tiktok"], [/org\.telegram/, "telegram"], [/com\.google\.android\.youtube/, "youtube"], [/com\.google/, "google"], [/com\.imo/, "imo"],
];
const ALIAS: Record<string, string> = { fb: "facebook", ig: "instagram", insta: "instagram", wa: "whatsapp", tt: "tiktok", yt: "youtube", msg: "messenger", tg: "telegram", an: "facebook", facebook_ads: "facebook", instagram_ads: "instagram", twitter: "x" };

/** The app's own browser says its name in the user agent; that works even when the app hides the link's origin. */
export function appOf(ua: string): string {
  if (/Instagram/i.test(ua)) return "instagram";
  if (/Threads|Barcelona/i.test(ua)) return "threads";
  if (/MessengerForiOS|FB_IAB\/MESSENGER|FBAN\/Messenger|Orca-Android/i.test(ua)) return "messenger";
  if (/FBAN|FBAV|FB_IAB|FBIOS/i.test(ua)) return "facebook";
  if (/musical_ly|BytedanceWebview|TikTok|trill_/i.test(ua)) return "tiktok";
  if (/WhatsApp/i.test(ua)) return "whatsapp";
  if (/Telegram/i.test(ua)) return "telegram";
  if (/Snapchat/i.test(ua)) return "snapchat";
  if (/Pinterest/i.test(ua)) return "pinterest";
  if (/\bimo/i.test(ua)) return "imo";
  return "";
}
export type First = { ref: string; q: string; own?: string };
export function sourceOf(first: First, ua: string): { src: string; medium: string; campaign: string; host: string; inApp: boolean } {
  let q = new URLSearchParams();
  try { q = new URLSearchParams(first.q); } catch { /* no query */ }
  const clean = (v: string | null, n = 60) => String(v || "").trim().toLowerCase().replace(/[^\p{L}\p{N} ._-]/gu, "").slice(0, n);
  const app = appOf(ua);
  let host = "";
  try { host = first.ref ? new URL(first.ref).host.toLowerCase().replace(/^www\./, "") : ""; } catch { /* odd referrer */ }
  if (host && first.own && host === first.own.replace(/^www\./, "")) host = "";
  let medium = clean(q.get("utm_medium"), 40);
  const campaign = clean(q.get("utm_campaign"), 80);
  const utm = clean(q.get("utm_source") || q.get("s"), 40);
  const paid = /cpc|paid|ads?$/.test(medium) || q.has("gclid") || q.has("gbraid") || q.has("wbraid") || q.has("ttclid");
  let src = utm ? ALIAS[utm] || utm : "";
  if (!src && /^android-app:/.test(first.ref)) src = (APP_REF.find((x) => x[0].test(first.ref)) || ["", ""])[1] as string;
  if (!src) src = app;
  if (!src && host) src = (HOSTS.find((x) => x[0].test(host)) || ["", ""])[1] as string;
  if (!src && q.has("fbclid")) src = "facebook";
  if (!src && q.has("ttclid")) src = "tiktok";
  if (!src && (q.has("gclid") || q.has("gbraid") || q.has("wbraid"))) src = "google";
  if (!src && host) src = "website";
  if (!medium && paid) medium = "ad";
  return { src: src || "direct", medium, campaign, host: host.slice(0, 80), inApp: !!app };
}
export function deviceOf(ua: string): { device: string; os: string; browser: string } {
  const os = /iPad|iPhone|iPod/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS X/.test(ua) ? "macOS" : /Linux|CrOS/.test(ua) ? "Linux" : "";
  const device = /iPad|Tablet/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua)) ? "tablet" : /Mobi|iPhone|Android/.test(ua) ? "phone" : "computer";
  const browser = appOf(ua) ? "app" : /Edg\//.test(ua) ? "Edge" : /OPR|Opera/.test(ua) ? "Opera" : /SamsungBrowser/.test(ua) ? "Samsung" : /UCBrowser/.test(ua) ? "UC" : /Firefox|FxiOS/.test(ua) ? "Firefox" : /Chrome|CriOS/.test(ua) ? "Chrome" : /Safari/.test(ua) ? "Safari" : "";
  return { device, os, browser };
}

// ---------------------------------------------------------------- collecting
/** How far each action takes the visitor: 1 opened the site … 7 ordered. */
const STEP: Record<string, number> = { view: 2, add: 3, checkout: 4, field: 5, place: 6 };
export const EVENTS = ["page", "view", "photo", "size", "add", "remove", "bag", "checkout", "field", "error", "place", "search", "cat", "sec", "wa", "call", "track", "wish", "lang", "video", "fit", "link"] as const;
const beacon = z.object({
  v: z.string().regex(/^[a-z0-9]{12,40}$/),
  s: z.string().regex(/^[a-z0-9]{12,40}$/),
  first: z.object({ ref: z.string().max(600).default(""), q: z.string().max(1500).default(""), path: z.string().max(200).default("/"), lang: z.enum(["bn", "en"]).default("bn"), nw: z.boolean().default(false) }).optional(),
  dur: z.number().int().min(0).max(6 * 3600).default(0),
  ev: z.array(z.object({ e: z.enum(EVENTS), p: z.string().regex(/^[A-Za-z0-9_-]{0,40}$/).default(""), x: z.string().max(80).default(""), a: z.number().int().min(0).max(3600_000).default(0) })).max(60).default([]),
});
const none = () => new Response(null, { status: 204 });
/** Free text is only ever a search word, and never something that looks like a phone number or an email. */
const safeVal = (v: string) => (/\d[\d\s-]{6,}|@/.test(v) ? "•••" : v.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 80));

export async function collect(req: Request): Promise<Response> {
  const ua = (req.headers.get("user-agent") || "").slice(0, 400);
  if (!ua || (BOT.test(ua) && !appOf(ua))) return none();
  const sfs = req.headers.get("sec-fetch-site");
  if (sfs && sfs !== "same-origin") return none();
  const b = beacon.parse(await readJson(req, 16 * 1024));
  const s = await getSettings();
  if (!s.site.track.on) return none();
  try { await rateLimit(`t:ip:${clientIp(req)}`, 300, 10 * 60); await rateLimit(`t:s:${b.s}`, 120, 10 * 60); } catch { return none(); }
  const db = sql();
  const vid = sha256("v|" + b.v).slice(0, 24);
  const step = b.ev.reduce((m, x) => Math.max(m, STEP[x.e] || 1), 1);
  const lastOf = (e: string) => { for (let i = b.ev.length - 1; i >= 0; i--) if (b.ev[i].e === e) return b.ev[i]; return null; };
  const tail = b.ev[b.ev.length - 1], fld = lastOf("field"), err = lastOf("error"), sec = lastOf("sec"), prod = lastOf("view");
  const url = new URL(req.url);
  await db.begin(async (tx) => {
    const have = await tx`select 1 from visits where id = ${b.s}`;
    if (!have.length) {
      const f = b.first || { ref: "", q: "", path: "/", lang: "bn" as const, nw: false };
      const src = sourceOf({ ref: f.ref, q: f.q, own: url.host }, ua), d = deviceOf(ua), g = clientGeo(req);
      const path = /^\/[A-Za-z0-9/_-]{0,120}$/.test(f.path) ? f.path : "/";
      await tx`insert into visits (id, vid, is_new, src, medium, campaign, ref_host, in_app, country, region, city, device, os, browser, lang, landing)
        values (${b.s}, ${vid}, ${f.nw}, ${src.src}, ${src.medium}, ${src.campaign}, ${src.host}, ${src.inApp}, ${g.country}, ${g.region}, ${g.city}, ${d.device}, ${d.os}, ${d.browser}, ${f.lang}, ${path}) on conflict (id) do nothing`;
    }
    const upd = await tx<{ n_events: number }[]>`update visits set last_at = now(), dur = greatest(dur, ${b.dur}), step = greatest(step, ${step}), n_events = n_events + ${b.ev.length},
        last_ev = case when ${tail ? tail.e : ""} <> '' then ${tail ? tail.e : ""} else last_ev end,
        last_val = case when ${tail ? tail.e : ""} <> '' then ${tail ? safeVal(tail.x) : ""} else last_val end,
        last_field = case when ${fld ? fld.x : ""} <> '' then ${fld ? safeVal(fld.x) : ""} else last_field end,
        last_err = case when ${err ? err.x : ""} <> '' then ${err ? safeVal(err.x) : ""} else last_err end,
        last_sec = case when ${sec ? sec.x : ""} <> '' then ${sec ? safeVal(sec.x) : ""} else last_sec end,
        last_pid = case when ${prod ? prod.p : ""} <> '' then ${prod ? prod.p : ""} else last_pid end
      where id = ${b.s} and vid = ${vid} returning n_events`;
    // one visit never writes more than 400 lines, whatever the browser sends
    if (upd.length && b.ev.length && upd[0].n_events <= 400) {
      const now = Date.now();
      await tx`insert into visit_events ${tx(b.ev.map((x) => ({ visit_id: b.s, at: new Date(now - x.a), ev: x.e, pid: x.p, val: safeVal(x.x) })), "visit_id", "at", "ev", "pid", "val")}`;
    }
  });
  if (Math.random() < 0.01) {
    await db`delete from visit_events where at < now() - make_interval(days => ${s.site.track.days})`;
    await db`delete from visits where started_at < now() - make_interval(days => ${Math.max(400, s.site.track.days)})`;
  }
  return none();
}

/** Called by the server itself when an order is saved, so the last step is always true. */
export async function markOrdered(sess: string, ref: string, total: number): Promise<void> {
  if (!/^[a-z0-9]{12,40}$/.test(sess || "")) return;
  const r = await sql()`update visits set step = 7, order_ref = ${ref}, value = value + ${total}, last_ev = 'order', last_at = now() where id = ${sess}`;
  if (r.count) await sql()`insert into visit_events (visit_id, ev, val) values (${sess}, 'order', ${ref})`;
}

// ---------------------------------------------------------------- reading (admin)
const DAY = 864e5, BD = 6 * 36e5;
function range(url: URL): { from: Date; to: Date; days: number } {
  const day = (v: string | null) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? Date.parse(v + "T00:00:00Z") - BD : NaN);
  const today = Math.floor((Date.now() + BD) / DAY) * DAY - BD;
  let to = day(url.searchParams.get("to")), from = day(url.searchParams.get("from"));
  if (isNaN(to)) to = today;
  if (isNaN(from)) from = to - 6 * DAY;
  if (from > to) [from, to] = [to, from];
  if (to - from > 400 * DAY) from = to - 400 * DAY;
  return { from: new Date(from), to: new Date(to + DAY), days: Math.round((to - from) / DAY) + 1 };
}
export async function insights(req: Request, url: URL): Promise<Response> {
  await requireAdmin(req, "insights");
  const db = sql(), { from, to, days } = range(url);
  const src = (url.searchParams.get("src") || "").slice(0, 40), cc = (url.searchParams.get("cc") || "").slice(0, 2);
  const W = () => db`started_at >= ${from} and started_at < ${to} ${src ? db`and src = ${src}` : db``} ${cc ? db`and country = ${cc}` : db``}`;
  const totals = (a: Date, b: Date) => db`select count(*)::int as visits, count(distinct vid)::int as people, count(*) filter (where is_new)::int as fresh, coalesce(avg(dur), 0)::int as dur,
      count(*) filter (where step >= 2)::int as s2, count(*) filter (where step >= 3)::int as s3, count(*) filter (where step >= 4)::int as s4, count(*) filter (where step >= 5)::int as s5,
      count(*) filter (where step >= 6)::int as s6, count(*) filter (where step >= 7)::int as s7, coalesce(sum(value), 0)::int as value
      from visits where started_at >= ${a} and started_at < ${b} ${src ? db`and src = ${src}` : db``} ${cc ? db`and country = ${cc}` : db``}`;
  const by = (col: string, lim = 12) => db`select ${db(col)} as k, count(*)::int as n, count(*) filter (where step >= 3)::int as c, count(*) filter (where step >= 7)::int as o, coalesce(sum(value), 0)::int as v from visits where ${W()} group by 1 order by n desc limit ${lim}`;
  const prevFrom = new Date(from.getTime() - days * DAY);
  const [now, prev, perDay, sources, camps, countries, cities, devices, products, searches, stuckField, stuckErr, sections, live, recent, hours] = await Promise.all([
    totals(from, to), totals(prevFrom, from),
    db`select to_char(started_at at time zone 'Asia/Dhaka', 'YYYY-MM-DD') as d, count(*)::int as n, count(*) filter (where step >= 7)::int as o from visits where ${W()} group by 1 order by 1`,
    by("src"),
    db`select campaign as k, src, count(*)::int as n, count(*) filter (where step >= 7)::int as o, coalesce(sum(value), 0)::int as v from visits where ${W()} and campaign <> '' group by 1, 2 order by n desc limit 10`,
    by("country", 20),
    db`select city as k, country, count(*)::int as n, count(*) filter (where step >= 7)::int as o from visits where ${W()} and city <> '' group by 1, 2 order by n desc limit 10`,
    by("device", 4),
    db`select e.pid as k, count(distinct e.visit_id) filter (where e.ev = 'view')::int as views, count(distinct e.visit_id) filter (where e.ev = 'add')::int as adds,
        count(distinct e.visit_id) filter (where e.ev = 'view' and v.step >= 7)::int as orders
        from visit_events e join visits v on v.id = e.visit_id where ${W()} and e.pid <> '' and e.ev in ('view', 'add') group by 1 order by views desc limit 15`,
    db`select lower(e.val) as k, count(distinct e.visit_id)::int as n, bool_or(e.pid = 'none') as nothing from visit_events e join visits v on v.id = e.visit_id where ${W()} and e.ev = 'search' and e.val <> '' group by 1 order by n desc limit 12`,
    db`select last_field as k, count(*)::int as n from visits where ${W()} and step in (4, 5, 6) group by 1 order by n desc limit 10`,
    db`select last_err as k, count(*)::int as n from visits where ${W()} and step between 3 and 6 and last_err <> '' group by 1 order by n desc limit 8`,
    db`select e.val as k, count(distinct e.visit_id)::int as n from visit_events e join visits v on v.id = e.visit_id where ${W()} and e.ev = 'sec' group by 1 order by n desc limit 20`,
    db`select count(*)::int as n from visits where last_at > now() - interval '5 minutes'`,
    db`select id, started_at, last_at, src, medium, campaign, country, city, device, os, step, dur, last_ev, last_val, last_field, last_err, last_sec, last_pid, order_ref, value, is_new, landing from visits where ${W()} order by started_at desc limit 40`,
    db`select extract(hour from started_at at time zone 'Asia/Dhaka')::int as h, count(*)::int as n from visits where ${W()} group by 1 order by 1`,
  ]);
  return json({
    from: from.toISOString(), to: to.toISOString(), days, now: now[0], prev: prev[0], perDay, sources, camps, countries, cities, devices, products, searches, stuckField, stuckErr, sections, live: live[0].n, hours,
    recent: recent.map((r) => ({ ...r, started_at: r.started_at.getTime(), last_at: r.last_at.getTime() })),
  });
}
export async function insightVisit(req: Request, id: string): Promise<Response> {
  await requireAdmin(req, "insights");
  const [v] = await sql()<{ vid: string }[]>`select vid from visits where id = ${id}`;
  if (!v) throw new HttpError(404, "Visit not found.", "not_found");
  const [ev, others] = await Promise.all([
    sql()<{ at: Date; ev: string; pid: string; val: string }[]>`select at, ev, pid, val from visit_events where visit_id = ${id} order by at, id limit 400`,
    sql()<{ n: number }[]>`select count(*)::int as n from visits where vid = ${v.vid}`,
  ]);
  return json({ events: ev.map((e) => ({ ...e, at: e.at.getTime() })), visits: others[0].n });
}
