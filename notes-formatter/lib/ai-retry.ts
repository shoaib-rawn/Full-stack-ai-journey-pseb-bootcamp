export function retryDelay(response: Response) {
  const value = response.headers.get("retry-after");
  if (!value) return 12;
  const seconds = Number(value);
  if (Number.isFinite(seconds)) return Math.max(1, Math.ceil(seconds));
  const date = Date.parse(value);
  return Number.isFinite(date) ? Math.max(1, Math.ceil((date - Date.now()) / 1000)) : 12;
}

export async function postWithRetry(path: string, body: unknown, signal: AbortSignal, waiting: (seconds: number) => void) {
  for (let attempt = 0; ; attempt += 1) {
    signal.throwIfAborted();
    const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
    if (response.status !== 429 || response.headers.has("X-NeatNotes-AI-Limit") || attempt >= 2) return response;
    const seconds = retryDelay(response);
    if (seconds > 60) return response;
    await response.body?.cancel();
    waiting(seconds);
    await new Promise<void>((resolve, reject) => {
      if (signal.aborted) { reject(signal.reason); return; }
      const timer = setTimeout(() => {
        signal.removeEventListener("abort", cancel);
        resolve();
      }, seconds * 1000);
      function cancel() {
        clearTimeout(timer);
        reject(signal.reason);
      }
      signal.addEventListener("abort", cancel, { once: true });
    });
    waiting(0);
  }
}
