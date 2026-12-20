import { InitiateAuthCommand } from "@aws-sdk/client-cognito-identity-provider";
import { getVerifier } from "@/lib/auth/verify";
import { cognitoClient, generateHash } from "@/lib/auth/cognito";
import { clearAuthCookies, readRefreshToken, readUsername, setAuthCookies } from "@/lib/auth/cookies";
import { env } from "@/lib/env";
import { cognitoErrorCode } from "@/lib/auth/cognitoErrors";
import { NO_STORE, errorResponse, forbiddenResponse, isSameOrigin, logError } from "@/lib/http";
import { enforceRateLimit } from "@/lib/rateLimit/limiter";

async function endSession(): Promise<Response> {
  await clearAuthCookies();
  return errorResponse("session_expired");
}

// Swaps the refresh cookie for a fresh access cookie.
export async function POST(req: Request) {
  if (!isSameOrigin(req)) return forbiddenResponse();

  const [refreshToken, username] = await Promise.all([readRefreshToken(), readUsername()]);
  if (!refreshToken || !username) return endSession();

  const limited = await enforceRateLimit("refresh", refreshToken);
  if (limited) return limited;

  let out;
  try {
    out = await cognitoClient().send(new InitiateAuthCommand({
      AuthFlow: "REFRESH_TOKEN_AUTH",
      ClientId: env.clientId,
      AuthParameters: { REFRESH_TOKEN: refreshToken, SECRET_HASH: generateHash(username) },
    }));
  } catch (e) {
    logError("auth/refresh", e);
    const code = cognitoErrorCode(e);
    if (code === "bad_credentials" || code === "invalid_input") return endSession();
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
      refreshToken: result.RefreshToken,
    });
  } catch (e) {
    logError("auth/refresh", e);
    return endSession();
  }

  return Response.json({ ok: true }, { headers: NO_STORE });
}
