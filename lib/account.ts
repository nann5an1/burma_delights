import "server-only";
import { db } from "@/src/prisma/db";

// Creates the player row after sign-up (idempotent).
export async function createAccount(userSub: string, email: string) {
  await db.orm.public.Player.upsert({
    create: { userSub, email },
    update: { email },
    conflictOn: { userSub },
  });
}

// Upserts the player row on sign-in and marks the email verified.
export async function recordSignIn(userSub: string, email: string, at: Date) {
  await db.orm.public.Player.upsert({
    create: { userSub, email, emailVerified: true, lastLoginAt: at },
    update: { email, emailVerified: true, lastLoginAt: at },
    conflictOn: { userSub },
  });
}
