import { neon } from "@neondatabase/serverless";
import { getAccountAuth } from "../../../lib/account-auth";
import { isFormat, isFormattedNotes } from "../../../lib/notes";

const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const respond = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

async function userId() {
  const auth = getAccountAuth();
  if (!auth) return null;
  const { data } = await auth.getSession();
  return data?.user?.id ?? null;
}

export async function GET(request: Request) {
  try {
    const owner = await userId();
    if (!owner) return respond({ error: "Sign in to open your private history." }, 401);
    const sql = neon(process.env.DATABASE_URL!);
    const query = new URL(request.url).searchParams;
    const draft = query.get("draft");
    if (draft !== null) {
      if (!uuid.test(draft)) return respond({ error: "Invalid draft identifier." }, 400);
      const [row] = await sql`SELECT payload FROM neatnotes_drafts WHERE owner_id = ${owner} AND id = ${draft}`;
      return row ? respond({ draft: row.payload }) : respond({ error: "Draft not found." }, 404);
    }
    const page = Number(query.get("page") ?? 1);
    if (!Number.isSafeInteger(page) || page < 1 || page > 10000) return respond({ error: "Invalid history page." }, 400);
    const offset = (page - 1) * 25;
    const search = query.get("q")?.trim().slice(0, 255) ?? "";
    const [drafts, downloads] = await sql.transaction([
      sql`SELECT id, name, updated_at AS date FROM neatnotes_drafts WHERE owner_id = ${owner}
        AND position(lower(${search}) in lower(name)) > 0 ORDER BY updated_at DESC, id DESC LIMIT 26 OFFSET ${offset}`,
      sql`SELECT id, name, download_name, bytes, created_at AS date, file_key IS NOT NULL AS available
        FROM neatnotes_downloads WHERE owner_id = ${owner}
        AND (position(lower(${search}) in lower(name)) > 0 OR position(lower(${search}) in lower(coalesce(download_name, ''))) > 0)
        ORDER BY created_at DESC, id DESC LIMIT 26 OFFSET ${offset}`,
    ]);
    return respond({ drafts: drafts.slice(0, 25), downloads: downloads.slice(0, 25), hasMore: drafts.length > 25 || downloads.length > 25 });
  } catch {
    return respond({ error: "Could not load your account history." }, 503);
  }
}

export async function POST(request: Request) {
  try {
    const owner = await userId();
    if (!owner) return respond({ error: "Sign in to save to your private history." }, 401);
    if (request.headers.get("sec-fetch-site") === "cross-site" ||
        !request.headers.get("content-type")?.startsWith("application/json")) {
      return respond({ error: "Use a same-site JSON request." }, 400);
    }
    if (Number(request.headers.get("content-length")) > 1_000_000) {
      return respond({ error: "Request is too large." }, 413);
    }
    const source = await request.text();
    if (Buffer.byteLength(source) > 1_000_000) return respond({ error: "Request is too large." }, 413);
    let body;
    try { body = JSON.parse(source); }
    catch { return respond({ error: "Invalid JSON." }, 400); }
    if (typeof body?.id !== "string" || !uuid.test(body.id) || typeof body.name !== "string" ||
        !body.name.trim() || body.name.length > 255) return respond({ error: "Invalid history entry." }, 400);
    const sql = neon(process.env.DATABASE_URL!);
    if (body.kind === "download" && Number.isSafeInteger(body.bytes) && body.bytes > 0 && body.bytes <= 100 * 1024 * 1024) {
      const downloadName = typeof body.downloadName === "string" && body.downloadName.trim() ? body.downloadName.slice(0, 255) : body.name;
      await sql`INSERT INTO neatnotes_downloads (owner_id, id, name, bytes, download_name) VALUES (${owner}, ${body.id}, ${body.name}, ${body.bytes}, ${downloadName})
        ON CONFLICT (owner_id, id) DO NOTHING`;
    } else if (body.kind === "draft" && isFormattedNotes(body.notes) && isFormat(body.format) && typeof body.pretty === "boolean") {
      const sourceName = typeof body.sourceName === "string" ? body.sourceName.trim().slice(0, 255) : undefined;
      const payload = JSON.stringify({ notes: body.notes, format: body.format, pretty: body.pretty, sourceName });
      await sql`INSERT INTO neatnotes_drafts (owner_id, id, name, payload) VALUES (${owner}, ${body.id}, ${body.name}, ${payload}::jsonb)
        ON CONFLICT (owner_id, id) DO UPDATE SET name = excluded.name, payload = excluded.payload, updated_at = now()`;
    } else {
      return respond({ error: "Invalid history entry." }, 400);
    }
    return respond({ saved: true });
  } catch {
    return respond({ error: "Could not save to your account history." }, 503);
  }
}
