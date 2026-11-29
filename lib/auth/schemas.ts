import "server-only";
import { z } from "zod";

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email().max(254));

export const newPasswordSchema = z.string().min(8).max(256);

export const passwordSchema = z.string().min(1).max(256);

export const confirmationCodeSchema = z.string().trim().regex(/^\d{6}$/);
