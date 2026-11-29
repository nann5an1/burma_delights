import "server-only";
import { createHash } from "node:crypto";
import type { Catalog, CatalogIngredient } from "@/lib/game/catalog";
import { MARKET_STALLS, MAX_LOOKALIKES_PER_STALL } from "@/lib/game/market/stalls";

export type MarketRow = CatalogIngredient & { isRequired: boolean; hint: string | null };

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

// Everything this session's market sells, with the vendor's hint for each look-alike.
export function marketItems(catalog: Catalog, sessionId: string, dishId: bigint): MarketRow[] {
  const own = (catalog.dishIngredients.get(dishId) ?? []).flatMap((row) => {
    const ingredient = catalog.ingredientById.get(row.ingredientId);
    if (!ingredient) return [];
    const hint = row.isRequired ? null : row.wrongPickHint ?? autoLookalikeHint(ingredient.name);
    return [{ ...ingredient, isRequired: row.isRequired, hint }];
  });
  const auto = autoLookalikes(catalog, sessionId, dishId).map((i) => ({ ...i, isRequired: false, hint: autoLookalikeHint(i.name) }));
  return [...own, ...auto];
}
