import type { KitchenIngredient, KitchenStep, KitchenTool } from "@/lib/api/types";
import { listNames } from "@/lib/format";
import { BOWL_ID, type KitchenState, type Station } from "./types";

// Which station a step's tool is used at.
export function stationOf(tool: KitchenTool): Station {
  if (tool === "pot" || tool === "pan") return "stove";
  return tool === "bowl" ? "bowl" : "board";
}

export function hasReachedStation(state: KitchenState, step: KitchenStep, id: string) {
  const where = state.ingredients[id];
  const station = stationOf(step.tool);
  if (station === "board") return where !== "raw";
  if (station === "bowl") return where === "inBowl" || where === "inPot";
  return where === "inPot";
}

export function stepFinished(state: KitchenState, step: KitchenStep) {
  return step.ingredientIds.every((id) => hasReachedStation(state, step, id));
}

// Ingredients of a stove step that are waiting in the mixing bowl.
export function bowlItemsFor(state: KitchenState, step: KitchenStep | undefined) {
  if (!step || stationOf(step.tool) !== "stove") return [];
  return step.ingredientIds.filter((id) => state.ingredients[id] === "inBowl");
}

const ALREADY: Record<Station, string> = { board: "already chopped", bowl: "already in the bowl", stove: "already in the pot" };

// Why an ingredient (or the bowl) can't be placed right now, or null when it can.
export function blockReason(state: KitchenState, id: string): string | null {
  const step = state.plan.steps[state.current];
  if (id === BOWL_ID) {
    if (bowlItemsFor(state, step).length === 0) return "not needed in the pot yet";
    return state.simmer ? "the pot is still busy" : null;
  }
  if (!state.plan.usedIds.has(id)) return "saved for the serve table";
  if (!step) return "all the steps are done";
  if (!step.ingredientIds.includes(id)) return "not needed for this step";

  const station = stationOf(step.tool);
  const where = state.ingredients[id];
  if (hasReachedStation(state, step, id)) return ALREADY[station];
  if (station === "board") return state.chopping ? "the board is busy" : null;
  if (station === "bowl" && where === "inPot") return "it's already cooking in the pot";
  if (station === "stove" && state.simmer) return "the pot is still busy";
  if (station === "stove" && where === "inBowl") return "it's in the mixing bowl";
  if (state.plan.prepIds.has(id) && where === "raw") return "chop it first";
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
  const station = stationOf(step.tool);

  if (station === "board") {
    if (state.chopping) return remaining.length > 0 ? `Chopping… next, drag the ${joinNames(remaining)} onto the board.` : "Chopping…";
    return `Drag the ${joinNames(remaining)} onto the cutting board.`;
  }
  if (station === "bowl") {
    if (state.mixing) return "Mixing…";
    return `Drag the ${joinNames(remaining)} into the mixing bowl.`;
  }
  if (state.simmer) return "The pot is still busy. Wait for it to finish.";
  const fromBowl = bowlItemsFor(state, step);
  const loose = remaining.filter((id) => !fromBowl.includes(id));
  if (fromBowl.length === 0) return `Drag the ${joinNames(loose)} into the pot.`;
  return loose.length > 0 ? `Tip the mixing bowl into the pot, and drag the ${joinNames(loose)} in too.` : "Drag the mixing bowl into the pot.";
}
