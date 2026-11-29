import type { KitchenIngredient, KitchenStep, KitchenTool } from "@/lib/api/types";
import { listNames } from "@/lib/format";
import { BOWL_ID, CHOP_FIRST, type KitchenState, type PotCheck, type Station } from "./types";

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

// Whether an ingredient still has to go on the cutting board before it can go in the bowl or pot.
export function needsChopping(state: KitchenState, id: string) {
  return state.plan.prepIds.has(id) && state.ingredients[id] === "raw";
}

// Auntie's line when an unchopped ingredient is dropped where it can't go yet, or null when chopping isn't the problem.
export function chopFirstRemark(state: KitchenState, id: string, target: Station, name: string): string | null {
  if (id === BOWL_ID || !needsChopping(state, id)) return null;
  if (target !== "board") return `Not so fast, dear! The ${name} needs chopping on the board first.`;
  const step = state.plan.steps[state.current];
  return step && stationOf(step.tool) === "board" ? null : `The ${name} gets chopped in a later step, dear.`;
}

// Spoonfuls still to drag in for a spoon-measured ingredient, or null for other ingredients and once it is all in.
export function dropsLeft(state: KitchenState, id: string): number | null {
  const need = state.plan.dropsNeeded[id];
  const where = state.ingredients[id];
  if (need === undefined || where === "inBowl" || where === "inPot") return null;
  return need - (state.drops[id] ?? 0);
}

// Everything waiting in the mixing bowl, when the current step is at the stove and the bowl can be tipped in.
export function bowlItemsFor(state: KitchenState, step: KitchenStep | undefined) {
  if (!step || stationOf(step.tool) !== "stove") return [];
  return Object.keys(state.ingredients).filter((id) => state.ingredients[id] === "inBowl");
}

// Whether the Stir button can be pressed: a stove step is up, the pot is free and something is in it for this step.
export function canStir(state: KitchenState) {
  const step = state.plan.steps[state.current];
  if (!step || stationOf(step.tool) !== "stove" || state.simmer) return false;
  return state.potAdds.length > 0 || stepFinished(state, step);
}

// Compares the pot with what the step asked for: missing ingredients and extra ones the player added.
export function checkPot(state: KitchenState, step: KitchenStep): PotCheck {
  const missing = step.ingredientIds.filter((id) => state.ingredients[id] !== "inPot");
  const extra = [...new Set(state.potAdds)].filter((id) => !step.ingredientIds.includes(id));
  return { missing, extra };
}

const ALREADY: Record<Station, string> = { board: "already chopped", bowl: "already in the bowl", stove: "already in the pot" };

// Why an ingredient (or the bowl) can't be placed right now, or null when it can.
export function blockReason(state: KitchenState, id: string): string | null {
  const step = state.plan.steps[state.current];
  if (id === BOWL_ID) {
    if (bowlItemsFor(state, step).length === 0) return "not needed in the pot yet";
    return state.simmer ? "the pot is still busy" : null;
  }
  if (step && stationOf(step.tool) === "stove") return potBlockReason(state, id);
  if (!state.plan.usedIds.has(id)) return "saved for the serve table";
  if (!step) return "all the steps are done";
  if (!step.ingredientIds.includes(id)) return "not needed for this step";

  const station = stationOf(step.tool);
  if (hasReachedStation(state, step, id)) return ALREADY[station];
  if (station === "board") return state.chopping ? "the board is busy" : null;
  if (state.ingredients[id] === "inPot") return "it's already cooking in the pot";
  if (state.plan.prepIds.has(id) && state.ingredients[id] === "raw") return CHOP_FIRST;
  return null;
}

// At a stove step the player may add anything (wrong picks cost points at Stir), except what would break a later step.
function potBlockReason(state: KitchenState, id: string): string | null {
  const where = state.ingredients[id];
  if (where === "inPot") return ALREADY.stove;
  if (state.simmer) return "the pot is still busy";
  if (where === "inBowl") return "it's in the mixing bowl";
  if (state.plan.prepIds.has(id) && where === "raw") return CHOP_FIRST;
  const laterBowl = state.plan.steps.slice(state.current).some((s) => stationOf(s.tool) === "bowl" && s.ingredientIds.includes(id));
  return laterBowl ? "save it for the mixing bowl" : null;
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
  if (remaining.length === 0) return "Everything's in. Press Stir!";
  if (fromBowl.length === 0) return `Add the ${joinNames(loose)} to the pot, then press Stir.`;
  return loose.length > 0 ? `Tip the mixing bowl into the pot, add the ${joinNames(loose)}, then press Stir.` : "Tip the mixing bowl into the pot, then press Stir.";
}
