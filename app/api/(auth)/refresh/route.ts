// import { InitiateAuthCommand } from "@aws-sdk/client-cognito-identity-provider";
// import { cognito } from "@/lib/cognito";
// import { clearAuthCookies, readRefreshToken, setAuthCookies } from "@/lib/cookies";
// import { env } from "@/lib/env";
// import { forbidden, isSameOrigin } from "@/lib/http";

// // Contract: POST (no body) -> 200 { ok: true } + new access cookie | 401 session_expired (cookies cleared)
// export async function POST(req: Request) {
//   // 1. TODO: origin check
//   // 2. TODO: refreshToken = await readRefreshToken(); none -> 401 no_session
//   // 3. TODO: cognito().send(new InitiateAuthCommand({
//   //            AuthFlow: "REFRESH_TOKEN_AUTH", ClientId: env.clientId,
//   //            AuthParameters: { REFRESH_TOKEN: refreshToken } }))
//   // 4. TODO: setAuthCookies with the new AccessToken + ExpiresIn
//   //          (if r.RefreshToken exists, rotation is on: pass it too)
//   // 5. TODO: ANY failure -> await clearAuthCookies(); return 401 session_expired
//   void InitiateAuthCommand; void cognito; void clearAuthCookies; void readRefreshToken; void setAuthCookies; void env; void forbidden; void isSameOrigin; void req;
//   return Response.json({ error: "not_implemented" }, { status: 501 });
// }