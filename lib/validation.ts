import "server-only";
import { z } from "zod";

/** Trimmed + lower-cased so "Me@X.com " and "me@x.com" are the same account everywhere. */
export const emailSchema = z.string().trim().toLowerCase().pipe(z.email().max(254));

/** Sign-up: Cognito's own policy is the real check; this only rejects obvious junk early. */
export const newPasswordSchema = z.string().min(8).max(256);

/** Sign-in: never re-check strength here, only presence and Cognito's max length. */
export const passwordSchema = z.string().min(1).max(256);

export const confirmationCodeSchema = z.string().trim().regex(/^\d{6}$/);
