import type { KitchenResponse } from "@/lib/api/types";
import { addSpoonful, completeCurrent, dropsForQty, dropsLeftAfterThis, notePotAdds, recordOf, stirPot, stopPot } from "./pot";
import { blockReason, bowlItemsFor, stationOf, stepFinished } from "./rules";
import { BOWL_ID, type IngredientState, type KitchenAction, type KitchenState } from "./types";

export const CHOP_MS = 2000;
export const MIX_MS = 2500;

// Builds the starting kitchen state from the API response.
export function initialKitchen(kitchen: KitchenResponse): KitchenState {
  const steps = [...kitchen.steps].sort((a, b) => a.position - b.position);
  return {
    plan: {
      steps,
      prepIds: new Set(steps.filter((s) => stationOf(s.tool) === "board").flatMap((s) => s.ingredientIds)),
      usedIds: new Set(steps.flatMap((s) => s.ingredientIds)),
      dropsNeeded: Object.fromEntries(kitchen.basket.flatMap((i) => (i.qty === null ? [] : [[i.id, dropsForQty(i.qty)]]))),
    },
    ingredients: Object.fromEntries(kitchen.basket.map((i) => [i.id, "raw" as const])),
    drops: {},
    current: 0,
    currentStartedAt: null,
    chopping: null,
    mixing: null,
    simmer: null,
    potAdds: [],
    potOrigins: {},
    stops: 0,
    records: {},
    now: null,
  };
}

// Applies one placed ingredient (or the tipped-in bowl), a press of Stir or Stop, or a clock tick to the kitchen state.
export function kitchenReducer(state: KitchenState, action: KitchenAction): KitchenState {
  if (action.type === "tick") return advanceClock(state, action.at);
  if (action.type === "stir") return stirPot(state, action.at);
  if (action.type === "stop") return stopPot(state, action.at);

  const step = state.plan.steps[state.current];
  if (!step || blockReason(state, action.id) !== null) return state;
  const startedAt = state.currentStartedAt ?? action.at;
  const moveTo = (ids: readonly string[], where: IngredientState): KitchenState => ({
    ...state,
    ingredients: { ...state.ingredients, ...Object.fromEntries(ids.map((id) => [id, where])) },
    currentStartedAt: startedAt,
    now: action.at,
  });
  const addToPot = (ids: readonly string[]): KitchenState => ({ ...moveTo(ids, "inPot"), ...notePotAdds(state, ids) });

  if (action.id === BOWL_ID) return addToPot(bowlItemsFor(state, step));

  const station = stationOf(step.tool);
  if (station !== "board" && dropsLeftAfterThis(state, action.id) > 0) return addSpoonful(state, action.id, station === "stove", startedAt, action.at);
  if (station === "board") {
    return { ...state, chopping: { id: action.id, startedAt: action.at }, currentStartedAt: startedAt, now: action.at };
  }
  if (station === "bowl") {
    const next = moveTo([action.id], "inBowl");
    return stepFinished(next, step) ? { ...next, mixing: { startedAt: action.at } } : next;
  }
  return addToPot([action.id]);
}

function advanceClock(state: KitchenState, at: number): KitchenState {
  let next: KitchenState = { ...state, now: at };

  const { chopping } = next;
  if (chopping && at >= chopping.startedAt + CHOP_MS) {
    const end = chopping.startedAt + CHOP_MS;
    next = { ...next, chopping: null, ingredients: { ...next.ingredients, [chopping.id]: "prepped" } };
    const step = next.plan.steps[next.current];
    if (step && stationOf(step.tool) === "board" && stepFinished(next, step)) next = completeCurrent(next, end);
  }

  const { mixing } = next;
  if (mixing && at >= mixing.startedAt + MIX_MS) {
    next = completeCurrent({ ...next, mixing: null }, mixing.startedAt + MIX_MS);
  }

  const { simmer } = next;
  if (simmer && at >= simmer.startedAt + simmer.durationMs) {
    const end = simmer.startedAt + simmer.durationMs;
    const record = { startedAt: simmer.stepStartedAt, completedAt: end, ...recordOf(simmer.check) };
    next = { ...next, simmer: null, records: { ...next.records, [simmer.stepId]: record } };
  }

  return next;
}
