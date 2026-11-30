import { neon } from "@neondatabase/serverless";

export async function reserveAiRequest(signal: AbortSignal): Promise<Response | null> {
  const databaseUrl = process.env.DATABASE_URL;
  const limit = Number(process.env.AI_DAILY_REQUEST_LIMIT ?? 120);
  if (!databaseUrl && !process.env.VERCEL && !process.env.AI_DAILY_REQUEST_LIMIT) return null;
  const unavailable = () => Response.json({ error: "AI usage tracking is temporarily unavailable." }, { status: 503 });
  if (!databaseUrl || !Number.isSafeInteger(limit) || limit < 1) return unavailable();

  try {
    signal.throwIfAborted();
    const sql = neon(databaseUrl, { fetchOptions: { signal } });
    const rows = await sql`
      INSERT INTO neatnotes_ai_budget AS budget (period, requests)
      VALUES ((now() AT TIME ZONE 'UTC')::date, 1)
      ON CONFLICT (period) DO UPDATE SET requests = budget.requests + 1
      WHERE budget.requests < ${limit}
      RETURNING requests
    `;
    if (rows.length) return null;
    const next = new Date();
    next.setUTCHours(24, 0, 0, 0);
    return Response.json({ error: "NotionPK has reached its daily AI limit. Try again after midnight UTC." }, {
      status: 429, headers: { "Retry-After": next.toUTCString(), "X-NeatNotes-AI-Limit": "daily" },
    });
  } catch {
    return unavailable();
  }
}
