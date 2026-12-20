import { ConfirmSignUpCommand } from "@aws-sdk/client-cognito-identity-provider";
import { z } from "zod";
import { cognitoClient, generateHash } from "@/lib/auth/cognito";
import { env } from "@/lib/env";
import { cognitoErrorResponse } from "@/lib/auth/cognitoErrors";
import { NO_STORE, forbiddenResponse, invalidInputResponse, isSameOrigin, readJson } from "@/lib/http";
import { confirmationCodeSchema, emailSchema } from "@/lib/auth/schemas";
import { enforceRateLimit } from "@/lib/rateLimit/limiter";

const Body = z.object({ email: emailSchema, code: confirmationCodeSchema });

// Confirms a new account with the emailed 6-digit code.
export async function POST(req: Request) {
  if (!isSameOrigin(req)) return forbiddenResponse();

  const parsed = Body.safeParse(await readJson(req));
  if (!parsed.success) return invalidInputResponse();
  const { email, code } = parsed.data;

  const limited = await enforceRateLimit("confirmEmail", email);
  if (limited) return limited;

  try {
    await cognitoClient().send(new ConfirmSignUpCommand({
      ClientId: env.clientId,
      Username: email,
      ConfirmationCode: code,
      SecretHash: generateHash(email),
    }));
  } catch (e) {
    return cognitoErrorResponse("auth/confirm", e);
  }

  return Response.json({ ok: true }, { headers: NO_STORE });
}
