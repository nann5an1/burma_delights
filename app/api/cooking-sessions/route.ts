import { z } from "zod";
import type { StartSessionResponse } from "@/lib/api/types";
import { requireUserForWrite } from "@/lib/guards";
import { ACTIVE_STATUSES } from "@/lib/game/session";
import { dishStatus } from "@/lib/game/unlocks";
import { NO_STORE, errorResponse, invalid, readJson, serverError } from "@/lib/http";
import { db } from "@/src/prisma/db";
import { ActiveSessionStatus } from "@/lib/api/types";

const Body = z.object({ dishId: z.string().trim().toLowerCase().regex(/^[a-z0-9-]{1,64}$/) });

// Starts (or resumes) the player's cooking session for an open dish.
export async function POST(req: Request) {
  const auth = await requireUserForWrite(req);
  if ("error" in auth) return auth.error;

  const { userSub } = auth;
  if(!userSub) return errorResponse("not_signed_in");

  const parsed = Body.safeParse(await readJson(req));
  if (!parsed.success) return invalid();

  try {
    const slug = parsed.data.dishId;
    const [dish, player] = await Promise.all([
      db.orm.public.Dish.where({ slug })
        .select("id", "slug", "unlockAfterDishId", "festivalFrom", "festivalTo")
        .first(),
      db.orm.public.Player.where({ userSub }).select("id").first(),
    ]);
    if (!dish) return errorResponse("dish_not_found");
    if (!player) return errorResponse("not_signed_in");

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

  const sessionActive = await db.orm.public.CookingSession
    .where({ playerId: player.id })
    .where((s) => s.status.in([...ACTIVE_STATUSES]))
    .select("id", "dishId", "status")
    .first();

  if (sessionActive) {
    if (sessionActive.dishId !== dish.id) return errorResponse("session_active");
    return Response.json(
      { sessionId: sessionActive.id, dishId: dish.slug, status: sessionActive.status as ActiveSessionStatus, resumed: true } satisfies StartSessionResponse,
      { headers: NO_STORE },
    );
  }

  const created = await db.orm.public.CookingSession
      .select("id", "status")
      .create({ dishId: dish.id, playerId: player.id });
        return Response.json(
          { sessionId: created.id, dishId: dish.slug, status: "shopping", resumed: false } satisfies StartSessionResponse,
          { status: 201, headers: NO_STORE },
        );

  } catch (error) {
    return serverError("cooking-sessions/start", error);
  }
}
