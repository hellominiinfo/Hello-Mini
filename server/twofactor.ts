/** Two-step sign-in (the 6-digit code from an authenticator app), recovery codes, and the list of signed-in devices. */
import crypto from "node:crypto";
import { sql } from "./db";
import { audit, currentSession, rateLimit, requireAdmin, verifyPassword } from "./auth";
import { getCfg } from "./store";
import { HttpError, decrypt, encrypt, env, json, readJson, safeEqual, sha256 } from "./util";
import { z } from "zod";

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
export function base32(buf: Buffer): string {
  let bits = 0, v = 0, out = "";
  for (const b of buf) { v = (v << 8) | b; bits += 8; while (bits >= 5) { out += B32[(v >>> (bits - 5)) & 31]; bits -= 5; } }
  return bits ? out + B32[(v << (5 - bits)) & 31] : out;
}
function unbase32(s: string): Buffer {
  let bits = 0, v = 0; const out: number[] = [];
  for (const c of s) { v = (v << 5) | B32.indexOf(c); bits += 5; if (bits >= 8) { out.push((v >>> (bits - 8)) & 255); bits -= 8; } }
  return Buffer.from(out);
}
export function totpAt(secret: string, step: number): string {
  const m = Buffer.alloc(8); m.writeBigUInt64BE(BigInt(step));
  const h = crypto.createHmac("sha1", unbase32(secret)).update(m).digest(), o = h[19] & 15;
  return String(((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000)).padStart(6, "0");
}
/** Returns the time step the code belongs to (one step of clock drift allowed), or 0. */
export function checkTotp(secret: string, code: string, lastStep = 0, now = Date.now()): number {
  if (!/^\d{6}$/.test(code)) return 0;
  const cur = Math.floor(now / 30000);
  for (const s of [cur, cur - 1, cur + 1]) if (s > lastStep && safeEqual(totpAt(secret, s), code)) return s;
  return 0;
}
const normCode = (c: string) => c.toUpperCase().replace(/[^A-Z0-9]/g, "");

/** Second step at sign-in. Throws need_code when a code is needed, bad_code when it is wrong. */
export async function secondStep(adminId: string, codeRaw: string): Promise<void> {
  if (env("DISABLE_2FA") === "1") return; // emergency switch in Netlify if the owner loses the phone and the recovery codes
  const [a] = await sql()<{ totp: string | null; totp_step: string; recovery: string[]; name: string }[]>`select totp, totp_step::text, recovery, name from admins where id = ${adminId}`;
  if (!a || !a.totp) return;
  const code = String(codeRaw || "").trim();
  if (!code) throw new HttpError(401, "Enter the 6-digit code from your authenticator app.", "need_code");
  await rateLimit(`totp:${adminId}`, 8, 15 * 60);
  if (/^\d{6}$/.test(code)) {
    let step = 0;
    try { step = checkTotp(decrypt(a.totp), code, Number(a.totp_step)); } catch { /* APP_SECRET changed: a recovery code still works */ }
    // each code works once
    if (step && (await sql()`update admins set totp_step = ${step} where id = ${adminId} and totp_step < ${step}`).count === 1) return;
  } else {
    const h = sha256("rc|" + normCode(code));
    const r = await sql()`update admins set recovery = recovery - ${h}::text where id = ${adminId} and recovery ? ${h}::text`;
    if (r.count === 1) { await audit(a.name, "Recovery code used to sign in", ""); return; }
  }
  await audit("System", "Wrong two-step code", a.name);
  throw new HttpError(401, "That code is not correct. Use the newest code in the app.", "bad_code");
}

export async function securityInfo(req: Request): Promise<Response> {
  const a = await requireAdmin(req);
  const cur = currentSession(req);
  const [[me], ses] = await Promise.all([
    sql()<{ on: boolean; left: number }[]>`select totp is not null as "on", jsonb_array_length(recovery) as left from admins where id = ${a.id}`,
    sql()<{ id_hash: string; created_at: Date; seen_at: Date; ua: string; ip: string }[]>`select id_hash, created_at, seen_at, ua, ip from sessions where admin_id = ${a.id} and expires_at > now() order by seen_at desc limit 30`,
  ]);
  return json({ twofa: me.on, codesLeft: me.left, sessions: ses.map((s) => ({ id: s.id_hash.slice(0, 16), at: s.created_at.getTime(), seen: s.seen_at.getTime(), ua: s.ua || "", ip: s.ip || "", me: s.id_hash === cur })) });
}
export async function endSessions(req: Request): Promise<Response> {
  const a = await requireAdmin(req);
  const b = z.object({ id: z.string().regex(/^[0-9a-f]{16}$/).optional(), others: z.boolean().optional() }).parse(await readJson(req, 512));
  const cur = currentSession(req);
  if (b.others) await sql()`delete from sessions where admin_id = ${a.id} and id_hash <> ${cur}`;
  else if (b.id) await sql()`delete from sessions where admin_id = ${a.id} and left(id_hash, 16) = ${b.id} and id_hash <> ${cur}`;
  await audit(a.name, "Signed out other devices", b.others ? "all" : "one");
  return securityInfo(req);
}
export async function twofaStart(req: Request): Promise<Response> {
  const a = await requireAdmin(req, "dashboard", "view");
  await rateLimit(`2fas:${a.id}`, 10, 15 * 60);
  const [row] = await sql()<{ on: boolean }[]>`select totp is not null as "on" from admins where id = ${a.id}`;
  if (row.on) throw new HttpError(400, "Two-step sign-in is already on.", "on");
  const secret = base32(crypto.randomBytes(20));
  await sql()`update admins set totp_pending = ${encrypt(secret)} where id = ${a.id}`;
  const shop = String((await getCfg()).brand?.name || "Shop");
  return json({ secret, uri: `otpauth://totp/${encodeURIComponent(shop + ":" + a.email)}?secret=${secret}&issuer=${encodeURIComponent(shop)}` });
}
export async function twofaConfirm(req: Request): Promise<Response> {
  const a = await requireAdmin(req);
  await rateLimit(`2fac:${a.id}`, 15, 15 * 60);
  const b = z.object({ code: z.string().max(10) }).parse(await readJson(req, 512));
  const [row] = await sql()<{ totp_pending: string | null }[]>`select totp_pending from admins where id = ${a.id}`;
  if (!row.totp_pending) throw new HttpError(400, "Start again.", "invalid");
  const step = checkTotp(decrypt(row.totp_pending), b.code.trim());
  if (!step) throw new HttpError(400, "That code is not correct. Wait for the next code and try again.", "bad_code");
  const codes = Array.from({ length: 8 }, () => base32(crypto.randomBytes(5)).slice(0, 8)).map((c) => c.slice(0, 4) + "-" + c.slice(4));
  // letters only would be mistaken for nothing else; a 6-digit app code can never look like a recovery code
  await sql()`update admins set totp = totp_pending, totp_pending = null, totp_step = ${step}, recovery = ${sql().json(codes.map((c) => sha256("rc|" + normCode(c))))} where id = ${a.id}`;
  await sql()`delete from sessions where admin_id = ${a.id} and id_hash <> ${currentSession(req)}`;
  await audit(a.name, "Two-step sign-in turned on", "");
  return json({ codes });
}
export async function twofaOff(req: Request): Promise<Response> {
  const a = await requireAdmin(req);
  await rateLimit(`2fao:${a.id}`, 8, 15 * 60);
  const b = z.object({ password: z.string().max(200) }).parse(await readJson(req, 512));
  const [row] = await sql()<{ pass_hash: string }[]>`select pass_hash from admins where id = ${a.id}`;
  if (!(await verifyPassword(b.password, row.pass_hash))) throw new HttpError(400, "Your password is not correct.", "bad_password");
  await sql()`update admins set totp = null, totp_pending = null, recovery = '[]'::jsonb where id = ${a.id}`;
  await audit(a.name, "Two-step sign-in turned off", "");
  return json({ ok: true });
}
