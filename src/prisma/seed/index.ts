import { db } from "../db";
import { DISHES } from "./dishes";
import { INGREDIENTS } from "./ingredients";
import { seedDishSteps } from "./seedSteps";
import { DISH_STEPS } from "./steps";
import { validateSeedData } from "./validate";

// Seeds the catalogue tables.
async function seedDatabase() {
  validateSeedData();

  const summary = await db.transaction(async (tx) => {
    const orm = tx.orm.public;

    const ingredientId = new Map<string, bigint>();
    for (const i of INGREDIENTS) {
      const row = await orm.Ingredient.select("id").upsert({
        create: { slug: i.slug, name: i.name, stall: i.stall, swatch: i.swatch },
        update: { name: i.name, stall: i.stall, swatch: i.swatch },
        conflictOn: { slug: i.slug },
      });
      ingredientId.set(i.slug, row.id);
    }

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

    for (const d of DISHES) {
      await orm.Dish.where({ id: dishId.get(d.slug)! }).updateAll({
        unlockAfterDishId: d.unlockAfter ? dishId.get(d.unlockAfter)! : null,
      });
    }

    let marketRows = 0;
    let garnishRows = 0;
    let stepRows = 0;
    let stepIngredientRows = 0;
    for (const d of DISHES) {
      const id = dishId.get(d.slug)!;

      const market = [
        ...d.required.map((slug) => ({ slug, isRequired: true, wrongPickHint: null as string | null, qty: d.qty?.[slug]?.toString() ?? null })),
        ...(d.lookalikes ?? []).map((l) => ({ slug: l.slug, isRequired: false, wrongPickHint: l.hint, qty: null })),
      ];
      const keepIngredientIds: bigint[] = [];
      for (const m of market) {
        const ingId = ingredientId.get(m.slug)!;
        keepIngredientIds.push(ingId);
        await orm.DishIngredient.upsert({
          create: { dishId: id, ingredientId: ingId, isRequired: m.isRequired, wrongPickHint: m.wrongPickHint, qty: m.qty },
          update: { isRequired: m.isRequired, wrongPickHint: m.wrongPickHint, qty: m.qty },
          conflictOn: { dishId: id, ingredientId: ingId },
        });
        marketRows++;
      }
      const existingMarket = await orm.DishIngredient.where({ dishId: id }).select("id", "ingredientId").all();
      const staleMarket = existingMarket.filter((r) => !keepIngredientIds.includes(r.ingredientId)).map((r) => r.id);
      if (staleMarket.length) await orm.DishIngredient.where((r) => r.id.in(staleMarket)).deleteAll();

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

      const stepSummary = await seedDishSteps(orm, id, DISH_STEPS[d.slug] ?? [], ingredientId);
      stepRows += stepSummary.steps;
      stepIngredientRows += stepSummary.ingredientRows;
    }

    return { ingredients: ingredientId.size, dishes: dishId.size, marketRows, garnishRows, stepRows, stepIngredientRows };
  });

  console.log("Seed complete:", summary);
}

seedDatabase()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.close());
