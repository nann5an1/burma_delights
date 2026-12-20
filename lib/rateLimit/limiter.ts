import "server-only";
import { createHash } from "node:crypto";
import { env } from "@/lib/env";
import { errorResponse, logError } from "@/lib/http";
import { readClientIp } from "./clientIp";
import { RATE_LIMITS, type RateLimitName } from "./limits";
import { countInMemory, type WindowCount } from "./memoryStore";
import { countInRedis } from "./redisStore";

const REDIS_PAUSE_MS = 30_000;
let redisPausedUntil = 0;

// Counts in Redis, or in memory when Redis isn't set up or just failed, so an outage never locks players out.
async function countRequest(key: string, windowMs: number): Promise<WindowCount> {
  if (!env.redis || Date.now() < redisPausedUntil) return countInMemory(key, windowMs);
  try {
    return await countInRedis(env.redis, key, windowMs);
  } catch (e) {
    redisPausedUntil = Date.now() + REDIS_PAUSE_MS;
    logError("rate-limit", e);
    return countInMemory(key, windowMs);
  }
}

// Counts one request for a player, email or sign-in session; returns the 429 response when it is over the limit.
export async function enforceRateLimit(name: RateLimitName, subject: string): Promise<Response | null> {
  const { max, windowMs } = RATE_LIMITS[name];
  // Hashed, so emails and tokens are never stored in Redis.
  const hashed = createHash("sha256").update(subject).digest("base64url");
  const { count, resetInMs } = await countRequest(`rate:${name}:${hashed}`, windowMs);
  if (count <= max) return null;
  return errorResponse("rate_limited", { "Retry-After": String(Math.max(1, Math.ceil(resetInMs / 1000))) });
}

// Limits how many emails one IP can trigger through sign-up and resend together.
export async function enforceEmailSendingLimit(req: Request): Promise<Response | null> {
  const ip = readClientIp(req);
  return ip === null ? null : enforceRateLimit("emailSendingIp", ip);
}
