import "server-only";

const SECOND = 1000;
const MINUTE = 60 * SECOND;

// Allowed requests per window. A name is part of the counter's key, so limits that share a name share a count.
export const RATE_LIMITS = {
  dataRetrieval: { max: 60, windowMs: MINUTE },
  gameAction: { max: 20, windowMs: MINUTE },
  refresh: { max: 20, windowMs: MINUTE },
  signinEmail: { max: 5, windowMs: 5 * MINUTE },
  signupEmail: { max: 5, windowMs: 5 * MINUTE },
  confirmEmail: { max: 5, windowMs: 5 * MINUTE },
  resendEmail: { max: 5, windowMs: 5 * MINUTE },
  // Sign-up and resend share this one, because both send an email.
  emailSendingIp: { max: 20, windowMs: 10 * MINUTE },
} as const satisfies Record<string, { max: number; windowMs: number }>;

export type RateLimitName = keyof typeof RATE_LIMITS;
export type PlayerLimitName = "dataRetrieval" | "gameAction";
