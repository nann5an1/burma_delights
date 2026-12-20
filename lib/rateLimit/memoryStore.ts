import "server-only";

export type WindowCount = { count: number; resetInMs: number };

const PRUNE_ABOVE = 10_000;
const windows = new Map<string, { count: number; resetAt: number }>();

function pruneExpiredWindows(now: number) {
  for (const [key, window] of windows) if (window.resetAt <= now) windows.delete(key);
}

// Counts a request in this server instance only; used in development and while Redis is unreachable.
export function countInMemory(key: string, windowMs: number): WindowCount {
  const now = Date.now();
  if (windows.size > PRUNE_ABOVE) pruneExpiredWindows(now);

  let window = windows.get(key);
  if (!window || window.resetAt <= now) {
    window = { count: 0, resetAt: now + windowMs };
    windows.set(key, window);
  }
  window.count += 1;
  return { count: window.count, resetInMs: window.resetAt - now };
}
