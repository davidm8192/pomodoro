/** Calls `onTick` about four times a second, including in hidden tabs. */
export function startTicker(onTick: () => void): () => void {
  try {
    const worker = new Worker(new URL("./ticker.worker.ts", import.meta.url), { type: "module" });
    let fallback: ReturnType<typeof setInterval> | undefined;
    worker.onmessage = onTick;
    worker.onerror = () => {
      fallback ??= setInterval(onTick, 250);
    };
    return () => {
      worker.terminate();
      clearInterval(fallback);
    };
  } catch {
    const interval = setInterval(onTick, 250);
    return () => clearInterval(interval);
  }
}
