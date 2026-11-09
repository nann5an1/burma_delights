import "server-only";
import { z } from "zod";

const environmentSchema = z.object({
  APP_ORIGIN: z.string().url(),
  COGNITO_REGION: z.string().min(1),
  COGNITO_USER_POOL_ID: z.string().min(1),
  COGNITO_CLIENT_ID: z.string().min(1),
  COGNITO_REFRESH_TTL_DAYS: z.coerce.number().int().positive(),
  COGNITO_CLIENT_SECRET:  z.string().min(1),
  SUPABASE_URL: z.string().url(),
});

const result = environmentSchema.safeParse({
  APP_ORIGIN: process.env.APP_ORIGIN,
  COGNITO_REGION: process.env.COGNITO_REGION,
  COGNITO_USER_POOL_ID: process.env.COGNITO_USER_POOL_ID,
  COGNITO_CLIENT_ID: process.env.COGNITO_CLIENT_ID,
  COGNITO_REFRESH_TTL_DAYS: process.env.COGNITO_REFRESH_TTL_DAYS,
  COGNITO_CLIENT_SECRET: process.env.COGNITO_CLIENT_SECRET,
  SUPABASE_URL: process.env.SUPABASE_URL,
});

if (!result.success) {
  const missingOrInvalid = result.error.issues
    .map(({ path }) => path.join("."))
    .join(", ");
  throw new Error(`Invalid environment configuration: ${missingOrInvalid}`);
}

export const env = {
  appOrigin: result.data.APP_ORIGIN,
  region: result.data.COGNITO_REGION,
  userPoolId: result.data.COGNITO_USER_POOL_ID,
  clientId: result.data.COGNITO_CLIENT_ID,
  refreshTtlDays: result.data.COGNITO_REFRESH_TTL_DAYS,
  supabaseUrl: result.data.SUPABASE_URL,
  clientSecret: result.data.COGNITO_CLIENT_SECRET
};
