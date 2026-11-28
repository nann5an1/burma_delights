import "server-only";
import { createHash } from "node:crypto";
import type { BasketState } from "@/lib/api/types";
import { getCatalog, type Catalog, type CatalogIngredient } from "@/lib/game/catalog";
import { MARKET_STALLS, MAX_LOOKALIKES_PER_STALL } from "@/lib/game/market/stalls";
import { db } from "@/src/prisma/db";

type Orm = typeof db.orm.public;

export type MarketItemRule = {
  ingredientId: bigint;
  slug: string;
  isRequired: boolean;
  wrongPickHint: string | null;
};

export function autoLookalikeHint(name: string) {
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} isn't on your list today, dear. Check it again.`;
}

export function autoLookalikes(catalog: Catalog, sessionId: string, dishId: bigint): CatalogIngredient[] {
  const dishRows = catalog.dishIngredients.get(dishId) ?? [];
  const usedByDish = new Set(dishRows.map((r) => r.ingredientId));
  const curatedLookalikes = new Set(dishRows.filter((r) => !r.isRequired).map((r) => r.ingredientId));
  const rankForSession = (slug: string) => createHash("sha256").update(`${sessionId}:${slug}`).digest("hex");

  return MARKET_STALLS.flatMap((stall) => {
    const sold = catalog.ingredients.filter((i) => stall.sells.includes(i.stall));
    const curated = sold.filter((i) => curatedLookalikes.has(i.id)).length;
    const room = Math.max(0, MAX_LOOKALIKES_PER_STALL - curated);

    return sold
      .filter((i) => !usedByDish.has(i.id))
      .map((i) => ({ i, key: rankForSession(i.slug) }))
      .sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0))
      .slice(0, room)
      .map(({ i }) => i);
  });
}

// Everything this session's market sells.
export function marketItems(catalog: Catalog, sessionId: string, dishId: bigint): (CatalogIngredient & { isRequired: boolean })[] {
  const own = (catalog.dishIngredients.get(dishId) ?? []).flatMap((row) => {
    const ingredient = catalog.ingredientById.get(row.ingredientId);
    return ingredient ? [{ ...ingredient, isRequired: row.isRequired }] : [];
  });
  const auto = autoLookalikes(catalog, sessionId, dishId).map((i) => ({ ...i, isRequired: false }));
  return [...own, ...auto];
}

// Finds an ingredient in this session's market, or null.
export async function findMarketItem(sessionId: string, dishId: bigint, slug: string): Promise<MarketItemRule | null> {
  const catalog = await getCatalog();
  const ingredient = catalog.ingredientBySlug.get(slug);
  if (!ingredient) return null;

  const row = (catalog.dishIngredients.get(dishId) ?? []).find((r) => r.ingredientId === ingredient.id);
  if (row) {
    return { ingredientId: ingredient.id, slug: ingredient.slug, isRequired: row.isRequired, wrongPickHint: row.wrongPickHint };
  }

  if (!autoLookalikes(catalog, sessionId, dishId).some((i) => i.id === ingredient.id)) return null;
  return { ingredientId: ingredient.id, slug: ingredient.slug, isRequired: false, wrongPickHint: autoLookalikeHint(ingredient.name) };
}

// Basket progress: count, needed, complete and wrong picks.
export async function basketState(
  sessionId: string,
  dishId: bigint,
  wrongPicks: number,
  orm: Orm = db.orm.public,
): Promise<BasketState> {
  const [catalog, basketRows] = await Promise.all([
    getCatalog(),
    orm.SessionBasketItem.where({ sessionId }).select("ingredientId").all(),
  ]);

  const needed = (catalog.dishIngredients.get(dishId) ?? []).filter((r) => r.isRequired).length;
  const basketCount = basketRows.length;

  return { basketCount, needed, complete: basketCount === needed, wrongPicks };
}
