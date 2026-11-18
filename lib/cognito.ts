import "server-only";
import { CognitoIdentityProviderClient } from "@aws-sdk/client-cognito-identity-provider";
import { createHmac } from "node:crypto";
import { env } from "@/lib/env";

let client: CognitoIdentityProviderClient | undefined;

export function cognito() {
  return (client ??= new CognitoIdentityProviderClient({ region: env.region }));
}

/**
 * SECRET_HASH = Base64(HMAC_SHA256(clientSecret, username + clientId)).
 * `username` must be exactly what identifies the user in that call: the email for
 * sign-up / confirm / resend / sign-in, and the Cognito username (token `username` claim) for refresh.
 */
export function generateHash(username: string) {
  return createHmac("sha256", env.clientSecret)
    .update(username + env.clientId)
    .digest("base64");
}
