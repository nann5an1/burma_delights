import { z } from "zod";
import type { ActiveSessionStatus, StartSessionResponse } from "@/lib/api/types";
import { requireUserForWrite } from "@/lib/auth/guards";
import { ACTIVE_STATUSES } from "@/lib/game/session";
import { dishStatus } from "@/lib/game/unlocks";
import { NO_STORE, errorResponse, invalidInputResponse, readJson, serverError } from "@/lib/http";
import { db } from "@/src/prisma/db";

const Body = z.object({
  dishId: z.string().trim().toLowerCase().regex(/^[a-z0-9-]{1,64}$/),
  restart: z.boolean().optional(),
});

const UNIQUE_VIOLATION = "23505";

const isUniqueViolation = (e: unknown) => (e as { sqlState?: string } | null)?.sqlState === UNIQUE_VIOLATION;

const findActiveSession = (playerId: bigint) =>
  db.orm.public.CookingSession
    .where({ playerId })
    .where((s) => s.status.in([...ACTIVE_STATUSES]))
    .select("id", "dishId", "status")
    .first();

type ActiveSession = NonNullable<Awaited<ReturnType<typeof findActiveSession>>>;
type StartDish = { id: bigint; slug: string };

const resumeOrConflict = (active: ActiveSession, dish: StartDish) =>
  active.dishId !== dish.id
    ? errorResponse("session_active")
    : Response.json(
        { sessionId: active.id, dishId: dish.slug, status: active.status as ActiveSessionStatus, resumed: true } satisfies StartSessionResponse,
        { headers: NO_STORE },
      );

// Starts (or resumes) the player's cooking session for an open dish; restart: true gives up another dish's session first.
export async function POST(req: Request) {
  const auth = await requireUserForWrite(req);
  if ("error" in auth) return auth.error;

  const { userSub } = auth;
  if (!userSub) return errorResponse("not_signed_in");

  const parsed = Body.safeParse(await readJson(req));
  if (!parsed.success) return invalidInputResponse();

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

    const active = await findActiveSession(player.id);
    const switchingDish = active !== null && active.dishId !== dish.id && parsed.data.restart === true;
    if (active && !switchingDish) return resumeOrConflict(active, dish);

    try {
      const created = await db.transaction(async (tx) => {
        const orm = tx.orm.public;
        if (switchingDish) {
          await orm.CookingSession
            .where({ playerId: player.id })
            .where((s) => s.status.in([...ACTIVE_STATUSES]))
            .updateAll({ status: "abandoned" });
        }
        return orm.CookingSession.select("id", "status").create({ dishId: dish.id, playerId: player.id });
      });
      return Response.json(
        { sessionId: created.id, dishId: dish.slug, status: "shopping", resumed: false } satisfies StartSessionResponse,
        { status: 201, headers: NO_STORE },
      );
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
      const winner = await findActiveSession(player.id);
      if (!winner) throw error;
      return resumeOrConflict(winner, dish);
    }
  } catch (error) {
    return serverError("cooking-sessions/start", error);
  }
}
