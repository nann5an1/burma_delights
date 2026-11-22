// lib/game/session.ts
// GUIDE FILE: the steps are written as comments. Replace each TODO with code, then delete the hints.
//
// What this file is for:
//   Every route under /api/cooking-sessions/[id]/... must answer the same question first:
//   "Is the caller signed in, is this session theirs, and is it in the right phase for this route?"
//   This helper answers it ONCE, so GET market, PUT basket, DELETE basket (and later kitchen/serve)
//   can't each get it slightly wrong.
//
// What it is NOT:
//   - It does not build the route's success response. Each route does its own job after this.
//   - It remembers nothing between requests. It runs fresh on every request.

import "server-only";
import { z } from "zod";
import type { ActiveSessionStatus } from "@/lib/api/types";
import { requireUser } from "@/lib/bff/guards";
import { errorResponse } from "@/lib/http";
import { db } from "@/src/prisma/db";

/** All values of COOKING_SESSIONS.SESSION_STATUS. */
export type SessionStatus = ActiveSessionStatus | "served" | "abandoned";

/** The statuses that count as "still being played". The one-active-session index uses the same rule. */
export const ACTIVE_STATUSES: readonly ActiveSessionStatus[] = ["shopping", "cooking", "serving"];

// The {id} from the URL is untrusted text. Only a real UUID may reach Postgres:
// "abc" would make Postgres throw "invalid input syntax for type uuid" -> a 500 instead of a 404.
const SessionId = z.string().uuid();

/**
 * The result is EITHER the session OR the Response to send back. The caller does:
 *
 *   const r = await loadOwnedSession(id, ["shopping"]);
 *   if ("error" in r) return r.error;
 *   r.session.dishId  // safe to use from here on
 */
export async function loadOwnedSession(rawId: string, allowed: readonly SessionStatus[]) {
  // STEP 1: Who is calling?
  //   Do this FIRST, so a signed-out caller learns nothing (not even "that id is badly formed").
    const auth = await requireUser();
    if ("error" in auth) return auth;
    const { userSub } = auth;

  // STEP 2: Is the id even a UUID?
    const parsed = SessionId.safeParse(rawId);
          if (!parsed.success) return { error: errorResponse("session_not_found") } as const;
  

  // STEP 3: Which player row is this caller?
  //   Same lookup as in app/api/dish-recipe/route.ts (medalOn):
    const player = await db.orm.public.Player
    .where({ userSub })
    .select("id").first();
          if (!player) return { error: errorResponse("session_not_found") } as const;
  
  // STEP 4: Load the session by id AND owner, in ONE query.  <- the most important line in this file
    const session = await db.orm.public.CookingSession
            .where({ id: parsed.data, playerId: player.id })
            .select("id", "dishId", "playerId", "status", "wrongPicks", "stepIdx")
            .first();
    if (!session) return { error: errorResponse("session_not_found") } as const;

  //   NEVER: .where({ id }) and then `if (session.playerId !== player.id)` afterwards.
  //   Forgetting that `if` in one route lets player A play player B's game (an IDOR).
  //   With the owner inside the WHERE, someone else's session simply isn't found.
  //   "Doesn't exist" and "not yours" both give 404, so nobody can probe which ids are real.

  // STEP 5: Is the session in a phase this route allows?
    if (!allowed.includes(session.status)) return { error: errorResponse("wrong_phase") } as const;
    // e.g. the market routes pass ["shopping"]; a summary route might pass every status.

  // STEP 6: Hand the session (and the player id, which write routes need) to the route.
    return { session, playerId: player.id } as const;
}
