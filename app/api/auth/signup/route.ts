import { SignUpCommand } from "@aws-sdk/client-cognito-identity-provider";
import { z } from "zod";
import { createAccount } from "@/lib/auth/account";
import { cognito, generateHash } from "@/lib/auth/cognito";
import { env } from "@/lib/env";
import { cognitoErrorResponse } from "@/lib/auth/cognitoErrors";
import { NO_STORE, forbidden, invalid, isSameOrigin, logError, readJson } from "@/lib/http";
import { emailSchema, newPasswordSchema } from "@/lib/auth/schemas";

const Body = z.object({ email: emailSchema, password: newPasswordSchema });

// Creates a Cognito account and its player row.
export async function POST(req: Request) {
  if (!isSameOrigin(req)) return forbidden();

  const parsed = Body.safeParse(await readJson(req));
  if (!parsed.success) return invalid();
  const { email, password } = parsed.data;

  let userSub: string | undefined;
  try {
    const result = await cognito().send(new SignUpCommand({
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
