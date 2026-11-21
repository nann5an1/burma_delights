// Seeds the recipe-book catalog: ingredients, dishes, each dish's market list and garnishes.
// Run: pnpm db:seed
//
// - Validates the data first (unknown slugs, duplicates, look-alike hints, unlock-chain cycles)
//   and touches the database only if everything is valid.
// - Runs in ONE transaction: either everything is written or nothing is.
// - Idempotent: rows are matched by slug / natural key, so re-running only applies changes.
//   Market and garnish rows that were removed from data.ts are deleted for that dish.
// - Never touches player data (PLAYERS, COOKING_SESSIONS, MEDALS, ...).

import { db } from "../db";
import { DISHES, INGREDIENTS, type DishSeed } from "./data";

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const HEX = /^#[0-9A-Fa-f]{6}$/;

function validate(): void {
  const errors: string[] = [];
  const ingredientSlugs = new Set<string>();
  for (const i of INGREDIENTS) {
    if (!SLUG.test(i.slug)) errors.push(`ingredient "${i.slug}": bad slug`);
    if (!HEX.test(i.swatch)) errors.push(`ingredient "${i.slug}": bad swatch ${i.swatch}`);
    if (ingredientSlugs.has(i.slug)) errors.push(`ingredient "${i.slug}": duplicate`);
    ingredientSlugs.add(i.slug);
  }

  const dishSlugs = new Set(DISHES.map((d) => d.slug));
  if (dishSlugs.size !== DISHES.length) errors.push("duplicate dish slug");
  const sortOrders = new Set(DISHES.map((d) => d.sortOrder));
  if (sortOrders.size !== DISHES.length) errors.push("duplicate dish sortOrder");

  for (const d of DISHES) {
    if (!SLUG.test(d.slug)) errors.push(`dish "${d.slug}": bad slug`);
    if (d.required.length === 0) errors.push(`dish "${d.slug}": no required ingredients`);
    const market = [...d.required, ...(d.lookalikes ?? []).map((l) => l.slug)];
    if (new Set(market).size !== market.length) errors.push(`dish "${d.slug}": ingredient listed twice`);
    for (const s of market) if (!ingredientSlugs.has(s)) errors.push(`dish "${d.slug}": unknown ingredient "${s}"`);
    for (const l of d.lookalikes ?? []) if (!l.hint.trim()) errors.push(`dish "${d.slug}": look-alike "${l.slug}" needs a hint`);
    const garnishes = d.garnishes ?? [];
    if (new Set(garnishes).size !== garnishes.length) errors.push(`dish "${d.slug}": garnish listed twice`);
    if (d.unlockAfter !== undefined && !dishSlugs.has(d.unlockAfter)) errors.push(`dish "${d.slug}": unknown unlockAfter "${d.unlockAfter}"`);
    if (d.unlockAfter === d.slug) errors.push(`dish "${d.slug}": unlocks after itself`);
    if (d.festival && d.festival.from > d.festival.to) errors.push(`dish "${d.slug}": festival ends before it starts`);
  }

  // Every unlock chain must end at a starter (no cycles), or the dishes in it can never open.
  const bySlug = new Map(DISHES.map((d) => [d.slug, d]));
  for (const d of DISHES) {
    const seen = new Set<string>();
    for (let cur: DishSeed | undefined = d; cur?.unlockAfter; cur = bySlug.get(cur.unlockAfter)) {
      if (seen.has(cur.slug)) { errors.push(`dish "${d.slug}": unlock chain has a cycle`); break; }
      seen.add(cur.slug);
    }
  }
  if (!DISHES.some((d) => !d.unlockAfter && !d.festival)) errors.push("no starter dish is open by default");

  if (errors.length) throw new Error(`Seed data is invalid:\n- ${errors.join("\n- ")}`);
}

async function seed() {
  validate();

  const summary = await db.transaction(async (tx) => {
    const orm = tx.orm.public;

    // 1. Ingredients (by slug).
    const ingredientId = new Map<string, bigint>();
    for (const i of INGREDIENTS) {
      const row = await orm.Ingredient.select("id").upsert({
        create: { slug: i.slug, name: i.name, stall: i.stall, swatch: i.swatch },
        update: { name: i.name, stall: i.stall, swatch: i.swatch },
        conflictOn: { slug: i.slug },
      });
      ingredientId.set(i.slug, row.id);
    }

    // 2. Dishes (by slug). Unlock links are set in step 3, once every dish has an id.
    const dishId = new Map<string, bigint>();
    for (const d of DISHES) {
      const fields = {
        name: d.name,
        sortOrder: d.sortOrder,
        description: d.description,
        grandmaLine: d.grandmaLine ?? null,
        festivalName: d.festival?.name ?? null,
        festivalFrom: d.festival?.from ?? null,
        festivalTo: d.festival?.to ?? null,
      };
      const row = await orm.Dish.select("id").upsert({
        create: { slug: d.slug, ...fields },
        update: fields,
        conflictOn: { slug: d.slug },
      });
      dishId.set(d.slug, row.id);
    }

    // 3. Unlock chain.
    for (const d of DISHES) {
      await orm.Dish.where({ id: dishId.get(d.slug)! }).updateAll({
        unlockAfterDishId: d.unlockAfter ? dishId.get(d.unlockAfter)! : null,
      });
    }

    let marketRows = 0;
    let garnishRows = 0;
    for (const d of DISHES) {
      const id = dishId.get(d.slug)!;

      // 4. Market list: required ingredients + look-alikes (by dish + ingredient).
      const market = [
        ...d.required.map((slug) => ({ slug, isRequired: true, wrongPickHint: null as string | null })),
        ...(d.lookalikes ?? []).map((l) => ({ slug: l.slug, isRequired: false, wrongPickHint: l.hint })),
      ];
      const keepIngredientIds: bigint[] = [];
      for (const m of market) {
        const ingId = ingredientId.get(m.slug)!;
        keepIngredientIds.push(ingId);
        await orm.DishIngredient.upsert({
          create: { dishId: id, ingredientId: ingId, isRequired: m.isRequired, wrongPickHint: m.wrongPickHint },
          update: { isRequired: m.isRequired, wrongPickHint: m.wrongPickHint },
          conflictOn: { dishId: id, ingredientId: ingId },
        });
        marketRows++;
      }
      const existingMarket = await orm.DishIngredient.where({ dishId: id }).select("id", "ingredientId").all();
      const staleMarket = existingMarket.filter((r) => !keepIngredientIds.includes(r.ingredientId)).map((r) => r.id);
      if (staleMarket.length) await orm.DishIngredient.where((r) => r.id.in(staleMarket)).deleteAll();

      // 5. Garnishes (by dish + name). Existing positions are shifted out of the way first so
      //    reordering never collides with the (DISH_ID, POSITION) unique key.
      const garnishes = d.garnishes ?? [];
      const existingGarnishes = await orm.DishGarnish.where({ dishId: id }).select("id", "name", "position").all();
      for (const g of existingGarnishes) {
        await orm.DishGarnish.where({ id: g.id }).updateAll({ position: g.position + 1000 });
      }
      for (const [index, name] of garnishes.entries()) {
        await orm.DishGarnish.upsert({
          create: { dishId: id, name, isClassic: true, position: index + 1 },
          update: { isClassic: true, position: index + 1 },
          conflictOn: { dishId: id, name },
        });
        garnishRows++;
      }
      const staleGarnish = existingGarnishes.filter((g) => !garnishes.includes(g.name)).map((g) => g.id);
      if (staleGarnish.length) await orm.DishGarnish.where((r) => r.id.in(staleGarnish)).deleteAll();
    }

    return { ingredients: ingredientId.size, dishes: dishId.size, marketRows, garnishRows };
  });

  console.log("Seed complete:", summary);
}

seed()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.close());
