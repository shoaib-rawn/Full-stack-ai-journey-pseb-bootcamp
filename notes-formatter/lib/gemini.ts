export async function generateWithGemini(
  key: string, instructions: string, text: string, signal: AbortSignal, schema?: object,
) {
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  return fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
    signal: AbortSignal.any([signal, AbortSignal.timeout(45000)]),
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: instructions }] },
      contents: [{ role: "user", parts: [{ text }] }],
      generationConfig: schema ? { responseMimeType: "application/json", responseJsonSchema: schema } : undefined,
    }),
  });
}

export function geminiConfigurationError(response: Response) {
  if (response.status === 404) {
    return Response.json({ error: "This Gemini model is unavailable. Check GEMINI_MODEL on the server." }, { status: 503 });
  }
  if (response.status === 401 || response.status === 403) {
    return Response.json({ error: "Gemini denied access. Check the server API key and project permissions." }, { status: 503 });
  }
  return null;
}

/** Gemini puts the wait time in the error body (RetryInfo.retryDelay, e.g. "23s"), not in a header. */
export async function geminiRetrySeconds(response: Response): Promise<string | null> {
  try {
    const body = await response.json();
    const details = body?.error?.details as { "@type"?: string; retryDelay?: string }[] | undefined;
    const delay = details?.find((detail) => detail["@type"]?.endsWith("RetryInfo"))?.retryDelay;
    const seconds = delay ? Number.parseFloat(delay) : NaN;
    return Number.isFinite(seconds) && seconds >= 0 ? String(Math.ceil(seconds)) : null;
  } catch {
    return null;
  }
}

export async function geminiText(response: Response) {
  const result = await response.json();
  const candidate = result.candidates?.[0];
  if (candidate?.finishReason !== "STOP") throw new Error("Incomplete Gemini response");
  const parts = candidate.content?.parts as { text?: string; thought?: boolean }[] | undefined;
  const text = parts?.filter((part) => !part.thought).map((part) => part.text ?? "").join("");
  if (!text?.trim()) throw new Error("Empty Gemini response");
  return text;
}
