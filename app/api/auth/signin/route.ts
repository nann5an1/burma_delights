// POST /api/auth/signin -> checks email + password with Cognito, then starts a cookie session.
//
// Request:  { email: string, password: string }
// Success:  200 { ok: true } plus Set-Cookie headers. Tokens are NEVER in the body.
// Errors:   400 invalid_input, 401 bad_credentials, 403 forbidden | not_confirmed | password_reset_required,
//           429 rate_limited, 500 server_error, 501 challenge_unsupported

import { InitiateAuthCommand } from "@aws-sdk/client-cognito-identity-provider";
import { z } from "zod";
import { recordSignIn } from "@/lib/account";
import { getVerifier } from "@/lib/auth";
import { cognito, generateHash } from "@/lib/cognito";
import { setAuthCookies } from "@/lib/cookies";
import { env } from "@/lib/env";
import {
  NO_STORE, cognitoErrorResponse, errorResponse, forbidden, invalid, isSameOrigin, logError, readJson, serverError,
} from "@/lib/http";
import { emailSchema, passwordSchema } from "@/lib/validation";

const Body = z.object({ email: emailSchema, password: passwordSchema });

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return forbidden();

  const parsed = Body.safeParse(await readJson(req));
  if (!parsed.success) return invalid();
  const { email, password } = parsed.data;

  let out;
  try {
    out = await cognito().send(new InitiateAuthCommand({
      AuthFlow: "USER_PASSWORD_AUTH",
      ClientId: env.clientId,
      AuthParameters: { USERNAME: email, PASSWORD: password, SECRET_HASH: generateHash(email) },
    }));
  } catch (e) {
    return cognitoErrorResponse("auth/signin", e);
  }

  // Challenges (MFA, forced password change) are not supported yet. The challenge name is logged, not sent.
  if (out.ChallengeName) {
    logError("auth/signin", new Error(`Unsupported challenge: ${out.ChallengeName}`));
    return errorResponse("challenge_unsupported");
  }

  const result = out.AuthenticationResult;
  if (!result?.AccessToken || !result.RefreshToken) {
    return serverError("auth/signin", new Error("AuthenticationResult missing tokens"));
  }

  try {
    // Verify the token we were just given (signature, pool, client, token_use) and read who it is.
    const claims = await getVerifier().verify(result.AccessToken);
    const now = new Date();

    await recordSignIn(claims.sub, email, now);

    // Fall back to the token's own expiry if Cognito ever omits ExpiresIn.
    const expiresIn = result.ExpiresIn ?? Math.max(0, claims.exp - Math.floor(now.getTime() / 1000));

    await setAuthCookies({
      accessToken: result.AccessToken,
      expiresIn,
      refreshToken: result.RefreshToken,
      username: claims.username, // the Cognito username (not the email); refresh's SECRET_HASH needs it
    });
  } catch (e) {
    return serverError("auth/signin", e);
  }

  return Response.json({ ok: true }, { headers: NO_STORE });
}
