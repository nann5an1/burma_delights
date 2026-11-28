import { ResendConfirmationCodeCommand } from "@aws-sdk/client-cognito-identity-provider";
import { z } from "zod";
import { cognito, generateHash } from "@/lib/auth/cognito";
import { env } from "@/lib/env";
import { cognitoErrorResponse } from "@/lib/auth/cognitoErrors";
import { NO_STORE, forbidden, invalid, isSameOrigin, logError, readJson } from "@/lib/http";
import { emailSchema } from "@/lib/auth/schemas";

const Body = z.object({ email: emailSchema });

// Re-sends the account confirmation code.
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
