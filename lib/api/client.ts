import type { KitchenStepResult, ProgressResponse, ServeResultResponse, SessionStatusResponse, StartSessionResponse } from "./types";

export type ApiError = { code: string; message: string };
export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiError };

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

// POSTs JSON to a BFF route; never throws.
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
  }

  if (res.ok) return { ok: true, data: json as T };

  const error = (json as { error?: unknown } | null)?.error;
  return { ok: false, error: isApiError(error) ? error : UNKNOWN_ERROR };
}

export const SIGNED_OUT_CODES = new Set(["not_signed_in", "session_expired"]);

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
  }
  if (res.ok) return { status: res.status, result: { ok: true, data: json as T } };
  const error = (json as { error?: unknown } | null)?.error;
  return { status: res.status, result: { ok: false, error: isApiError(error) ? error : UNKNOWN_ERROR } };
}

// GETs a signed-in BFF route, refreshing the access cookie once on 401.
export function getJson<T>(path: string): Promise<ApiResult<T>> {
  return requestJson<T>("GET", path);
}

// Sends any signed-in BFF request with the same one-time refresh.
export async function requestJson<T>(method: Method, path: string, body?: unknown): Promise<ApiResult<T>> {
  const first = await requestOnce<T>(method, path, body);
  if (first.status !== 401) return first.result;

  const refreshed = await refreshSession();
  if (!refreshed.ok) return refreshed;

  return (await requestOnce<T>(method, path, body)).result;
}

export const authApi = {
  signUp: (email: string, password: string) =>
    postJson<{ ok: true; next: "confirm" }>("/api/auth/signup", { email, password }),
  confirmSignUp: (email: string, code: string) => postJson("/api/auth/confirm", { email, code }),
  resendConfirmationCode: (email: string) => postJson("/api/auth/resend", { email }),
  signIn: (email: string, password: string) => postJson("/api/auth/signin", { email, password }),
  signOut: () => postJson("/api/auth/signout"),
};

export const meApi = {
  getProgress: () => getJson<ProgressResponse>("/api/me/progress"),
};

export const sessionApi = {
  startSession: (dishId: string, restart = false) =>
    requestJson<StartSessionResponse>("POST", "/api/cooking-sessions", restart ? { dishId, restart } : { dishId }),
  statusPath: (sessionId: string) => sessionPath(sessionId),
  marketPath: (sessionId: string) => `${sessionPath(sessionId)}/market`,
  checkoutBasket: (sessionId: string, wrongPicks: number) =>
    requestJson<SessionStatusResponse>("POST", `${sessionPath(sessionId)}/checkout`, { wrongPicks }),
  kitchenPath: (sessionId: string) => `${sessionPath(sessionId)}/kitchen`,
  finishCooking: (sessionId: string, steps: KitchenStepResult[]) =>
    requestJson<SessionStatusResponse>("POST", `${sessionPath(sessionId)}/finish-cooking`, { steps }),
  serveDish: (sessionId: string, garnishIds: string[]) =>
    requestJson<ServeResultResponse>("POST", `${sessionPath(sessionId)}/serve`, { garnishIds }),
  servePath: (sessionId: string) => `${sessionPath(sessionId)}/serve`,
};

function sessionPath(sessionId: string) {
  return `/api/cooking-sessions/${encodeURIComponent(sessionId)}`;
}

