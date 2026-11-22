// lib/http.ts
import "server-only";
import { env } from "@/lib/env";

// API responses carry per-user data and must never be cached by a browser or proxy.
export const NO_STORE = { "Cache-Control": "no-store" } as const;

/**
 * Every error the BFF can return. The browser only ever sees `code` + this fixed `message`;
 * real causes (Cognito / DB / stack traces) go to the server log via `logError`, never to the client.
 */
const ERRORS = {
  invalid_input: { status: 400, message: "Please check what you entered and try again." },
  weak_password: { status: 400, message: "Please choose a stronger password." },
  wrong_code: { status: 400, message: "That code isn't right. Please check it and try again." },
  expired_code: { status: 400, message: "That code has expired. Please ask for a new one." },
  bad_credentials: { status: 401, message: "Email or password is incorrect." },
  not_signed_in: { status: 401, message: "Please sign in." },
  session_expired: { status: 401, message: "Your session has ended. Please sign in again." },
  forbidden: { status: 403, message: "This request isn't allowed." },
  not_confirmed: { status: 403, message: "Please confirm your email first." },
  dish_locked: { status: 403, message: "This dish is still locked. Earn a medal on the dish before it first." },
  dish_festival_closed: { status: 403, message: "This festival dish opens on its festival days." },
  dish_not_found: { status: 404, message: "That dish isn't in Grandma's book." },
  session_not_found: { status: 404, message: "We couldn't find that cooking game. Please start again from the recipe book." },
  ingredient_not_found: { status: 404, message: "That isn't sold at this market." },
  session_active: { status: 409, message: "You're already cooking another dish. Finish it or give it up first." },
  wrong_phase: { status: 409, message: "You've already moved past this part of the cooking." },
  password_reset_required: { status: 403, message: "Please reset your password before signing in." },
  email_taken: { status: 409, message: "An account with this email already exists." },
  rate_limited: { status: 429, message: "Too many attempts. Please wait a moment and try again." },
  server_error: { status: 500, message: "Something went wrong on our side. Please try again." },
  challenge_unsupported: { status: 501, message: "This sign-in method isn't supported yet." },
  service_unavailable: { status: 503, message: "The service is busy right now. Please try again shortly." },
} as const satisfies Record<string, { status: number; message: string }>;

export type ErrorCode = keyof typeof ERRORS;

/** The one way to send an error: `{ error: { code, message } }` with the code's fixed status. */
export function errorResponse(code: ErrorCode): Response {
  const { status, message } = ERRORS[code];
  return Response.json({ error: { code, message } }, { status, headers: NO_STORE });
}

export const forbidden = () => errorResponse("forbidden");
export const invalid = () => errorResponse("invalid_input");
export const unauthorized = () => errorResponse("not_signed_in");

/** Server-side only. `context` says where it happened, e.g. "auth/signin". */
export function logError(context: string, e: unknown): void {
  const err = e as { name?: unknown; message?: unknown } | null;
  console.error(`[bff:${context}]`, err?.name ?? "Error", "|", err?.message ?? "", e);
}

/** Logs the real cause, sends the generic 500. */
export function serverError(context: string, e: unknown): Response {
  logError(context, e);
  return errorResponse("server_error");
}

const appOrigin = new URL(env.appOrigin).origin; // normalises e.g. a trailing slash in APP_ORIGIN

/** CSRF defence for cookie-authenticated writes (works together with SameSite=Lax). */
export function isSameOrigin(req: Request): boolean {
  // Browsers send Origin on POST/PUT/PATCH/DELETE. Missing or different means "not our site".
  return req.headers.get("origin") === appOrigin;
}

/** Reads the JSON body; returns null (instead of throwing) if it is missing or malformed. */
export async function readJson(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

/** Cognito exception name -> stable error code. Unknown names become server_error. */
export function cognitoErrorCode(e: unknown): ErrorCode {
  switch ((e as { name?: string } | null)?.name) {
    case "UsernameExistsException":
      return "email_taken";
    case "InvalidPasswordException":
      return "weak_password";
    case "InvalidParameterException":
      return "invalid_input";
    case "CodeMismatchException":
      return "wrong_code";
    case "ExpiredCodeException":
      return "expired_code";
    case "UserNotConfirmedException":
      return "not_confirmed"; // frontend shows the verify screen
    case "NotAuthorizedException":
    case "UserNotFoundException":
      return "bad_credentials"; // same code for both: don't reveal which emails exist
    case "TooManyRequestsException":
    case "LimitExceededException":
    case "TooManyFailedAttemptsException":
      return "rate_limited";
    case "PasswordResetRequiredException":
      return "password_reset_required";
    case "InternalErrorException":
      return "service_unavailable";
    default:
      return "server_error";
  }
}

/** Logs the Cognito error server-side and returns only the mapped code to the browser. */
export function cognitoErrorResponse(context: string, e: unknown): Response {
  logError(context, e);
  return errorResponse(cognitoErrorCode(e));
}
