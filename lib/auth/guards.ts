import "server-only";
import { getVerifiedSub } from "@/lib/auth/verify";
import { forbiddenResponse, isSameOrigin, unauthorizedResponse } from "@/lib/http";

export type GuardResult<T> = T | { error: Response };
type SignedIn = { userSub: string };

// Read guard: caller must be signed in.
export async function requireUser(): Promise<GuardResult<SignedIn>> {
  const userSub = await getVerifiedSub();
  if (!userSub) return { error: unauthorizedResponse() };
  return { userSub };
}

// Write guard: same origin, then signed in.
export async function requireUserForWrite(req: Request): Promise<GuardResult<SignedIn>> {
  if (!isSameOrigin(req)) return { error: forbiddenResponse() };
  return requireUser();
}
