// lib/http.ts
import "server-only";
import { env } from "@/lib/env";
// Auth responses must never be cached by a browser or proxy.
export const NO_STORE = { "Cache-Control": "no-store" } as const;

/** CSRF defence for cookie-authenticated POSTs (works together with SameSite=Lax). */
export function isSameOrigin(req: Request): boolean {
  // Browsers send the Origin header on POSTs. A missing or different value means "not our site".
  return req.headers.get("origin") === env.appOrigin;
}

export const forbidden = () =>
  Response.json({ error: "forbidden" }, { status: 403, headers: NO_STORE });

export const invalid = () =>
  Response.json({ error: "invalid_input" }, { status: 400, headers: NO_STORE });

/** Reads the JSON body; returns null (instead of throwing) if it is missing or malformed. */
export async function readJson(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

/** Turns a Cognito exception into a stable { error } code the frontend can rely on. */
export function cognitoErrorResponse(e: unknown): Response {
  const name = (e as { name?: string } | null)?.name;
  
  console.error("Cognito error:", (e as Error)?.name, "|", (e as Error)?.message);
  const reply = (error: string, status: number) =>
    Response.json({ error }, { status, headers: NO_STORE });

  switch (name) {
    case "UsernameExistsException":
      return reply("email_taken", 409);
    case "InvalidPasswordException":
      return reply("weak_password", 400);
    case "InvalidParameterException":
      return reply("invalid_input", 400);
    case "CodeMismatchException":
      return reply("wrong_code", 400);
    case "ExpiredCodeException":
      return reply("expired_code", 400);
    case "UserNotConfirmedException":
      return reply("not_confirmed", 403); // frontend shows the verify screen
    case "NotAuthorizedException":
    case "UserNotFoundException":
      return reply("bad_credentials", 401); // same code for both: don't reveal which emails exist
    case "TooManyRequestsException":
    case "LimitExceededException":
      return reply("rate_limited", 429);
    default:
      // Unknown: log it for yourself, never send Cognito's message to the browser.
      console.error("Unexpected Cognito error:", e);
      return reply("server_error", 500);
  }
}