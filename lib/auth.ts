import "server-only";
import { CognitoJwtVerifier } from "aws-jwt-verify";
import { cookies } from "next/headers";
import { env } from "./env";
import { ACCESS_COOKIE } from "./cookies";

function makeVerifier() {
  return CognitoJwtVerifier.create({
    userPoolId: env.userPoolId,
    tokenUse: "access",
    clientId: env.clientId,
  });
}

let verifier: ReturnType<typeof makeVerifier> | undefined;
export function getVerifier() {
  return (verifier ??= makeVerifier());
}

// Returns the verified Cognito sub from the access cookie, or null.
export async function getVerifiedSub(): Promise<string | null> {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token) return null;
  try {
    const payload = await getVerifier().verify(token);
    return payload.sub;
  } catch {
    return null;
  }
}

// Verified sub for Server Components.
export async function getSessionSub(): Promise<string | null> {
  "use cache: private";
  return getVerifiedSub();
}
