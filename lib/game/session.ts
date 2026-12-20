import "server-only";
import { z } from "zod";
import type { ActiveSessionStatus } from "@/lib/api/types";
import { requireUser } from "@/lib/auth/guards";
import { errorResponse } from "@/lib/http";
import type { PlayerLimitName } from "@/lib/rateLimit/limits";
import { db } from "@/src/prisma/db";

export type SessionStatus = ActiveSessionStatus | "served" | "abandoned";

export const ACTIVE_STATUSES: readonly ActiveSessionStatus[] = ["shopping", "cooking", "serving"];

const SessionId = z.string().uuid();

const PLAYER_ID_TTL_MS = 10 * 60 * 1000;
const playerIds = new Map<string, { id: bigint; at: number }>();

// The player row id for a signed-in user, cached because it never changes for a given sub.
export async function findPlayerId(userSub: string): Promise<bigint | null> {
  const cached = playerIds.get(userSub);
  if (cached && Date.now() - cached.at < PLAYER_ID_TTL_MS) return cached.id;

  const player = await db.orm.public.Player.where({ userSub }).select("id").first();
  if (!player) {
    playerIds.delete(userSub);
    return null;
  }
  playerIds.set(userSub, { id: player.id, at: Date.now() });
  return player.id;
}

// Loads the caller's own session in an allowed phase, or the error response; writes pass "gameAction" for the tighter rate limit.
export async function loadOwnedSession(rawId: string, allowed: readonly SessionStatus[], limit: PlayerLimitName = "dataRetrieval") {
  const auth = await requireUser(limit);
  if ("error" in auth) return auth;
  const { userSub } = auth;

  const parsed = SessionId.safeParse(rawId);
  if (!parsed.success) return { error: errorResponse("session_not_found") } as const;

  const playerId = await findPlayerId(userSub);
  if (playerId === null) return { error: errorResponse("session_not_found") } as const;

  const session = await db.orm.public.CookingSession
    .where({ id: parsed.data, playerId })
    .select("id", "dishId", "playerId", "status", "wrongPicks", "stepIdx")
    .first();
  if (!session) return { error: errorResponse("session_not_found") } as const;

  if (!allowed.includes(session.status)) return { error: errorResponse("wrong_phase") } as const;

  return { session, playerId } as const;
}
