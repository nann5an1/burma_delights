import "server-only";
import { db } from "@/src/prisma/db";

/** Called after Cognito sign-up. Idempotent: a retried sign-up never fails on a duplicate row. */
export async function createAccount(userSub: string, email: string) {
  await db.orm.public.USERDETAILS.upsert({
    create: { sUB: userSub, eMAIL: email },
    update: { eMAIL: email },
  });
}

/** Called after the email code is confirmed. */
export async function markAccountConfirmed(email: string) {
  await db.orm.public.USERDETAILS.where({ eMAIL: email }).updateAll({ sTATUS: true });
}

/**
 * Called on every successful sign-in. Self-heals rows that sign-up/confirm failed to write
 * (Cognito succeeded but the DB call did not), and guarantees exactly one PLAYERS row per user
 * even if two sign-ins race (upsert on the PLAYERS.USER_SUB unique key).
 */
export async function recordSignIn(userSub: string, email: string, at: Date) {
  await db.orm.public.USERDETAILS.upsert({
    create: { sUB: userSub, eMAIL: email, sTATUS: true, lASTLOGIN: at },
    update: { eMAIL: email, sTATUS: true, lASTLOGIN: at },
  });
  await db.orm.public.PLAYERS.upsert({
    create: { uSERSUB: userSub },
    update: {},
    conflictOn: { uSERSUB: userSub },
  });
}
