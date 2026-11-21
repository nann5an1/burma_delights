// POST /api/auth/signout -> revokes the refresh token at Cognito and clears every auth cookie.
//
// Request:  no body
// Success:  200 { ok: true }   (always, once the origin check passes: signing out must never get stuck)
// Errors:   403 forbidden

import { RevokeTokenCommand } from "@aws-sdk/client-cognito-identity-provider";
import { cognito } from "@/lib/cognito";
import { clearAuthCookies, readRefreshToken } from "@/lib/cookies";
import { env } from "@/lib/env";
import { NO_STORE, forbidden, isSameOrigin, logError } from "@/lib/http";

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return forbidden();

  const refreshToken = await readRefreshToken();
  if (refreshToken) {
    try {
      // Revoking the refresh token also invalidates the access tokens issued from it at Cognito.
      await cognito().send(new RevokeTokenCommand({
        Token: refreshToken,
        ClientId: env.clientId,
        ClientSecret: env.clientSecret,
      }));
    } catch (e) {
      logError("auth/signout", e); // best effort: still clear cookies below
    }
  }

  await clearAuthCookies();
  return Response.json({ ok: true }, { headers: NO_STORE });
}
