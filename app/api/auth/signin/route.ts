import { InitiateAuthCommand } from "@aws-sdk/client-cognito-identity-provider";
import { z } from "zod";
import { recordSignIn } from "@/lib/auth/account";
import { getVerifier } from "@/lib/auth/verify";
import { cognitoClient, generateHash } from "@/lib/auth/cognito";
import { setAuthCookies } from "@/lib/auth/cookies";
import { env } from "@/lib/env";
import { cognitoErrorResponse } from "@/lib/auth/cognitoErrors";
import { NO_STORE, errorResponse, forbiddenResponse, invalidInputResponse, isSameOrigin, logError, readJson, serverError } from "@/lib/http";
import { emailSchema, passwordSchema } from "@/lib/auth/schemas";
import { enforceRateLimit } from "@/lib/rateLimit/limiter";

const Body = z.object({ email: emailSchema, password: passwordSchema });

// Signs in with email + password and sets the auth cookies.
export async function POST(req: Request) {
  if (!isSameOrigin(req)) return forbiddenResponse();

  const parsed = Body.safeParse(await readJson(req));
  if (!parsed.success) return invalidInputResponse();
  const { email, password } = parsed.data;

  const limited = await enforceRateLimit("signinEmail", email);
  if (limited) return limited;

  let out;
  try {
    out = await cognitoClient().send(new InitiateAuthCommand({
      AuthFlow: "USER_PASSWORD_AUTH",
      ClientId: env.clientId,
      AuthParameters: { USERNAME: email, PASSWORD: password, SECRET_HASH: generateHash(email) },
    }));
  } catch (e) {
    return cognitoErrorResponse("auth/signin", e);
  }

  if (out.ChallengeName) {
    logError("auth/signin", new Error(`Unsupported challenge: ${out.ChallengeName}`));
    return errorResponse("challenge_unsupported");
  }

  const result = out.AuthenticationResult;
  if (!result?.AccessToken || !result.RefreshToken) {
    return serverError("auth/signin", new Error("AuthenticationResult missing tokens"));
  }

  try {
    const claims = await getVerifier().verify(result.AccessToken);
    const now = new Date();

    await recordSignIn(claims.sub, email, now);

    const expiresIn = result.ExpiresIn ?? Math.max(0, claims.exp - Math.floor(now.getTime() / 1000));

    await setAuthCookies({
      accessToken: result.AccessToken,
      expiresIn,
      refreshToken: result.RefreshToken,
      username: claims.username,
    });
  } catch (e) {
    return serverError("auth/signin", e);
  }

  return Response.json({ ok: true }, { headers: NO_STORE });
}
