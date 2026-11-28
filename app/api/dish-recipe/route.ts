import { z } from "zod";
import type { DishRecipeResponse, MarketStall } from "@/lib/api/types";
import { requireUser } from "@/lib/auth/guards";
import { dishStatus } from "@/lib/game/unlocks";
import { NO_STORE, errorResponse, invalidInputResponse, serverError } from "@/lib/http";
import { db } from "@/src/prisma/db";

const Query = z.object({ dish: z.string().trim().toLowerCase().regex(/^[a-z0-9-]{1,64}$/) });

const STALL_ORDER: Record<MarketStall, number> = { fish: 0, meat: 1, produce: 2, dry_goods: 3 };

// Returns a dish's recipe card if the dish is open to the player.
export async function GET(req: Request) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;
  const { userSub } = auth;

  const parsed = Query.safeParse({ dish: new URL(req.url).searchParams.get("dish") });
  if (!parsed.success) return invalidInputResponse();
  const slug = parsed.data.dish;

  try {
    const dish = await db.orm.public.Dish.where({ slug })
      .select("id", "slug", "name", "description", "grandmaLine", "festivalName", "unlockAfterDishId", "festivalFrom", "festivalTo")
      .include("steps", (steps) => steps.count())
      .first();
    if (!dish) return errorResponse("dish_not_found");

    const unlockMedal =
      dish.unlockAfterDishId === null ? null : await medalOn(userSub, dish.unlockAfterDishId);
    const status = dishStatus(dish, () => unlockMedal !== null, new Date());
    if (status === "locked") return errorResponse("dish_locked");
    if (status === "festival-closed") return errorResponse("dish_festival_closed");

    const rows = await db.orm.public.DishIngredient.where({ dishId: dish.id })
      .select("id", "isRequired")
      .include("ingredient", (ingredient) => ingredient.select("slug", "name", "stall", "swatch"))
      .all();

    const ingredients = rows
      .flatMap((row) => (row.isRequired && row.ingredient ? [{ id: row.id, ingredient: row.ingredient }] : []))
      .sort((a, b) => STALL_ORDER[a.ingredient.stall] - STALL_ORDER[b.ingredient.stall] || (a.id < b.id ? -1 : 1))
      .map(({ ingredient }) => ({
        id: ingredient.slug,
        name: ingredient.name,
        stall: ingredient.stall,
        swatch: ingredient.swatch,
      }));

    return Response.json(
      {
        dish: {
          id: dish.slug,
          name: dish.name,
          description: dish.description,
          grandmaLine: dish.grandmaLine,
          festivalName: dish.festivalName,
        },
        stepCount: dish.steps,
        ingredients,
        hasLookalikes: rows.some((row) => !row.isRequired),
      } satisfies DishRecipeResponse,
      { headers: NO_STORE },
    );
  } catch (error) {
    return serverError("dish-recipe", error);
  }
}

async function medalOn(userSub: string, dishId: bigint) {
  const player = await db.orm.public.Player.where({ userSub }).select("id").first();
  if (!player) return null;
  return db.orm.public.Medal.where({ playerId: player.id, dishId }).select("id").first();
}
