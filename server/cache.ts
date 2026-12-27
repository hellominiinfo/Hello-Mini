/** Pages are kept on Netlify's CDN so they open at once. After a change in the admin panel the copies are thrown away. */
import { env } from "./util";
export const PAGE_TAG = "shop";
/** Visitors always get the ready copy; a copy older than 30 seconds is renewed in the background. */
export const pageCache = {
  "cache-control": "public, max-age=0, must-revalidate",
  "netlify-cdn-cache-control": "public, durable, s-maxage=30, stale-while-revalidate=3600",
  "netlify-cache-tag": PAGE_TAG,
  // links from Facebook, TikTok… carry extra words (fbclid, utm_…); they all share one copy of the page
  "netlify-vary": "query=preview",
};
export async function purgePages(): Promise<void> {
  const token = env("NETLIFY_PURGE_API_TOKEN"), site = (globalThis as any).Netlify?.context?.site?.id || env("SITE_ID");
  if (!token || !site) return; // not on Netlify
  try {
    const r = await fetch("https://api.netlify.com/api/v1/purge", { method: "POST", signal: AbortSignal.timeout(2500),
      headers: { "content-type": "application/json", authorization: `Bearer ${token}` }, body: JSON.stringify({ site_id: site, cache_tags: [PAGE_TAG] }) });
    if (!r.ok) console.warn("page cache not cleared", r.status);
  } catch (e) { console.warn("page cache not cleared", e); }
}
