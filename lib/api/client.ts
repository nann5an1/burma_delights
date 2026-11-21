// lib/api/client.ts
// Browser-side helper for calling our own BFF routes. Never import server code here.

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

/** The BFF auth routes, typed for the screens that use them. */
export const authApi = {
  signUp: (email: string, password: string) =>
    postJson<{ ok: true; next: "confirm" }>("/api/auth/signup", { email, password }),
  confirm: (email: string, code: string) => postJson("/api/auth/confirm", { email, code }),
  resend: (email: string) => postJson("/api/auth/resend", { email }),
  signIn: (email: string, password: string) => postJson("/api/auth/signin", { email, password }),
  signOut: () => postJson("/api/auth/signout"),
};
