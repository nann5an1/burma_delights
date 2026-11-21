import "server-only";
import { db } from "@/src/prisma/db";

/**
 * Called after Cognito sign-up. Idempotent: a retried sign-up never fails on a duplicate row.
 * The email is NOT verified yet; that is recorded at the first successful sign-in.
 */
export async function createAccount(userSub: string, email: string) {
  await db.orm.public.Player.upsert({
    create: { userSub, email },
    update: { email },
    conflictOn: { userSub },
  });
}

/**
 * Called on every successful sign-in. Cognito only lets confirmed users sign in, so this is where
 * the email is marked verified. It also self-heals a row that sign-up failed to write, and the
 * upsert on the USER_SUB unique key keeps exactly one row per user even if two sign-ins race.
 */
export async function recordSignIn(userSub: string, email: string, at: Date) {
  await db.orm.public.Player.upsert({
    create: { userSub, email, emailVerified: true, lastLoginAt: at },
    update: { email, emailVerified: true, lastLoginAt: at },
    conflictOn: { userSub },
  });
}
