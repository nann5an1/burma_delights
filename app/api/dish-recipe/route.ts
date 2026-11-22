// GET /api/dish-recipe?dish=<slug> -> the recipe-book page for one dish: what to buy before cooking.
// Read-only: choosing a dish is not starting a game, so no cooking session is created here.
//
// Success: 200 DishRecipeResponse {
//   dish: { id: slug, name, description, grandmaLine, festivalName },
//   stepCount: number,
//   ingredients: [{ id: slug, name, stall: "fish" | "meat" | "produce" | "dry_goods", swatch }],
//   hasLookalikes: boolean
// }
// Errors:  400 invalid_input, 401 not_signed_in, 403 dish_locked | dish_festival_closed,
//          404 dish_not_found, 500 server_error

import { z } from "zod";
import type { DishRecipeResponse, MarketStall } from "@/lib/api/types";
import { requireUser } from "@/lib/bff/guards";
import { dishStatus } from "@/lib/game/unlocks";
import { NO_STORE, errorResponse, invalid, serverError } from "@/lib/http";
import { db } from "@/src/prisma/db";

const Query = z.object({ dish: z.string().trim().toLowerCase().regex(/^[a-z0-9-]{1,64}$/) });

// The order the market's stalls appear in, so the shopping list reads stall by stall.
const STALL_ORDER: Record<MarketStall, number> = { fish: 0, meat: 1, produce: 2, dry_goods: 3 };

export async function GET(req: Request) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;
  const { userSub } = auth;

  const parsed = Query.safeParse({ dish: new URL(req.url).searchParams.get("dish") });
  if (!parsed.success) return invalid();
  const slug = parsed.data.dish;

  try {
    const dish = await db.orm.public.Dish.where({ slug })
      .select("id", "slug", "name", "description", "grandmaLine", "festivalName", "unlockAfterDishId", "festivalFrom", "festivalTo")
      .include("steps", (steps) => steps.count())
      .first();
    if (!dish) return errorResponse("dish_not_found");

    // Same unlock rule as the dish list. Only the dish this one depends on needs a medal lookup.
    const unlockMedal =
      dish.unlockAfterDishId === null ? null : await medalOn(userSub, dish.unlockAfterDishId);
    const status = dishStatus(dish, () => unlockMedal !== null, new Date());
    if (status === "locked") return errorResponse("dish_locked");
    if (status === "festival-closed") return errorResponse("dish_festival_closed");

    // DISH_INGREDIENTS rows for this dish: required ones are the shopping list,
    // the others are market look-alikes (only their existence is shared here).
    const rows = await db.orm.public.DishIngredient.where({ dishId: dish.id })
      .select("id", "isRequired")
      .include("ingredient", (ingredient) => ingredient.select("slug", "name", "stall", "swatch"))
      .all();

    // The FK makes `ingredient` always present; the ORM types a to-one include as nullable.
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

/** The signed-in player's medal on one dish, or null. */
async function medalOn(userSub: string, dishId: bigint) {
  const player = await db.orm.public.Player.where({ userSub }).select("id").first();
  if (!player) return null;
  return db.orm.public.Medal.where({ playerId: player.id, dishId }).select("id").first();
}
