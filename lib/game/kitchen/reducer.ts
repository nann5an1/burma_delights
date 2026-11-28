import type { KitchenResponse, KitchenStep } from "@/lib/api/types";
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
    },
    ingredients: Object.fromEntries(kitchen.basket.map((i) => [i.id, "raw" as const])),
    current: 0,
    currentStartedAt: null,
    chopping: null,
    mixing: null,
    simmer: null,
    records: {},
    now: null,
  };
}

// Applies one placed ingredient (or the tipped-in bowl) or a clock tick to the kitchen state.
export function kitchenReducer(state: KitchenState, action: KitchenAction): KitchenState {
  if (action.type === "tick") return advanceClock(state, action.at);

  const step = state.plan.steps[state.current];
  if (!step || blockReason(state, action.id) !== null) return state;
  const startedAt = state.currentStartedAt ?? action.at;
  const moveTo = (ids: readonly string[], where: IngredientState): KitchenState => ({
    ...state,
    ingredients: { ...state.ingredients, ...Object.fromEntries(ids.map((id) => [id, where])) },
    currentStartedAt: startedAt,
    now: action.at,
  });

  if (action.id === BOWL_ID) return afterPotDrop(moveTo(bowlItemsFor(state, step), "inPot"), step, startedAt, action.at);

  const station = stationOf(step.tool);
  if (station === "board") {
    return { ...state, chopping: { id: action.id, startedAt: action.at }, currentStartedAt: startedAt, now: action.at };
  }
  if (station === "bowl") {
    const next = moveTo([action.id], "inBowl");
    return stepFinished(next, step) ? { ...next, mixing: { startedAt: action.at } } : next;
  }
  return afterPotDrop(moveTo([action.id], "inPot"), step, startedAt, action.at);
}

function afterPotDrop(next: KitchenState, step: KitchenStep, startedAt: number, at: number): KitchenState {
  if (!stepFinished(next, step)) return next;
  if (!step.durationSeconds) return completeCurrent(next, at);
  return {
    ...next,
    simmer: { stepId: step.id, stepStartedAt: startedAt, startedAt: at, durationMs: step.durationSeconds * 1000 },
    current: next.current + 1,
    currentStartedAt: at,
  };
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
    next = { ...next, simmer: null, records: { ...next.records, [simmer.stepId]: { startedAt: simmer.stepStartedAt, completedAt: end, mistakes: 0 } } };
  }

  return next;
}

function completeCurrent(state: KitchenState, at: number): KitchenState {
  const step = state.plan.steps[state.current];
  return {
    ...state,
    records: { ...state.records, [step.id]: { startedAt: state.currentStartedAt ?? at, completedAt: at, mistakes: 0 } },
    current: state.current + 1,
    currentStartedAt: at,
  };
}
