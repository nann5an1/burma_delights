import type { KitchenIngredient, KitchenResponse } from "@/lib/api/types";
import { DISHES } from "@/src/prisma/seed/dishes";
import { INGREDIENTS } from "@/src/prisma/seed/ingredients";
import { DISH_STEPS } from "@/src/prisma/seed/steps";

type MockKitchen = Omit<KitchenResponse, "sessionId">;

const INGREDIENT_BY_SLUG = new Map(INGREDIENTS.map((i) => [i.slug, i]));

function basketFor(slugs: readonly string[]): KitchenIngredient[] {
  return slugs.map((slug) => {
    const seed = INGREDIENT_BY_SLUG.get(slug);
    return { id: slug, name: seed?.name ?? slug, swatch: seed?.swatch ?? null };
  });
}

// Stand-in kitchen data per dish, built from the seed data until the kitchen API exists.
export const MOCK_KITCHENS = new Map<string, MockKitchen>(
  DISHES.filter((d) => DISH_STEPS[d.slug]).map((d) => [
    d.slug,
    {
      status: "cooking",
      dish: { id: d.slug, name: d.name },
      basket: basketFor(d.required),
      steps: DISH_STEPS[d.slug].map((s, index) => ({
        id: `${d.slug}-${index + 1}`,
        position: index + 1,
        title: s.title,
        action: s.action,
        tool: s.tool,
        durationSeconds: s.durationSeconds ?? null,
        tip: s.tip ?? null,
        ingredientIds: s.ingredients,
      })),
    },
  ]),
);
