import "server-only";
import { getVerifiedSub } from "@/lib/auth/verify";
import { forbiddenResponse, isSameOrigin, unauthorizedResponse } from "@/lib/http";
import { enforceRateLimit } from "@/lib/rateLimit/limiter";
import type { PlayerLimitName } from "@/lib/rateLimit/limits";

export type GuardResult<T> = T | { error: Response };
type SignedIn = { userSub: string };

// Read guard: caller must be signed in and within their rate limit.
export async function requireUser(limit: PlayerLimitName = "dataRetrieval"): Promise<GuardResult<SignedIn>> {
  const userSub = await getVerifiedSub();
  if (!userSub) return { error: unauthorizedResponse() };
  const limited = await enforceRateLimit(limit, userSub);
  if (limited) return { error: limited };
  return { userSub };
}

// Write guard: same origin, then signed in and within the game action limit.
export async function requireUserForWrite(req: Request): Promise<GuardResult<SignedIn>> {
  if (!isSameOrigin(req)) return { error: forbiddenResponse() };
  return requireUser("gameAction");
}
