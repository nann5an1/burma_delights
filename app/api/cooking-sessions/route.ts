// POST /api/cooking-sessions { dishId } -> start a cooking game, or continue the one already running.
// Called by the "Go to the market" button on /recipe/ingredient-list.
//
// GUIDE FILE: the steps are written as comments. Replace each TODO with code, then delete the hints.
//
// Success: 201 StartSessionResponse  a new session was created         (resumed: false)
//          200 StartSessionResponse  the player's running session for THIS dish (resumed: true)
// Errors:  401 not_signed_in, 403 forbidden (not same origin), 400 invalid_input,
//          404 dish_not_found, 403 dish_locked | dish_festival_closed,
//          409 session_active (a session for a DIFFERENT dish is still running), 500 server_error
//
// Why POST is safe to call twice: a double-tap, a retry after a network blip, or Back-then-tap-again
// all land on the "same dish -> return the existing session" branch. Nothing is created twice.

import { z } from "zod";
import type { StartSessionResponse } from "@/lib/api/types";
import { requireUserForWrite } from "@/lib/bff/guards";
import { ACTIVE_STATUSES } from "@/lib/game/session";
import { dishStatus } from "@/lib/game/unlocks";
import { NO_STORE, errorResponse, invalid, readJson, serverError } from "@/lib/http";
import { db } from "@/src/prisma/db";
import { ActiveSessionStatus } from "@/lib/api/types";

// Same slug rule as GET /api/dish-recipe. The client sends the slug, never the numeric DISHES_ID.
const Body = z.object({ dishId: z.string().trim().toLowerCase().regex(/^[a-z0-9-]{1,64}$/) });

export async function POST(req: Request) {
  // STEPS 1-2: same origin (CSRF guard), then signed in. See lib/bff/guards.ts.
  const auth = await requireUserForWrite(req);
  if ("error" in auth) return auth.error;

  const { userSub } = auth;
  if(!userSub) return errorResponse("not_signed_in");

  // STEP 3: Validate the body. readJson returns null (never throws) for a missing or broken body.
  const parsed = Body.safeParse(await readJson(req));
  if (!parsed.success) return invalid();

  try {
    // STEP 4: Load the dish and the player.
    //   - Dish by slug, with the columns dishStatus() needs (copy the select from dish-recipe/route.ts).
    //     Not found -> errorResponse("dish_not_found").
   // STEP 4: dish + player. They don't depend on each other, so fetch them together.
    const slug = parsed.data.dishId;
    const [dish, player] = await Promise.all([
      db.orm.public.Dish.where({ slug })
        .select("id", "slug", "unlockAfterDishId", "festivalFrom", "festivalTo")
        .first(),
      db.orm.public.Player.where({ userSub }).select("id").first(),
    ]);
    if (!dish) return errorResponse("dish_not_found");
    if (!player) return errorResponse("not_signed_in");

// STEP 5: unlock check. Look the medal up first; dishStatus only reads the answer.
  const unlockMedal =
    dish.unlockAfterDishId === null
      ? null
      : await db.orm.public.Medal
          .where({ playerId: player.id, dishId: dish.unlockAfterDishId })
          .select("id")
          .first();

  const dishStat = dishStatus(dish, () => unlockMedal !== null, new Date());
  if (dishStat === "locked") return errorResponse("dish_locked");
  if (dishStat === "festival-closed") return errorResponse("dish_festival_closed");

// STEP 6: the player's running session, if any (at most one, guaranteed by the unique index).
  const sessionActive = await db.orm.public.CookingSession
    .where({ playerId: player.id })
    .where((s) => s.status.in([...ACTIVE_STATUSES]))
    .select("id", "dishId", "status")
    .first();

  if (sessionActive) {
    if (sessionActive.dishId !== dish.id) return errorResponse("session_active");
    return Response.json(
      { sessionId: sessionActive.id, dishId: dish.slug, status: sessionActive.status as ActiveSessionStatus, resumed: true } satisfies StartSessionResponse,
      { headers: NO_STORE },  // 200: continuing, not creating
    );
  }

    // STEP 7: Create the session. status defaults to "shopping" and the UUID is made by Postgres.
  const created = await db.orm.public.CookingSession
      .select("id", "status")
      .create({ dishId: dish.id, playerId: player.id });
        return Response.json(
          { sessionId: created.id, dishId: dish.slug, status: "shopping", resumed: false } satisfies StartSessionResponse,
          { status: 201, headers: NO_STORE },
        );

    // STEP 8 (inside the catch below): the race between two tabs.
    //   Tab A and tab B both pass step 6 ("no active session") at the same moment and both insert.
    //   Postgres lets one win; the other fails on the unique index with SQLSTATE 23505.
    //   That is not a server error, it means "a session now exists": run step 6 again and return
    //   that result (200 resumed for the same dish, or 409 session_active for a different one).
    //   How to recognise it (the ORM normalises driver errors to this shape):
    //     const isUniqueViolation = (e as { sqlState?: string } | null)?.sqlState === "23505";

  } catch (error) {
    // TODO (step 8): if it's a unique violation, re-run step 6 and return its answer instead.
    return serverError("cooking-sessions/start", error);
  }
}