// //confirm for account creation// app/api/auth/signin/route.ts
// // POST /api/auth/signin -> checks email + password with Cognito, then starts a cookie session.

// import { InitiateAuthCommand } from "@aws-sdk/client-cognito-identity-provider";
// import { z } from "zod";
// import { getVerifier } from "@/lib/auth";
// import { cognito } from "@/lib/cognito";
// import { setAuthCookies } from "@/lib/cookies";
// import { env } from "@/lib/env";
// import { NO_STORE, cognitoErrorResponse, forbidden, invalid, isSameOrigin, readJson } from "@/lib/http";
// import { supabaseAdmin } from "@/lib/supabase-admin";

// // Request:  { email: string, password: string }
// // Success:  200 { ok: true } plus two Set-Cookie headers. Tokens are NEVER in the body.
// // Errors:   400 invalid_input, 401 bad_credentials, 403 forbidden | not_confirmed,
// //           429 rate_limited, 501 challenge_unsupported

// // STEP A: the shape of the request body
// const Body = z.object({
//   email: z.string(),    // TODO: valid email, max 254
//   password: z.string(), // TODO: min 1 (do NOT re-check strength at sign-in), max 256
// });

// export async function POST(req: Request) {
//   // STEP 1: origin check
//   // TODO: if (!isSameOrigin(req)) return forbidden();

//   // STEP 2: validate the body
//   // TODO: safeParse the body; return invalid() on failure; then destructure { email, password }

//   try {
//     // STEP 3: ask Cognito to check the password
//     // TODO: const out = await cognito().send(new InitiateAuthCommand({
//     //   AuthFlow: "USER_PASSWORD_AUTH",
//     //   ClientId: env.clientId,
//     //   AuthParameters: { USERNAME: ..., PASSWORD: ... },
//     // }));

//     // STEP 4: challenges (MFA, forced password change) are not part of phase 1
//     // TODO: if (out.ChallengeName) return Response.json({ error: "challenge_unsupported" }, { status: 501 });

//     // STEP 5: read the tokens from out.AuthenticationResult
//     // TODO: const r = out.AuthenticationResult;
//     // TODO: if any of r?.AccessToken, r?.ExpiresIn, r?.RefreshToken is missing -> 500 server_error

//     // STEP 6: verify the access token you just received, and read the player's id
//     // TODO: const { sub } = await getVerifier().verify(r.AccessToken);

//     // STEP 7: create the player row on first login, or refresh last_login_at afterwards
//     // TODO: const { error } = await supabaseAdmin().from("player_details")
//     //         .upsert({ cognito_sub: sub, last_login_at: new Date().toISOString() },
//     //                 { onConflict: "cognito_sub" });
//     // TODO: supabase-js RETURNS { error } instead of throwing. If set, console.error it
//     //       but do NOT block the sign-in.

//     // STEP 8: put the tokens in httpOnly cookies
//     // TODO: await setAuthCookies({ accessToken: ..., expiresIn: ..., refreshToken: ... });

//     // STEP 9: respond with no tokens in the body
//     // TODO: return Response.json({ ok: true }, { headers: NO_STORE });
//   } catch (e) {
//     // STEP 10: failure (wrong password, unconfirmed account, throttling...)
//     // TODO: return cognitoErrorResponse(e);
//   }

//   // Temporary: delete once steps 1 to 10 are done
//   void InitiateAuthCommand; void getVerifier; void cognito; void setAuthCookies; void env; void NO_STORE;
//   void cognitoErrorResponse; void forbidden; void invalid; void isSameOrigin; void readJson;
//   void supabaseAdmin; void Body; void req;
//   return Response.json({ error: "not_implemented" }, { status: 501 });
// }
