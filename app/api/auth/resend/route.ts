// POST /api/auth/resend -> emails a new 6-digit confirmation code.
//
// Request:  { email: string }
// Success:  200 { ok: true }   (also for unknown emails, so this route can't be used to find accounts)
// Errors:   400 invalid_input, 403 forbidden, 429 rate_limited, 500 server_error

import { ResendConfirmationCodeCommand } from "@aws-sdk/client-cognito-identity-provider";
import { z } from "zod";
import { cognito, generateHash } from "@/lib/cognito";
import { env } from "@/lib/env";
import { NO_STORE, cognitoErrorResponse, forbidden, invalid, isSameOrigin, logError, readJson } from "@/lib/http";
import { emailSchema } from "@/lib/validation";

const Body = z.object({ email: emailSchema });

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return forbidden();

  const parsed = Body.safeParse(await readJson(req));
  if (!parsed.success) return invalid();
  const { email } = parsed.data;

  try {
    await cognito().send(new ResendConfirmationCodeCommand({
      ClientId: env.clientId,
      Username: email,
      SecretHash: generateHash(email),
    }));
  } catch (e) {
    if ((e as { name?: string } | null)?.name === "UserNotFoundException") {
      logError("auth/resend", e);
      return Response.json({ ok: true }, { headers: NO_STORE });
    }
    return cognitoErrorResponse("auth/resend", e);
  }

  return Response.json({ ok: true }, { headers: NO_STORE });
}
