// lib/auth.ts
import "server-only";
import { CognitoJwtVerifier } from "aws-jwt-verify";
import { cookies } from "next/headers";
import { env } from "./env";
import { ACCESS_COOKIE } from "./cookies";

function makeVerifier() {
  return CognitoJwtVerifier.create({
    userPoolId: env.userPoolId,
    tokenUse: "access",       // reject ID tokens
    clientId: env.clientId,   // reject tokens issued to a different app client
  });
}

// Built once, then reused: this keeps Cognito's downloaded public keys cached.
let verifier: ReturnType<typeof makeVerifier> | undefined;
export function getVerifier() {
  return (verifier ??= makeVerifier());
}

/** Returns the verified Cognito `sub` from the access cookie, or null. Never throws. */
export async function getVerifiedSub(): Promise<string | null> {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token) return null;
  try {
    const payload = await getVerifier().verify(token);
    return payload.sub;
  } catch {
    return null; // bad signature, wrong pool or client, or expired
  }
}

/**
 * Use this in Server Components; use getVerifiedSub in Route Handlers and Server Actions.
 *
 * Verifying the token compares its expiry with the current time. With Cache Components and
 * Partial Prefetching on, a plain cookie read can resolve while the App Shell is prefetched,
 * and reading the time there is a prerender error. `use cache: private` runs this only for a
 * real request and keeps the result in that browser's router cache, never in a server cache.
 * Its default 5-minute client stale time is well under the 1-hour access token, and sign-out
 * calls router.refresh(), which clears that cache.
 */
export async function getSessionSub(): Promise<string | null> {
  "use cache: private";
  return getVerifiedSub();
}