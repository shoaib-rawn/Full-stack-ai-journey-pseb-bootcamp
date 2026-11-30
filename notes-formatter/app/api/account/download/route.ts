import { createHash } from "node:crypto";
import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { neon } from "@neondatabase/serverless";
import { getAccountAuth } from "../../../../lib/account-auth";

const bucket = "neatnotes-downloads";
const limit = 4 * 1024 * 1024;
const noStore = { "Cache-Control": "private, no-store" };
const respond = (error: string, status: number) => Response.json({ error }, { status, headers: noStore });

async function findDownload(request: Request) {
  const auth = getAccountAuth();
  const session = auth ? await auth.getSession() : null;
  const owner = session?.data?.user?.id;
  if (!owner) return respond("Sign in to access saved files.", 401);
  const id = new URL(request.url).searchParams.get("id") ?? "";
  if (!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)) return respond("Invalid download identifier.", 400);
  const sql = neon(process.env.DATABASE_URL!);
  const [row] = await sql`SELECT name, download_name, bytes, file_key FROM neatnotes_downloads WHERE owner_id = ${owner} AND id = ${id}`;
  if (!row) return respond("Download not found.", 404);
  return { row, sql, owner, id };
}

function storage() {
  const { AWS_ENDPOINT_URL_S3, AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY } = process.env;
  if (!AWS_ENDPOINT_URL_S3 || !AWS_REGION || !AWS_ACCESS_KEY_ID || !AWS_SECRET_ACCESS_KEY) {
    throw new Error("Storage is unavailable");
  }
  return new S3Client({
    endpoint: AWS_ENDPOINT_URL_S3, region: AWS_REGION, forcePathStyle: true,
    credentials: { accessKeyId: AWS_ACCESS_KEY_ID, secretAccessKey: AWS_SECRET_ACCESS_KEY },
  });
}

export async function PUT(request: Request) {
  try {
    const entry = await findDownload(request);
    if (entry instanceof Response) return entry;
    if (request.headers.get("sec-fetch-site") === "cross-site" || request.headers.get("content-type") !== "application/octet-stream") {
      return respond("Use a same-site file request.", 400);
    }
    const expectedBytes = Number(entry.row.bytes);
    if (expectedBytes > limit || Number(request.headers.get("content-length")) > limit) return respond("Files over 4 MB are recorded in history without an online copy.", 413);
    if (entry.row.file_key) return Response.json({ saved: true }, { headers: noStore });
    const body = new Uint8Array(await request.arrayBuffer());
    if (!body.length || body.byteLength !== expectedBytes) return respond("Saved file size does not match.", 400);
    const key = `${createHash("sha256").update(entry.owner).digest("hex")}/${entry.id}`;
    const contentType = /\.pdf$/i.test(entry.row.download_name || entry.row.name) &&
      Buffer.from(body.subarray(0, 1024)).includes(Buffer.from("%PDF-")) ? "application/pdf" : "application/octet-stream";
    await storage().send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: contentType, CacheControl: "private, no-store" }));
    await entry.sql`UPDATE neatnotes_downloads SET file_key = ${key} WHERE owner_id = ${entry.owner} AND id = ${entry.id}`;
    return Response.json({ saved: true }, { headers: noStore });
  } catch {
    return respond("Could not save a copy of this download.", 503);
  }
}

export async function GET(request: Request) {
  try {
    const entry = await findDownload(request);
    if (entry instanceof Response) return entry;
    if (!entry.row.file_key) return respond("This history entry has no saved online copy.", 404);
    const filename = String(entry.row.download_name || entry.row.name);
    const inline = new URL(request.url).searchParams.get("view") === "1" && /\.pdf$/i.test(filename);
    const quoted = filename.replace(/[^\x20-\x7e]|["\\]/g, "_");
    const encoded = encodeURIComponent(filename.toWellFormed()).replace(/['()*]/g, (value) => `%${value.charCodeAt(0).toString(16)}`);
    const url = await getSignedUrl(storage(), new GetObjectCommand({
      Bucket: bucket, Key: entry.row.file_key,
      ResponseContentDisposition: `${inline ? "inline" : "attachment"}; filename="${quoted}"; filename*=UTF-8''${encoded}`,
      ResponseCacheControl: "private, no-store",
    }), { expiresIn: 60 });
    return new Response(null, { status: 303, headers: { ...noStore, Location: url, "Referrer-Policy": "no-referrer" } });
  } catch {
    return respond("Could not open this download.", 503);
  }
}
