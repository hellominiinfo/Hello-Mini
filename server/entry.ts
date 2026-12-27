import { handle } from "./app";
/** Bundled to netlify/functions/sitraya/server.mjs. `ip` and `geo` (country, city) are given by the platform. */
export default { fetch: (req: Request, ip?: string, geo?: unknown) => handle(req, ip, geo) };
