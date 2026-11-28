import type { ProgressResponse } from "@/lib/api/types";
import { requireUser } from "@/lib/auth/guards";
import { tierName } from "@/lib/game/medals";
import { dishStatus } from "@/lib/game/unlocks";
import { NO_STORE, serverError } from "@/lib/http";
import { db } from "@/src/prisma/db";

// Returns the player's dishes with their status and medals.
export async function GET() {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;
  const { userSub } = auth;

  try {
    const now = new Date();
    const [dishes, player] = await Promise.all([
      db.orm.public.Dish
        .select("id", "slug", "name", "sortOrder", "unlockAfterDishId", "festivalName", "festivalFrom", "festivalTo")
        .all(),
      db.orm.public.Player.where({ userSub }).select("id").first(),
    ]);

    const medals = player
      ? await db.orm.public.Medal.where({ playerId: player.id }).select("dishId", "tierRank").all()
      : [];

    const tierByDish = new Map(medals.map((m) => [m.dishId, m.tierRank]));
    const slugById = new Map(dishes.map((d) => [d.id, d.slug]));

    const list = [...dishes]
      .sort((a, b) => a.sortOrder - b.sortOrder || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
      .map((dish) => {
        const status = dishStatus(dish, (id) => tierByDish.has(id), now);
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
