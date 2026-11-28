import "server-only";
import { CognitoIdentityProviderClient } from "@aws-sdk/client-cognito-identity-provider";
import { createHmac } from "node:crypto";
import { env } from "@/lib/env";

let client: CognitoIdentityProviderClient | undefined;

export function cognitoClient() {
  return (client ??= new CognitoIdentityProviderClient({ region: env.region }));
}

// Computes Cognito's SECRET_HASH for a username.
export function generateHash(username: string) {
  return createHmac("sha256", env.clientSecret)
    .update(username + env.clientId)
    .digest("base64");
}
