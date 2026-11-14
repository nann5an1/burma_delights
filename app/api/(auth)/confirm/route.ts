// app/api/auth/signup/route.ts
// POST /api/auth/signup -> creates the Cognito account; Cognito emails a 6-digit code.

import { ConfirmSignUpCommand } from "@aws-sdk/client-cognito-identity-provider";
import { z } from "zod";
import { cognito, generateHash } from "@/lib/cognito";
import { env } from "@/lib/env";
import { NO_STORE, cognitoErrorResponse, forbidden, invalid, isSameOrigin, readJson } from "@/lib/http";
import { updateAccount } from "../../(profile)/account";

// Request:  { email: string, password: string }
// Success:  200 { ok: true, next: "confirm" }
// Errors:   400 invalid_input | weak_password, 403 forbidden, 409 email_taken, 429 rate_limited

// STEP A: describe the shape of the request body
const Body = z.object({
  email: z.string().max(255),
  code: z.string().regex(/^\d{6}$/)
});

export async function POST(req: Request) {
  try {
    //origin check
      if(!isSameOrigin(req))  return forbidden();
    
    //validate the body
    const parsed = Body.safeParse(await readJson(req));
    if(!parsed.success) return invalid();
    
    const { email, code } = parsed?.data;
    await cognito().send(new ConfirmSignUpCommand({
    ClientId: env.clientId,                         
    Username: email,                         
    ConfirmationCode: code,
    SecretHash: generateHash(email)
    }));
    
    await updateAccount(email);
    //success and to confirm the account creation
    return Response.json({ ok: true }, { headers: NO_STORE });
  } catch (e) {
    return cognitoErrorResponse(e);
  }
}