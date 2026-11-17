//confirm for account creation// app/api/auth/signin/route.ts
// POST /api/auth/signin -> checks email + password with Cognito, then starts a cookie session.

import { InitiateAuthCommand } from "@aws-sdk/client-cognito-identity-provider";
import { z } from "zod";
import { getVerifier } from "@/lib/auth";
import { cognito, generateHash } from "@/lib/cognito";
import { setAuthCookies } from "@/lib/cookies";
import { env } from "@/lib/env";
import { NO_STORE, cognitoErrorResponse, forbidden, invalid, isSameOrigin } from "@/lib/http";
import { db } from "@/src/prisma/db";

// Request:  { email: string, password: string }
// Success:  200 { ok: true } plus two Set-Cookie headers. Tokens are NEVER in the body.
// Errors:   400 invalid_input, 401 bad_credentials, 403 forbidden | not_confirmed,
//           429 rate_limited, 501 challenge_unsupported

// STEP A: the shape of the request body
const Body = z.object({
  email: z.string(),    // TODO: valid email, max 254
  password: z.string(), // TODO: min 1 (do NOT re-check strength at sign-in), max 256
});

export async function POST(req: Request) {
  // STEP 1: origin check
  if (!isSameOrigin(req)) return forbidden();

  // STEP 2: validate the body
  // TODO: safeParse the body; return invalid() on failure; then destructure { email, password }
  const parsed = Body.safeParse(await req.json())
  if(!parsed.success) return invalid();

  const {email, password} = parsed?.data;

  const now = new Date();
  try {
    //Cognito’s successful response includes AccessToken, IdToken, RefreshToken, and ExpiresIn
    const out = await cognito().send(new InitiateAuthCommand({
      AuthFlow: "USER_PASSWORD_AUTH",
      ClientId: env.clientId,
      AuthParameters: { USERNAME: email, PASSWORD: password, SECRET_HASH: generateHash(email)}
    }));

    // STEP 4: challenges (MFA, forced password change) are not part of phase 1
    if (out.ChallengeName) {
        return Response.json(
            {
            error: "challenge_unsupported",
            challengeName: out.ChallengeName,
            },
            { status: 501, headers: NO_STORE }
        );
    }

    // STEP 5: read the tokens from out.AuthenticationResult
    const result = out.AuthenticationResult;
    if (!result?.AccessToken || !result?.IdToken || !result?.RefreshToken) {
    return Response.json(
        { error: "authentication_failed" },
        { status: 500, headers: NO_STORE }
    );
    }

    
    // STEP 6: verify the access token you just received, and read the player's id
    const claims = await getVerifier().verify(result.AccessToken);

    //compare the sub that's in the db
    const cognitoSub = claims.sub;

    // STEP 7: update the last login last_login_at afterwards
    await db.orm.public.USERDETAILS
        .where({ sUB: cognitoSub })
        .update({ lASTLOGIN: now});

    const players = await db.orm.public.PLAYERS
      .where({ uSERSUB: cognitoSub })
      .select("pLAYERSID")
      .all();

    if (players.length === 0) {
      await db.orm.public.PLAYERS.create({ uSERSUB: cognitoSub });
    }

    // STEP 8: put the tokens in httpOnly cookies
    await setAuthCookies({ 
        accessToken: result?.AccessToken, 
        expiresIn: result.ExpiresIn ?? 30, 
        refreshToken: result.RefreshToken
    });

    // STEP 9: respond with no tokens in the body
    return Response.json({ ok: true }, { headers: NO_STORE });
  } catch (error) {
    return cognitoErrorResponse(error);
  }
}
