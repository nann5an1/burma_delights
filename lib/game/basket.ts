// lib/game/basket.ts
//
// What this file is for:
//   The market's rules, shared by the market routes so they can never disagree:
//     GET    /api/cooking-sessions/{id}/market                    -> marketItems (+ the basket rows)
//     PUT    /api/cooking-sessions/{id}/basket/items/{slug}       -> findMarketItem + basketState
//     DELETE /api/cooking-sessions/{id}/basket/items/{slug}       -> findMarketItem + basketState
//
// Speed: everything that never changes (ingredients, each dish's list) comes from the in-memory
// catalogue (lib/game/catalog.ts), so these functions add at most ONE database query (the basket count).
//
// What it is NOT:
//   - It does not check who is calling or whether the session is theirs. The route has already done
//     that with loadOwnedSession BEFORE calling anything here. These functions trust their inputs.
//   - It does not build Responses. It returns plain data; the route decides the HTTP answer.

import "server-only";
import { createHash } from "node:crypto";
import type { BasketState } from "@/lib/api/types";
import { getCatalog, type Catalog, type CatalogIngredient } from "@/lib/game/catalog";
import { MARKET_STALLS, MAX_LOOKALIKES_PER_STALL } from "@/lib/game/stalls";
import { db } from "@/src/prisma/db";

/**
 * Optional last argument: pass the transaction's ORM (`tx.orm.public`) when calling from inside
 * db.transaction(...), so the read sees the transaction's own writes. Otherwise the default is used.
 */
type Orm = typeof db.orm.public;

/** One ingredient as THIS session's market sells it. Server-only: never send isRequired or the hint unasked. */
export type MarketItemRule = {
  /** Numeric INGREDIENTS_ID, what SESSION_BASKET_ITEMS stores. */
  ingredientId: bigint;
  /** The slug, what the client knows it by. */
  slug: string;
  isRequired: boolean;
  /** The vendor's line for a look-alike. Always set when isRequired is false. */
  wrongPickHint: string | null;
};

/** The vendor's line for an auto-picked look-alike (hand-written hints exist only for curated ones). */
export function autoLookalikeHint(name: string) {
  // Ingredient names are stored lower case ("pickled tea leaves"); a sentence starts with a capital.
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} isn't on your list today, dear. Check it again.`;
}

/**
 * The look-alikes the market adds on top of the dish's own DISH_INGREDIENTS rows, so every stall has
 * something to get wrong. Rules:
 *   - up to MAX_LOOKALIKES_PER_STALL per drawn stall, counting the dish's hand-written look-alikes
 *     (mohinga has some) first; auto-picks only fill the rest
 *   - picked from ingredients that stall sells and the dish doesn't use at all
 *   - FIXED for a session: candidates are ranked by a hash of (sessionId, slug), so GET market and
 *     every PUT/DELETE agree, and a refresh shows the same stalls. A new session gets new ones.
 * No database query: it only reads the catalogue.
 */
export function autoLookalikes(catalog: Catalog, sessionId: string, dishId: bigint): CatalogIngredient[] {
  const dishRows = catalog.dishIngredients.get(dishId) ?? [];
  const usedByDish = new Set(dishRows.map((r) => r.ingredientId));
  const curatedLookalikes = new Set(dishRows.filter((r) => !r.isRequired).map((r) => r.ingredientId));
  const rank = (slug: string) => createHash("sha256").update(`${sessionId}:${slug}`).digest("hex");

  return MARKET_STALLS.flatMap((stall) => {
    const sold = catalog.ingredients.filter((i) => stall.sells.includes(i.stall));
    const curated = sold.filter((i) => curatedLookalikes.has(i.id)).length;
    const room = Math.max(0, MAX_LOOKALIKES_PER_STALL - curated);

    return sold
      .filter((i) => !usedByDish.has(i.id))
      .map((i) => ({ i, key: rank(i.slug) }))
      .sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0))
      .slice(0, room)
      .map(({ i }) => i);
  });
}

/**
 * Everything this session's market sells: the dish's DISH_INGREDIENTS rows (required + hand-written
 * look-alikes) plus this session's auto-picked look-alikes. Used by GET market to draw the stalls.
 */
export function marketItems(catalog: Catalog, sessionId: string, dishId: bigint): (CatalogIngredient & { isRequired: boolean })[] {
  const own = (catalog.dishIngredients.get(dishId) ?? []).flatMap((row) => {
    const ingredient = catalog.ingredientById.get(row.ingredientId);
    return ingredient ? [{ ...ingredient, isRequired: row.isRequired }] : [];
  });
  const auto = autoLookalikes(catalog, sessionId, dishId).map((i) => ({ ...i, isRequired: false }));
  return [...own, ...auto];
}

/**
 * "Is this ingredient sold in THIS session's market, and is it the real one?"
 * null -> the route answers ingredient_not_found. No database query: it only reads the catalogue.
 *
 * A real slug isn't enough: "lemongrass" exists, but if this market doesn't sell it, it must not be accepted.
 */
export async function findMarketItem(sessionId: string, dishId: bigint, slug: string): Promise<MarketItemRule | null> {
  const catalog = await getCatalog();
  const ingredient = catalog.ingredientBySlug.get(slug);
  if (!ingredient) return null;

  // On THIS dish's list (required, or a hand-written look-alike)?
  const row = (catalog.dishIngredients.get(dishId) ?? []).find((r) => r.ingredientId === ingredient.id);
  if (row) {
    return { ingredientId: ingredient.id, slug: ingredient.slug, isRequired: row.isRequired, wrongPickHint: row.wrongPickHint };
  }

  // Otherwise, only if it's one of this session's auto-picked look-alikes.
  if (!autoLookalikes(catalog, sessionId, dishId).some((i) => i.id === ingredient.id)) return null;
  return { ingredientId: ingredient.id, slug: ingredient.slug, isRequired: false, wrongPickHint: autoLookalikeHint(ingredient.name) };
}

/**
 * "How far along is this basket?" -> { basketCount, needed, complete, wrongPicks }
 * One database query (the basket count); `needed` comes from the catalogue.
 *
 * wrongPicks is passed in, not read here, because the caller already has it:
 *   - PUT on a look-alike: the NEW value it just wrote (so the response shows the updated count)
 *   - otherwise: session.wrongPicks from loadOwnedSession
 */
export async function basketState(
  sessionId: string,
  dishId: bigint,
  wrongPicks: number,
  orm: Orm = db.orm.public,
): Promise<BasketState> {
  const [catalog, basketRows] = await Promise.all([
    getCatalog(),
    // Counting ALL rows is correct because PUT only ever inserts REQUIRED items:
    // that rule lives in PUT, and this function relies on it.
    orm.SessionBasketItem.where({ sessionId }).select("ingredientId").all(),
  ]);

  const needed = (catalog.dishIngredients.get(dishId) ?? []).filter((r) => r.isRequired).length;
  const basketCount = basketRows.length;

  // === not >=: if basketCount ever exceeds needed, something is broken, and "complete" staying
  // false makes that visible instead of letting the player move on.
  return { basketCount, needed, complete: basketCount === needed, wrongPicks };
}
