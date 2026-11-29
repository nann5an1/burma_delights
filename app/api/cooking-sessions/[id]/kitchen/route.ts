import type { KitchenIngredient, KitchenResponse, KitchenStep } from "@/lib/api/types";
import { getCatalog } from "@/lib/game/catalog";
import { loadOwnedSession } from "@/lib/game/session";
import { NO_STORE, errorResponse, serverError } from "@/lib/http";
import { db } from "@/src/prisma/db";

// Returns this session's kitchen: the basket bought at the market, with spoon amounts, and the dish's steps in order.
export async function GET(_req: Request, ctx: RouteContext<"/api/cooking-sessions/[id]/kitchen">) {
  const { id } = await ctx.params;

  try {
    const owned = await loadOwnedSession(id, ["cooking"]);
    if ("error" in owned) return owned.error;
    const { session } = owned;
    const orm = db.orm.public;

    const [catalog, basketRows, dishRows, stepRows] = await Promise.all([
      getCatalog(),
      orm.SessionBasketItem.where({ sessionId: session.id }).select("ingredientId").all(),
      orm.DishIngredient.where({ dishId: session.dishId }).select("id", "ingredientId", "qty").all(),
      orm.DishStep.where({ dishId: session.dishId })
        .select("id", "position", "title", "action", "tool", "durationSeconds", "tip")
        .include("ingredients", (ingredients) => ingredients.select("ingredientId"))
        .all(),
    ]);
    const dish = catalog.dishById.get(session.dishId);
    if (!dish) return serverError("cooking-sessions/kitchen", new Error("session's dish is missing"));
    if (stepRows.length === 0) return errorResponse("steps_not_found");

    // Recipe order (the dish's ingredient list as seeded) keeps the basket and step instructions in a natural order.
    const listed = new Map(dishRows.map((row) => [row.ingredientId, row]));
    const recipeOrder = (ingredientId: bigint) => listed.get(ingredientId)?.id ?? BigInt(Number.MAX_SAFE_INTEGER);
    const byRecipeOrder = (a: bigint, b: bigint) => (recipeOrder(a) < recipeOrder(b) ? -1 : recipeOrder(a) > recipeOrder(b) ? 1 : 0);

    const basket: KitchenIngredient[] = basketRows
      .map((row) => row.ingredientId)
      .sort(byRecipeOrder)
      .flatMap((ingredientId) => {
        const ingredient = catalog.ingredientById.get(ingredientId);
        if (!ingredient) return [];
        const qty = listed.get(ingredientId)?.qty ?? null;
        return [{ id: ingredient.slug, name: ingredient.name, swatch: ingredient.swatch, qty: qty === null ? null : Number(qty) }];
      });

    const steps: KitchenStep[] = stepRows
      .sort((a, b) => a.position - b.position)
      .map((step) => ({
        id: String(step.id),
        position: step.position,
        title: step.title,
        action: step.action,
        tool: step.tool,
        durationSeconds: step.durationSeconds,
        tip: step.tip,
        ingredientIds: step.ingredients
          .map((i) => i.ingredientId)
          .sort(byRecipeOrder)
          .flatMap((ingredientId) => catalog.ingredientById.get(ingredientId)?.slug ?? []),
      }));

    const body: KitchenResponse = { sessionId: session.id, status: "cooking", dish: { id: dish.slug, name: dish.name }, basket, steps };
    return Response.json(body, { headers: NO_STORE });
  } catch (error) {
    return serverError("cooking-sessions/kitchen", error);
  }
}
