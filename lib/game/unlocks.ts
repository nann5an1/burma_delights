import "server-only";
import type { DishStatus } from "@/lib/api/types";

export type UnlockRule<Id> = {
  unlockAfterDishId: Id | null;
  festivalFrom: Date | null;
  festivalTo: Date | null;
};

// Decides whether a dish is open, locked or festival-closed.
export function dishStatus<Id>(dish: UnlockRule<Id>, hasMedalOn: (dishId: Id) => boolean, now: Date): DishStatus {
  const t = now.getTime();
  const from = dish.festivalFrom?.getTime();
  const to = dish.festivalTo?.getTime();
  if ((from !== undefined && t < from) || (to !== undefined && t > to)) return "festival-closed";
  if (dish.unlockAfterDishId !== null && !hasMedalOn(dish.unlockAfterDishId)) return "locked";
  return "open";
}
