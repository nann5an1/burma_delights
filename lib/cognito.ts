import "server-only";
import { CognitoIdentityProviderClient } from "@aws-sdk/client-cognito-identity-provider";
import { createHmac } from "node:crypto";
import { env } from "@/lib/env";

let client: CognitoIdentityProviderClient | undefined;

export function cognito() {
  return (client ??= new CognitoIdentityProviderClient({ region: env.region }));
}

export function generateHash(email: string){
  return (
    createHmac("sha256", env.clientSecret)   // add COGNITO_CLIENT_SECRET to env.ts
      .update(email + env.clientId)
      .digest("base64")
  );
}