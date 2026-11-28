import type { KitchenIngredient, KitchenStep, KitchenTool } from "@/lib/api/types";
import { listNames } from "@/lib/format";
import type { KitchenState, Station } from "./types";

// Which station a step's tool is used at.
export function stationOf(tool: KitchenTool): Station {
  return tool === "pot" || tool === "pan" ? "stove" : "board";
}

export function hasReachedStation(state: KitchenState, step: KitchenStep, id: string) {
  return stationOf(step.tool) === "board" ? state.ingredients[id] !== "raw" : state.ingredients[id] === "inPot";
}

export function stepFinished(state: KitchenState, step: KitchenStep) {
  return step.ingredientIds.every((id) => hasReachedStation(state, step, id));
}

// Why an ingredient can't be placed right now, or null when it can.
export function blockReason(state: KitchenState, id: string): string | null {
  if (!state.plan.usedIds.has(id)) return "saved for the serve table";
  const step = state.plan.steps[state.current];
  if (!step) return "all the steps are done";
  if (!step.ingredientIds.includes(id)) return "not needed for this step";
  if (hasReachedStation(state, step, id)) return stationOf(step.tool) === "board" ? "already chopped" : "already in the pot";
  if (stationOf(step.tool) === "board") return state.chopping ? "the board is busy" : null;
  if (state.simmer) return "the pot is still busy";
  if (state.plan.prepIds.has(id) && state.ingredients[id] !== "prepped") return "chop it first";
  return null;
}

// The step card's instruction line for the current state.
export function instructionFor(state: KitchenState, byId: ReadonlyMap<string, KitchenIngredient>, basket: readonly KitchenIngredient[]): string {
  const joinNames = (ids: readonly string[]) => listNames(ids.map((id) => byId.get(id)?.name ?? id));
  const step = state.plan.steps[state.current];
  if (!step) {
    if (state.simmer) return "Nearly there. Let the pot finish.";
    const saved = basket.filter((i) => !state.plan.usedIds.has(i.id)).map((i) => i.id);
    return saved.length > 0 ? `Everything is cooked! The ${joinNames(saved)} wait for the serve table.` : "Everything is cooked! Time to serve.";
  }
  const remaining = step.ingredientIds.filter((id) => !hasReachedStation(state, step, id) && state.chopping?.id !== id);

  if (stationOf(step.tool) === "board") {
    if (state.chopping) return remaining.length > 0 ? `Chopping… next, drag the ${joinNames(remaining)} onto the board.` : "Chopping…";
    return `Drag the ${joinNames(remaining)} onto the cutting board.`;
  }
  if (state.simmer) return "The pot is still busy. Wait for it to finish.";
  return `Drag the ${joinNames(remaining)} into the pot.`;
}
