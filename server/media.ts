/** Uploaded images are kept in Postgres and served with long-lived cache headers (Netlify's CDN caches them). */
import { sql } from "./db";
import { HttpError, randomId } from "./util";

const MAX_BYTES = 2_500_000;

function sniff(b: Buffer): string | null {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b.length > 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  if (b.length > 6 && (b.toString("ascii", 0, 6) === "GIF87a" || b.toString("ascii", 0, 6) === "GIF89a")) return "image/gif";
  return null; // SVG and everything else is refused (SVG can carry scripts)
}

export async function saveImage(dataUrl: unknown, by: string): Promise<string> {
  const m = /^data:image\/(png|jpeg|webp|gif);base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ""));
  if (!m) throw new HttpError(400, "Upload a JPG, PNG, WebP or GIF image.", "bad_image");
  const bytes = Buffer.from(m[2], "base64");
  if (bytes.length > MAX_BYTES) throw new HttpError(413, "Image is too large (max 2.5 MB after resizing).", "too_large");
  const mime = sniff(bytes);
  if (!mime) throw new HttpError(400, "That file is not a real image.", "bad_image");
  const id = randomId("", 15).slice(0, 20);
  await sql()`insert into media (id, mime, bytes, size, created_by) values (${id}, ${mime}, ${bytes}, ${bytes.length}, ${by})`;
  return `/m/${id}`;
}

/** The widths the shop asks for: phone cards, large cards, and full-width slides. */
export const SIZES = [480, 960, 1600];
export async function saveSizes(id: string, list: unknown): Promise<void> {
  if (!Array.isArray(list) || list.length > SIZES.length) throw new HttpError(400, "Picture sizes are not valid.", "bad_image");
  for (const x of list as { w?: number; data?: string }[]) {
    const m = /^data:image\/(?:webp|jpeg|png);base64,([A-Za-z0-9+/=]+)$/.exec(String(x?.data || ""));
    if (!m || !SIZES.includes(Number(x.w))) throw new HttpError(400, "Picture sizes are not valid.", "bad_image");
    const bytes = Buffer.from(m[1], "base64"), mime = sniff(bytes);
    if (!mime || bytes.length > 1_200_000) throw new HttpError(400, "Picture sizes are not valid.", "bad_image");
    await sql()`insert into media_sizes (media_id, w, mime, bytes) select ${id}, ${Number(x.w)}, ${mime}, ${bytes} where exists (select 1 from media where id = ${id}) on conflict (media_id, w) do nothing`;
  }
}
export async function mediaTodo(): Promise<string[]> {
  const rows = await sql()<{ id: string }[]>`select id from media m where mime <> 'image/gif' and not exists (select 1 from media_sizes s where s.media_id = m.id) order by created_at desc limit 40`;
  return rows.map((r) => r.id);
}

export async function serveImage(id: string, w = 0): Promise<Response> {
  if (!/^[A-Za-z0-9]{8,40}$/.test(id)) return new Response("Not found", { status: 404 });
  const want = SIZES.includes(w) ? w : 0;
  let small = true;
  let rows = want ? await sql()<{ mime: string; bytes: Buffer }[]>`select mime, bytes from media_sizes where media_id = ${id} and w = ${want}` : [];
  // once the small copies exist, a width without its own copy means the picture itself is smaller than that
  if (!rows.length) { small = !want || (await sql()`select 1 from media_sizes where media_id = ${id} limit 1`).length > 0; rows = await sql()<{ mime: string; bytes: Buffer }[]>`select mime, bytes from media where id = ${id}`; }
  if (!rows.length) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(rows[0].bytes), {
    headers: {
      "content-type": rows[0].mime,
      // the big picture stands in for a small copy that does not exist yet, so it is kept only briefly under that address
      "cache-control": small ? "public, max-age=31536000, immutable" : "public, max-age=600",
      ...(small ? { "netlify-cdn-cache-control": "public, durable, max-age=31536000, immutable" } : {}),
      "x-content-type-options": "nosniff",
      "content-security-policy": "default-src 'none'; sandbox",
    },
  });
}
