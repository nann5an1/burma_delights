import "server-only";
import { stationOf } from "@/lib/game/kitchen/rules";
import type { DishScoreInput } from "@/lib/game/medals";
import type { db } from "@/src/prisma/db";

type Orm = typeof db.orm.public;
type ScoredSession = { id: string; dishId: bigint; wrongPicks: number };

// Gathers what the medal score needs for a session: its saved kitchen step results, the dish's steps, market wrong picks and toppings.
export async function loadDishScoreInput(orm: Orm, session: ScoredSession, toppingsChosen: number): Promise<DishScoreInput> {
  const [steps, results, garnishes] = await Promise.all([
    orm.DishStep.where({ dishId: session.dishId })
      .select("id", "tool", "durationSeconds")
      .include("ingredients", (ingredients) => ingredients.select("ingredientId"))
      .all(),
    orm.SessionStepResult.where({ sessionId: session.id }).select("stepId", "onTime", "mistakes").all(),
    orm.DishGarnish.where({ dishId: session.dishId }).select("id").all(),
  ]);
  const resultOf = new Map(results.map((r) => [r.stepId, r]));
  const timed = steps.filter((s) => s.durationSeconds !== null);
  const stove = steps.filter((s) => stationOf(s.tool) === "stove");

  return {
    timedSteps: timed.length,
    timedOnTime: timed.filter((s) => resultOf.get(s.id)?.onTime === true).length,
    cookingSlots: stove.reduce((n, s) => n + s.ingredients.length, 0),
    cookingMistakes: stove.reduce((n, s) => n + (resultOf.get(s.id)?.mistakes ?? 0), 0),
    wrongPicks: session.wrongPicks,
    toppingsChosen,
    toppingsOffered: garnishes.length,
  };
}
