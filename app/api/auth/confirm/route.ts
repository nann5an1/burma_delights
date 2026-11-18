// POST /api/auth/confirm -> confirms the account with the 6-digit code Cognito emailed.
//
// Request:  { email: string, code: string (6 digits) }
// Success:  200 { ok: true }
// Errors:   400 invalid_input | wrong_code | expired_code, 401 bad_credentials, 403 forbidden,
//           429 rate_limited, 500 server_error

import { ConfirmSignUpCommand } from "@aws-sdk/client-cognito-identity-provider";
import { z } from "zod";
import { markAccountConfirmed } from "@/lib/account";
import { cognito, generateHash } from "@/lib/cognito";
import { env } from "@/lib/env";
import { NO_STORE, cognitoErrorResponse, forbidden, invalid, isSameOrigin, logError, readJson } from "@/lib/http";
import { confirmationCodeSchema, emailSchema } from "@/lib/validation";

const Body = z.object({ email: emailSchema, code: confirmationCodeSchema });

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return forbidden();

  const parsed = Body.safeParse(await readJson(req));
  if (!parsed.success) return invalid();
  const { email, code } = parsed.data;

  try {
    await cognito().send(new ConfirmSignUpCommand({
      ClientId: env.clientId,
      Username: email,
      ConfirmationCode: code,
      SecretHash: generateHash(email),
    }));
  } catch (e) {
    return cognitoErrorResponse("auth/confirm", e);
  }

  // Cognito is the source of truth for "confirmed"; a failed DB write is healed at sign-in.
  try {
    await markAccountConfirmed(email);
  } catch (e) {
    logError("auth/confirm:markAccountConfirmed", e);
  }

  return Response.json({ ok: true }, { headers: NO_STORE });
}
