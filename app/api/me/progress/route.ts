// GET /api/me/progress -> the recipe book's dish list for the signed-in player.
//
// Success: 200 {
//   serverNow: ISO string,
//   totals: { medals, open, dishes },
//   dishes: [{ id: slug, name, status: "open" | "locked" | "festival-closed",
//              medal: "gold" | "silver" | "bronze" | null, festivalName: string | null,
//              lockedBy?: slug }]          // lockedBy only when status = "locked"
// }
// Errors:  401 not_signed_in, 500 server_error

import type { DishStatus, ProgressResponse } from "@/lib/api/types";
import { getVerifiedSub } from "@/lib/auth";
import { tierName } from "@/lib/game/medals";
import { NO_STORE, serverError, unauthorized } from "@/lib/http";
import { db } from "@/src/prisma/db";

export async function GET() {
  const userSub = await getVerifiedSub();
  if (!userSub) return unauthorized();

  try {
    const now = new Date();
    const [dishes, player] = await Promise.all([
      db.orm.public.Dish
        .select("id", "slug", "name", "sortOrder", "unlockAfterDishId", "festivalName", "festivalFrom", "festivalTo")
        .all(),
      db.orm.public.Player.where({ userSub }).select("id").first(),
    ]);

    // A signed-in user with no player row yet (sign-in creates it) simply has no medals.
    const medals = player
      ? await db.orm.public.Medal.where({ playerId: player.id }).select("dishId", "tierRank").all()
      : [];

    // One medal per (player, dish) is guaranteed by the MEDALS unique key.
    const tierByDish = new Map(medals.map((m) => [m.dishId, m.tierRank]));
    const slugById = new Map(dishes.map((d) => [d.id, d.slug]));

    const list = [...dishes]
      .sort((a, b) => a.sortOrder - b.sortOrder || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
      .map((dish) => {
        const from = dish.festivalFrom?.getTime();
        const to = dish.festivalTo?.getTime();
        const festivalClosed =
          (from !== undefined && now.getTime() < from) || (to !== undefined && now.getTime() > to);
        const unlocked = dish.unlockAfterDishId === null || tierByDish.has(dish.unlockAfterDishId);
        const status: DishStatus = festivalClosed ? "festival-closed" : unlocked ? "open" : "locked";
        const tier = tierByDish.get(dish.id);

        return {
          id: dish.slug,
          name: dish.name,
          status,
          medal: tier === undefined ? null : tierName(tier),
          festivalName: dish.festivalName,
          ...(status === "locked" && dish.unlockAfterDishId !== null
            ? { lockedBy: slugById.get(dish.unlockAfterDishId) ?? null }
            : {}),
        };
      });

    return Response.json(
      {
        serverNow: now.toISOString(),
        totals: {
          medals: medals.length,
          open: list.filter((d) => d.status === "open").length,
          dishes: list.length,
        },
        dishes: list,
      } satisfies ProgressResponse,
      { headers: NO_STORE },
    );
  } catch (error) {
    return serverError("me/progress", error);
  }
}
