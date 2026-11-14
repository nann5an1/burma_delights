// app/api/auth/signup/route.ts
// POST /api/auth/signup -> creates the Cognito account; Cognito emails a 6-digit code.

import { SignUpCommand } from "@aws-sdk/client-cognito-identity-provider";
import { z } from "zod";
import { cognito, generateHash } from "@/lib/cognito";
import { env } from "@/lib/env";
import { cognitoErrorResponse, forbidden, invalid, isSameOrigin, readJson } from "@/lib/http";
import { createAccount } from "../../(profile)/account";

// Request:  { email: string, password: string }
// Success:  200 { ok: true, next: "confirm" }
// Errors:   400 invalid_input | weak_password, 403 forbidden, 409 email_taken, 429 rate_limited

// STEP A: describe the shape of the request body
const Body = z.object({
  email: z.string().max(255),
  password: z.string().min(8).max(255),
});

export async function POST(req: Request) {
  try {
    //origin check
      if(!isSameOrigin(req))  return forbidden();
    
    //validate the body
    const parsed = Body.safeParse(await readJson(req));
    if(!parsed.success) return invalid();
        
        const { email, password } = parsed?.data;
        const result = await cognito().send(new SignUpCommand({
        ClientId: env.clientId,                         
        Username: email,                         
        Password: password,
        UserAttributes: [{ Name: "email", Value: email }],
        SecretHash: generateHash(email)
      }));
    
       if (!result.UserSub) {
         throw new Error("Cognito signup response did not include a user ID");
       }
       await createAccount(result.UserSub, email);
    //success and to confirm the account creation
    return Response.json({ ok: true, next: "confirm" })
  } catch (e) {
    return cognitoErrorResponse(e);
  }
}