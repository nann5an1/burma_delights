import { ResendConfirmationCodeCommand } from "@aws-sdk/client-cognito-identity-provider";
import { z } from "zod";
import { cognitoClient, generateHash } from "@/lib/auth/cognito";
import { env } from "@/lib/env";
import { cognitoErrorResponse } from "@/lib/auth/cognitoErrors";
import { NO_STORE, forbiddenResponse, invalidInputResponse, isSameOrigin, logError, readJson } from "@/lib/http";
import { emailSchema } from "@/lib/auth/schemas";
import { enforceEmailSendingLimit, enforceRateLimit } from "@/lib/rateLimit/limiter";

const Body = z.object({ email: emailSchema });

// Re-sends the account confirmation code.
export async function POST(req: Request) {
  if (!isSameOrigin(req)) return forbiddenResponse();

  const parsed = Body.safeParse(await readJson(req));
  if (!parsed.success) return invalidInputResponse();
  const { email } = parsed.data;

  const limited = (await enforceEmailSendingLimit(req)) ?? (await enforceRateLimit("resendEmail", email));
  if (limited) return limited;

  try {
    await cognitoClient().send(new ResendConfirmationCodeCommand({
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
