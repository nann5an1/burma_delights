import "server-only";
import { env } from "@/lib/env";

export const NO_STORE = { "Cache-Control": "no-store" } as const;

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
  garnish_not_found: { status: 404, message: "Garnish is not found for the dish" },
  steps_not_found: { status: 404, message: "The kitchen steps for this dish are coming soon." },
  session_not_found: { status: 404, message: "We couldn't find that cooking game. Please start again from the recipe book." },
  ingredient_not_found: { status: 404, message: "That isn't sold at this market." },
  session_active: { status: 409, message: "You're already cooking another dish. Finish it or give it up first." },
  wrong_phase: { status: 409, message: "You've already moved past this part of the cooking." },
  steps_incomplete: { status: 409, message: "There are still steps to finish in the kitchen." },
  password_reset_required: { status: 403, message: "Please reset your password before signing in." },
  email_taken: { status: 409, message: "An account with this email already exists." },
  rate_limited: { status: 429, message: "Too many attempts. Please wait a moment and try again." },
  server_error: { status: 500, message: "Something went wrong on our side. Please try again." },
  challenge_unsupported: { status: 501, message: "This sign-in method isn't supported yet." },
  service_unavailable: { status: 503, message: "The service is busy right now. Please try again shortly." },
} as const satisfies Record<string, { status: number; message: string }>;

export type ErrorCode = keyof typeof ERRORS;

// Builds the standard error response for a code.
export function errorResponse(code: ErrorCode, headers: Record<string, string> = {}): Response {
  const { status, message } = ERRORS[code];
  return Response.json({ error: { code, message } }, { status, headers: { ...NO_STORE, ...headers } });
}

export const forbiddenResponse = () => errorResponse("forbidden");
export const invalidInputResponse = () => errorResponse("invalid_input");
export const unauthorizedResponse = () => errorResponse("not_signed_in");

export function logError(context: string, e: unknown): void {
  const err = e as { name?: unknown; message?: unknown } | null;
  console.error(`[bff:${context}]`, err?.name ?? "Error", "|", err?.message ?? "", e);
}

// Logs the real cause and sends a generic 500.
export function serverError(context: string, e: unknown): Response {
  logError(context, e);
  return errorResponse("server_error");
}

const appOrigin = new URL(env.appOrigin).origin;

export function isSameOrigin(req: Request): boolean {
  return req.headers.get("origin") === appOrigin;
}

export async function readJson(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}
