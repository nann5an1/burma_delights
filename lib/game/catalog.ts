// lib/game/catalog.ts
// The game's catalogue (dishes, ingredients, and which ingredients each dish's market sells), kept in
// server memory so the market routes don't ask the database for it on every tap.
//
// Safe to cache because it's the SAME for every player and only changes when `pnpm db:seed` runs.
// Per-player data (sessions, baskets, medals) is never cached here: it always comes from the database.
//
// Freshness: reloaded at most every CATALOG_TTL_MS, so a re-seed shows up within that time without a
// server restart. Each server instance (and each serverless function instance) keeps its own copy.

import "server-only";
import type { MarketStall } from "@/lib/api/types";
import { db } from "@/src/prisma/db";

const CATALOG_TTL_MS = 10 * 60 * 1000;

export type CatalogIngredient = { id: bigint; slug: string; name: string; stall: MarketStall; swatch: string | null };
export type CatalogDishIngredient = { ingredientId: bigint; isRequired: boolean; wrongPickHint: string | null };
export type CatalogDish = { id: bigint; slug: string; name: string };

export type Catalog = {
  ingredients: readonly CatalogIngredient[];
  ingredientById: ReadonlyMap<bigint, CatalogIngredient>;
  ingredientBySlug: ReadonlyMap<string, CatalogIngredient>;
  dishById: ReadonlyMap<bigint, CatalogDish>;
  /** A dish's DISH_INGREDIENTS rows: its required ingredients and hand-written look-alikes. */
  dishIngredients: ReadonlyMap<bigint, readonly CatalogDishIngredient[]>;
};

let cached: { at: number; catalog: Promise<Catalog> } | null = null;

/** The catalogue, from memory when fresh, otherwise loaded with three queries run together. */
export function getCatalog(): Promise<Catalog> {
  if (cached && Date.now() - cached.at < CATALOG_TTL_MS) return cached.catalog;

  const catalog = loadCatalog();
  cached = { at: Date.now(), catalog };
  // A failed load must not stay cached: the next request tries again.
  catalog.catch(() => {
    if (cached?.catalog === catalog) cached = null;
  });
  return catalog;
}

async function loadCatalog(): Promise<Catalog> {
  const [ingredients, dishes, dishIngredientRows] = await Promise.all([
    db.orm.public.Ingredient.select("id", "slug", "name", "stall", "swatch").all(),
    db.orm.public.Dish.select("id", "slug", "name").all(),
    db.orm.public.DishIngredient.select("dishId", "ingredientId", "isRequired", "wrongPickHint").all(),
  ]);

  const dishIngredients = new Map<bigint, CatalogDishIngredient[]>();
  for (const row of dishIngredientRows) {
    const list = dishIngredients.get(row.dishId) ?? [];
    list.push({ ingredientId: row.ingredientId, isRequired: row.isRequired, wrongPickHint: row.wrongPickHint });
    dishIngredients.set(row.dishId, list);
  }

  return {
    ingredients,
    ingredientById: new Map(ingredients.map((i) => [i.id, i])),
    ingredientBySlug: new Map(ingredients.map((i) => [i.slug, i])),
    dishById: new Map(dishes.map((d) => [d.id, d])),
    dishIngredients,
  };
}
