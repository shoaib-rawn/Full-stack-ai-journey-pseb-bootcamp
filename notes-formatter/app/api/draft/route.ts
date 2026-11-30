import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { NextRequest, NextResponse } from "next/server";
import { isFormat, isFormattedNotes } from "../../../lib/notes";

export const runtime = "nodejs";
const cookieName = "neatnotes_draft";
const unavailable = () => NextResponse.json({ error: "Local draft storage is unavailable on this deployment." }, { status: 503 });

function openDatabase() {
  const directory = join(process.cwd(), ".data");
  mkdirSync(directory, { recursive: true });
  const db = new DatabaseSync(join(directory, "notes.sqlite"));
  db.exec("CREATE TABLE IF NOT EXISTS drafts (owner TEXT PRIMARY KEY, payload TEXT NOT NULL, status TEXT NOT NULL, updated_at TEXT NOT NULL)");
  return db;
}

function ownerId(request: NextRequest) {
  const id = request.cookies.get(cookieName)?.value;
  return id && /^[0-9a-f-]{36}$/i.test(id) ? id : undefined;
}

export async function GET(request: NextRequest) {
  if (process.env.VERCEL) return unavailable();
  const owner = ownerId(request);
  if (!owner) return NextResponse.json({ draft: null });
  try {
    const db = openDatabase();
    try {
      const row = db.prepare("SELECT payload, status, updated_at FROM drafts WHERE owner = ?").get(owner);
      return NextResponse.json({ draft: row ? JSON.parse(String(row.payload)) : null, status: row?.status, updatedAt: row?.updated_at });
    } finally { db.close(); }
  } catch {
    return NextResponse.json({ error: "Could not load your saved draft." }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  if (process.env.VERCEL) return unavailable();
  const incoming = (await request.text()).trim();
  if (Buffer.byteLength(incoming) > 1_000_000) return NextResponse.json({ error: "Draft is too large." }, { status: 413 });
  let draft;
  try { draft = JSON.parse(incoming); }
  catch { return NextResponse.json({ error: "Invalid draft JSON." }, { status: 400 }); }
  if (!isFormattedNotes(draft?.notes) || !isFormat(draft?.format) || typeof draft.pretty !== "boolean") {
    return NextResponse.json({ error: "Invalid draft." }, { status: 400 });
  }
  const owner = ownerId(request) ?? randomUUID();
  try {
    const db = openDatabase();
    try {
      const savedAt = new Date().toISOString();
      db.prepare(`INSERT INTO drafts (owner, payload, status, updated_at) VALUES (?, ?, ?, ?)
        ON CONFLICT(owner) DO UPDATE SET payload = excluded.payload, status = excluded.status, updated_at = excluded.updated_at`)
        .run(owner, JSON.stringify({ notes: draft.notes, format: draft.format, pretty: draft.pretty }), "ready", savedAt);
    } finally { db.close(); }
    const response = NextResponse.json({ saved: true });
    response.cookies.set(cookieName, owner, { httpOnly: true, sameSite: "strict", maxAge: 60 * 60 * 24 * 30, path: "/" });
    return response;
  } catch {
    return NextResponse.json({ error: "Could not save your draft." }, { status: 500 });
  }
}
