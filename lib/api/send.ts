export type ApiError = { code: string; message: string };
export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiError };
export type Method = "GET" | "POST" | "PUT" | "DELETE";
export type Sent<T> = { status: number; result: ApiResult<T> };

const LOAD_TIMEOUT_MS = 15_000;
const SAVE_TIMEOUT_MS = 30_000;
const RETRY_DELAYS_MS = [1000, 3000];
// No new attempt starts after this long, so the player gets the "Try again" button instead of an endless wait.
const STOP_RETRYING_AFTER_MS = 15_000;
// 0 means no usable reply arrived; the rest are temporary gateway or server trouble.
const RETRYABLE_STATUSES = new Set([0, 502, 503, 504]);

const NETWORK_ERROR: ApiError = {
  code: "network_error",
  message: "We couldn't reach the kitchen. Check your connection and try again.",
};

const UNKNOWN_ERROR: ApiError = {
  code: "server_error",
  message: "Something went wrong on our side. Please try again.",
};

function isApiError(v: unknown): v is ApiError {
  const e = v as ApiError | null;
  return !!e && typeof e.code === "string" && typeof e.message === "string";
}

// Sends one BFF request with a timeout; never throws.
export async function sendOnce<T>(method: Method, path: string, body?: unknown): Promise<Sent<T>> {
  const lost: Sent<T> = { status: 0, result: { ok: false, error: NETWORK_ERROR } };
  let res: Response;
  try {
    res = await fetch(path, {
      method,
      credentials: "same-origin",
      cache: "no-store",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(method === "GET" ? LOAD_TIMEOUT_MS : SAVE_TIMEOUT_MS),
    });
  } catch {
    return lost;
  }

  let json: unknown = null;
  try {
    json = await res.json();
  } catch {
    // The connection dropped partway through a successful reply.
    if (res.ok) return lost;
  }
  if (res.ok) return { status: res.status, result: { ok: true, data: json as T } };

  const error = (json as { error?: unknown } | null)?.error;
  return { status: res.status, result: { ok: false, error: isApiError(error) ? error : UNKNOWN_ERROR } };
}

// Sends a request, quietly retrying GETs after a dropped connection; writes are only resent when the player asks.
export async function sendWithRetry<T>(method: Method, path: string, body?: unknown): Promise<Sent<T>> {
  const startedAt = Date.now();
  let sent = await sendOnce<T>(method, path, body);
  if (method !== "GET") return sent;

  for (const delay of RETRY_DELAYS_MS) {
    if (!RETRYABLE_STATUSES.has(sent.status) || Date.now() - startedAt + delay > STOP_RETRYING_AFTER_MS) break;
    await new Promise((resolve) => setTimeout(resolve, delay));
    sent = await sendOnce<T>(method, path, body);
  }
  return sent;
}
