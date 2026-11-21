// POST /api/auth/refresh -> swaps the refresh cookie for a new access cookie.
// The frontend calls this once when an API call returns 401, then retries that call.
//
// Request:  no body (uses the bd_refresh + bd_user cookies, which are scoped to /api/auth)
// Success:  200 { ok: true } plus a new access cookie (and a new refresh cookie if rotation is on)
// Errors:   401 session_expired (cookies cleared -> sign in again), 403 forbidden,
//           429 rate_limited | 503 service_unavailable | 500 server_error (cookies kept -> safe to retry)

import { InitiateAuthCommand } from "@aws-sdk/client-cognito-identity-provider";
import { getVerifier } from "@/lib/auth";
import { cognito, generateHash } from "@/lib/cognito";
import { clearAuthCookies, readRefreshToken, readUsername, setAuthCookies } from "@/lib/cookies";
import { env } from "@/lib/env";
import { NO_STORE, cognitoErrorCode, errorResponse, forbidden, isSameOrigin, logError } from "@/lib/http";

async function endSession(): Promise<Response> {
  await clearAuthCookies();
  return errorResponse("session_expired");
}

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return forbidden();

  const [refreshToken, username] = await Promise.all([readRefreshToken(), readUsername()]);
  if (!refreshToken || !username) return endSession();

  let out;
  try {
    out = await cognito().send(new InitiateAuthCommand({
      AuthFlow: "REFRESH_TOKEN_AUTH",
      ClientId: env.clientId,
      AuthParameters: { REFRESH_TOKEN: refreshToken, SECRET_HASH: generateHash(username) },
    }));
  } catch (e) {
    logError("auth/refresh", e);
    const code = cognitoErrorCode(e);
    // Revoked / expired / malformed refresh token: the session is over.
    if (code === "bad_credentials" || code === "invalid_input") return endSession();
    // Throttling or a Cognito outage: keep the cookies so the client can retry later.
    return errorResponse(code);
  }

  const result = out.AuthenticationResult;
  if (!result?.AccessToken) {
    logError("auth/refresh", new Error("AuthenticationResult missing AccessToken"));
    return endSession();
  }

  try {
    const claims = await getVerifier().verify(result.AccessToken);
    const expiresIn = result.ExpiresIn ?? Math.max(0, claims.exp - Math.floor(Date.now() / 1000));
    await setAuthCookies({
      accessToken: result.AccessToken,
      expiresIn,
      refreshToken: result.RefreshToken, // only present when refresh-token rotation is enabled
    });
  } catch (e) {
    logError("auth/refresh", e);
    return endSession();
  }

  return Response.json({ ok: true }, { headers: NO_STORE });
}
