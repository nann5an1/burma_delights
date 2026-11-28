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
  dishIngredients: ReadonlyMap<bigint, readonly CatalogDishIngredient[]>;
};

let cached: { at: number; catalog: Promise<Catalog> } | null = null;

// Returns the cached ingredient and dish catalogue.
export function getCatalog(): Promise<Catalog> {
  if (cached && Date.now() - cached.at < CATALOG_TTL_MS) return cached.catalog;

  const catalog = loadCatalog();
  cached = { at: Date.now(), catalog };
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
