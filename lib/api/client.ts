// lib/api/client.ts
// Browser-side helper for calling our own BFF routes. Never import server code here.

import type { BasketResponse, ProgressResponse, StartSessionResponse } from "./types";

export type ApiError = { code: string; message: string };
export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiError };

// Shown when the request never reached the server (offline, DNS, etc.).
const NETWORK_ERROR: ApiError = {
  code: "network_error",
  message: "We couldn't reach the kitchen. Check your connection and try again.",
};

// Shown when the server answered with something that isn't our `{ error: { code, message } }` shape.
const UNKNOWN_ERROR: ApiError = {
  code: "server_error",
  message: "Something went wrong on our side. Please try again.",
};

function isApiError(v: unknown): v is ApiError {
  const e = v as ApiError | null;
  return !!e && typeof e.code === "string" && typeof e.message === "string";
}

/**
 * POSTs JSON to a same-origin BFF route. Never throws: always returns `{ ok, data }` or `{ ok, error }`.
 * Auth cookies are httpOnly, so the browser attaches them; this code never sees a token.
 */
export async function postJson<T = { ok: true }>(path: string, body?: unknown): Promise<ApiResult<T>> {
  let res: Response;
  try {
    res = await fetch(path, {
      method: "POST",
      credentials: "same-origin",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    return { ok: false, error: NETWORK_ERROR };
  }

  let json: unknown = null;
  try {
    json = await res.json();
  } catch {
    // Empty or non-JSON body: handled below.
  }

  if (res.ok) return { ok: true, data: json as T };

  const error = (json as { error?: unknown } | null)?.error;
  return { ok: false, error: isApiError(error) ? error : UNKNOWN_ERROR };
}

// ---------- Signed-in GET requests with one silent refresh ----------

// Error codes that mean "this player has no valid session": the screen should go to /login.
export const SIGNED_OUT_CODES = new Set(["not_signed_in", "session_expired"]);

// If several requests hit a 401 at the same moment, they all wait for ONE refresh call.
let refreshing: Promise<ApiResult<unknown>> | null = null;

function refreshSession(): Promise<ApiResult<unknown>> {
  refreshing ??= postJson("/api/auth/refresh").finally(() => {
    refreshing = null;
  });
  return refreshing;
}

type Method = "GET" | "POST" | "PUT" | "DELETE";

async function requestOnce<T>(method: Method, path: string, body?: unknown): Promise<{ status: number; result: ApiResult<T> }> {
  let res: Response;
  try {
    res = await fetch(path, {
      method,
      credentials: "same-origin",
      cache: "no-store",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    return { status: 0, result: { ok: false, error: NETWORK_ERROR } };
  }
  let json: unknown = null;
  try {
    json = await res.json();
  } catch {
    // handled below
  }
  if (res.ok) return { status: res.status, result: { ok: true, data: json as T } };
  const error = (json as { error?: unknown } | null)?.error;
  return { status: res.status, result: { ok: false, error: isApiError(error) ? error : UNKNOWN_ERROR } };
}

/**
 * GETs a signed-in BFF route. The access cookie lasts about an hour; when the route answers 401,
 * this asks /api/auth/refresh for a new one (using the refresh cookie) and retries once.
 *
 * When the refresh fails, there are two very different cases:
 * - `session_expired` (refresh token expired or revoked; the route cleared the cookies): the player
 *   really is signed out, so the screen should send them to /login.
 * - anything else (`rate_limited`, `service_unavailable`, `server_error`, `network_error`): Cognito or
 *   the network had a hiccup and the route KEPT the cookies. The session is still good, so that error
 *   is returned as-is and the screen shows it with "Try again", instead of signing the player out.
 */
export function getJson<T>(path: string): Promise<ApiResult<T>> {
  return requestJson<T>("GET", path);
}

/**
 * Any signed-in BFF request, with the same one-time refresh as getJson. Use it for the game's
 * writes (POST / PUT / DELETE). Retrying a write after a 401 is safe: the 401 means the route
 * rejected the request before doing anything, and the game's writes are idempotent anyway.
 */
export async function requestJson<T>(method: Method, path: string, body?: unknown): Promise<ApiResult<T>> {
  const first = await requestOnce<T>(method, path, body);
  if (first.status !== 401) return first.result;

  const refreshed = await refreshSession();
  if (!refreshed.ok) return refreshed;

  return (await requestOnce<T>(method, path, body)).result;
}

/** The BFF auth routes, typed for the screens that use them. */
export const authApi = {
  signUp: (email: string, password: string) =>
    postJson<{ ok: true; next: "confirm" }>("/api/auth/signup", { email, password }),
  confirm: (email: string, code: string) => postJson("/api/auth/confirm", { email, code }),
  resend: (email: string) => postJson("/api/auth/resend", { email }),
  signIn: (email: string, password: string) => postJson("/api/auth/signin", { email, password }),
  signOut: () => postJson("/api/auth/signout"),
};

/** The signed-in player's data routes. */
export const meApi = {
  progress: () => getJson<ProgressResponse>("/api/me/progress"),
};

/** The cooking-session routes. */
export const sessionApi = {
  /** "Go to the market": start a session for this dish, or continue the running one. */
  start: (dishId: string) => requestJson<StartSessionResponse>("POST", "/api/cooking-sessions", { dishId }),
  /** The market screen's first draw is a GET through useDataResponse; this is the path it uses. */
  marketPath: (sessionId: string) => `/api/cooking-sessions/${encodeURIComponent(sessionId)}/market`,
  pick: (sessionId: string, ingredientId: string) =>
    requestJson<BasketResponse>("PUT", basketItemPath(sessionId, ingredientId)),
  putBack: (sessionId: string, ingredientId: string) =>
    requestJson<BasketResponse>("DELETE", basketItemPath(sessionId, ingredientId)),
};

function basketItemPath(sessionId: string, ingredientId: string) {
  return `/api/cooking-sessions/${encodeURIComponent(sessionId)}/basket/items/${encodeURIComponent(ingredientId)}`;
}
