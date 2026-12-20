import { SignUpCommand } from "@aws-sdk/client-cognito-identity-provider";
import { z } from "zod";
import { createAccount } from "@/lib/auth/account";
import { cognitoClient, generateHash } from "@/lib/auth/cognito";
import { env } from "@/lib/env";
import { cognitoErrorResponse } from "@/lib/auth/cognitoErrors";
import { NO_STORE, forbiddenResponse, invalidInputResponse, isSameOrigin, logError, readJson } from "@/lib/http";
import { emailSchema, newPasswordSchema } from "@/lib/auth/schemas";
import { enforceEmailSendingLimit, enforceRateLimit } from "@/lib/rateLimit/limiter";

const Body = z.object({ email: emailSchema, password: newPasswordSchema });

// Creates a Cognito account and its player row.
export async function POST(req: Request) {
  if (!isSameOrigin(req)) return forbiddenResponse();

  const parsed = Body.safeParse(await readJson(req));
  if (!parsed.success) return invalidInputResponse();
  const { email, password } = parsed.data;

  const limited = (await enforceEmailSendingLimit(req)) ?? (await enforceRateLimit("signupEmail", email));
  if (limited) return limited;

  let userSub: string | undefined;
  try {
    const result = await cognitoClient().send(new SignUpCommand({
      ClientId: env.clientId,
      Username: email,
      Password: password,
      UserAttributes: [{ Name: "email", Value: email }],
      SecretHash: generateHash(email),
    }));
    userSub = result.UserSub;
  } catch (e) {
    return cognitoErrorResponse("auth/signup", e);
  }

  if (userSub) {
    try {
      await createAccount(userSub, email);
    } catch (e) {
      logError("auth/signup:createAccount", e);
    }
  } else {
    logError("auth/signup", new Error("SignUp response had no UserSub"));
  }

  return Response.json({ ok: true, next: "confirm" }, { headers: NO_STORE });
}
