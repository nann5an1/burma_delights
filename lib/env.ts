import "server-only";
import { z } from "zod";

const environmentSchema = z.object({
  APP_ORIGIN: z.string().url(),
  COGNITO_REGION: z.string().min(1),
  COGNITO_USER_POOL_ID: z.string().min(1),
  COGNITO_CLIENT_ID: z.string().min(1),
  COGNITO_REFRESH_TTL_DAYS: z.coerce.number().int().positive(),
  COGNITO_CLIENT_SECRET: z.string().min(1),
  // Shared rate-limit counters. Without them each server instance counts on its own, which is only right for development.
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().min(1).optional(),
  // Sent by Cloudflare as x-cloudflare-secret, so its client IP header can be trusted.
  CLOUDFLARE_SECRET: z.string().min(16).optional(),
}).refine((v) => !v.UPSTASH_REDIS_REST_URL === !v.UPSTASH_REDIS_REST_TOKEN, {
  path: ["UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN (set both or neither)"],
});

const result = environmentSchema.safeParse({
  APP_ORIGIN: process.env.APP_ORIGIN,
  COGNITO_REGION: process.env.COGNITO_REGION,
  COGNITO_USER_POOL_ID: process.env.COGNITO_USER_POOL_ID,
  COGNITO_CLIENT_ID: process.env.COGNITO_CLIENT_ID,
  COGNITO_REFRESH_TTL_DAYS: process.env.COGNITO_REFRESH_TTL_DAYS,
  COGNITO_CLIENT_SECRET: process.env.COGNITO_CLIENT_SECRET,
  UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL || undefined,
  UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN || undefined,
  CLOUDFLARE_SECRET: process.env.CLOUDFLARE_SECRET || undefined,
});

if (!result.success) {
  const missingOrInvalid = result.error.issues
    .map(({ path }) => path.join("."))
    .join(", ");
  throw new Error(`Invalid environment configuration: ${missingOrInvalid}`);
}

const { UPSTASH_REDIS_REST_URL: redisUrl, UPSTASH_REDIS_REST_TOKEN: redisToken } = result.data;

export const env = {
  appOrigin: result.data.APP_ORIGIN,
  region: result.data.COGNITO_REGION,
  userPoolId: result.data.COGNITO_USER_POOL_ID,
  clientId: result.data.COGNITO_CLIENT_ID,
  refreshTtlDays: result.data.COGNITO_REFRESH_TTL_DAYS,
  clientSecret: result.data.COGNITO_CLIENT_SECRET,
  redis: redisUrl && redisToken ? { url: redisUrl, token: redisToken } : null,
  cloudflareSecret: result.data.CLOUDFLARE_SECRET,
};
