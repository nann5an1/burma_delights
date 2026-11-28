import "server-only";
import { z } from "zod";
import type { ActiveSessionStatus } from "@/lib/api/types";
import { requireUser } from "@/lib/auth/guards";
import { errorResponse } from "@/lib/http";
import { db } from "@/src/prisma/db";

export type SessionStatus = ActiveSessionStatus | "served" | "abandoned";

export const ACTIVE_STATUSES: readonly ActiveSessionStatus[] = ["shopping", "cooking", "serving"];

const SessionId = z.string().uuid();

// Loads the caller's own session in an allowed phase, or the error response.
export async function loadOwnedSession(rawId: string, allowed: readonly SessionStatus[]) {
  const auth = await requireUser();
  if ("error" in auth) return auth;
  const { userSub } = auth;

  const parsed = SessionId.safeParse(rawId);
  if (!parsed.success) return { error: errorResponse("session_not_found") } as const;

  const player = await db.orm.public.Player.where({ userSub }).select("id").first();
  if (!player) return { error: errorResponse("session_not_found") } as const;

  const session = await db.orm.public.CookingSession
    .where({ id: parsed.data, playerId: player.id })
    .select("id", "dishId", "playerId", "status", "wrongPicks", "stepIdx")
    .first();
  if (!session) return { error: errorResponse("session_not_found") } as const;

  if (!allowed.includes(session.status)) return { error: errorResponse("wrong_phase") } as const;

  return { session, playerId: player.id } as const;
}
