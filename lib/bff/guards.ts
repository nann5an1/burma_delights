// lib/bff/guards.ts
// The checks every signed-in BFF route starts with, written once.
//
// Each guard returns EITHER the value OR the Response to send back, so a route reads:
//
//   const auth = await requireUserForWrite(req);
//   if ("error" in auth) return auth.error;
//   auth.userSub   // verified Cognito sub from here on
//
// The auth routes (/api/auth/*) don't use these: they run before the player is signed in,
// so they only call isSameOrigin directly.

import "server-only";
import { getVerifiedSub } from "@/lib/auth";
import { forbidden, isSameOrigin, unauthorized } from "@/lib/http";

export type GuardResult<T> = T | { error: Response };
type SignedIn = { userSub: string };

/** For reads (GET): the caller must be signed in. Otherwise 401 not_signed_in. */
export async function requireUser(): Promise<GuardResult<SignedIn>> {
  const userSub = await getVerifiedSub();
  if (!userSub) return { error: unauthorized() };
  return { userSub };
}

/**
 * For writes (POST / PUT / PATCH / DELETE): same origin first (CSRF defence, since the auth cookie
 * is attached automatically), then signed in. Otherwise 403 forbidden or 401 not_signed_in.
 */
export async function requireUserForWrite(req: Request): Promise<GuardResult<SignedIn>> {
  if (!isSameOrigin(req)) return { error: forbidden() };
  return requireUser();
}
