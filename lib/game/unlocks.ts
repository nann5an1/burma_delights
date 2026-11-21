import "server-only";
import type { DishStatus } from "@/lib/api/types";

/** The DISHES columns that decide whether a dish can be opened. */
export type UnlockRule<Id> = {
  unlockAfterDishId: Id | null;
  festivalFrom: Date | null;
  festivalTo: Date | null;
};

/**
 * The one place the game decides whether a dish is open. Used by /api/me/progress (the dish list)
 * and /api/dish-recipe (the recipe page), so both always agree. Always uses the SERVER's clock.
 * - festival-closed: a festival dish outside its festival dates
 * - locked:          needs a medal on `unlockAfterDishId` first
 * - open:            otherwise
 */
export function dishStatus<Id>(dish: UnlockRule<Id>, hasMedalOn: (dishId: Id) => boolean, now: Date): DishStatus {
  const t = now.getTime();
  const from = dish.festivalFrom?.getTime();
  const to = dish.festivalTo?.getTime();
  if ((from !== undefined && t < from) || (to !== undefined && t > to)) return "festival-closed";
  if (dish.unlockAfterDishId !== null && !hasMedalOn(dish.unlockAfterDishId)) return "locked";
  return "open";
}
