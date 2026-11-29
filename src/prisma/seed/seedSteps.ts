import type { db } from "../db";
import type { StepSeed } from "./types";

type Orm = typeof db.orm.public;

// Upserts one dish's kitchen steps by position, replaces each step's ingredients and drops steps past the end.
export async function seedDishSteps(orm: Orm, dishId: bigint, steps: readonly StepSeed[], ingredientId: ReadonlyMap<string, bigint>) {
  let ingredientRows = 0;
  for (const [index, s] of steps.entries()) {
    const fields = { title: s.title, action: s.action, tool: s.tool, durationSeconds: s.durationSeconds ?? null, tip: s.tip ?? null };
    const row = await orm.DishStep.select("id").upsert({
      create: { dishId, position: index + 1, ...fields },
      update: fields,
      conflictOn: { dishId, position: index + 1 },
    });
    await orm.DishStepIngredient.where({ stepId: row.id }).deleteAll();
    await orm.DishStepIngredient.createAll(s.ingredients.map((slug) => ({ stepId: row.id, ingredientId: ingredientId.get(slug)! })));
    ingredientRows += s.ingredients.length;
  }

  const existing = await orm.DishStep.where({ dishId }).select("id", "position").all();
  const stale = existing.filter((r) => r.position > steps.length).map((r) => r.id);
  if (stale.length) await orm.DishStep.where((r) => r.id.in(stale)).deleteAll();

  return { steps: steps.length, ingredientRows };
}
