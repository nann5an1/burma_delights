import { RevokeTokenCommand } from "@aws-sdk/client-cognito-identity-provider";
import { cognitoClient } from "@/lib/auth/cognito";
import { clearAuthCookies, readRefreshToken } from "@/lib/auth/cookies";
import { env } from "@/lib/env";
import { NO_STORE, forbiddenResponse, isSameOrigin, logError } from "@/lib/http";

// Signs out and clears the auth cookies.
export async function POST(req: Request) {
  if (!isSameOrigin(req)) return forbiddenResponse();

  const refreshToken = await readRefreshToken();
  if (refreshToken) {
    try {
      await cognitoClient().send(new RevokeTokenCommand({
        Token: refreshToken,
        ClientId: env.clientId,
        ClientSecret: env.clientSecret,
      }));
    } catch (e) {
      logError("auth/signout", e);
    }
  }

  await clearAuthCookies();
  return Response.json({ ok: true }, { headers: NO_STORE });
}
