import { ensureSchema } from "./db";
import { purgePages } from "./cache";
import { route, securityHeaders } from "./routes";
import { errorResponse, json, setClientGeo, setClientIp } from "./util";

/** Requests after which the ready-made pages on the CDN are out of date. */
const CHANGES = /^\/api\/(orders$|admin\/(cfg|delivery|categories|settings|products|stock|orders)(\/|$))/;

/** One function serves every dynamic route (pages, API, images, feed). */
export async function handle(req: Request, ip?: string, geo?: unknown): Promise<Response> {
  setClientIp(req, ip);
  setClientGeo(req, geo);
  const url = new URL(req.url);
  let path = url.pathname;
  if (!path.startsWith("/") || path.includes("..") || path.length > 300) path = "/404";
  let res: Response;
  try {
    await ensureSchema();
    res = (await route(req, path)) ?? (path.startsWith("/api/") ? json({ error: "Not found", code: "not_found" }, 404) : new Response("Page not found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } }));
  } catch (e) {
    res = errorResponse(e);
  }
  if (req.method !== "GET" && res.ok && CHANGES.test(path)) await purgePages();
  const h = new Headers(res.headers);
  for (const [k, v] of Object.entries(securityHeaders(req))) if (!h.has(k)) h.set(k, v);
  return new Response(res.body, { status: res.status, headers: h });
}
