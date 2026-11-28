import type { KitchenResponse } from "@/lib/api/types";
import { blockReason, stationOf, stepFinished } from "./rules";
import type { KitchenAction, KitchenState } from "./types";

export const CHOP_MS = 2000;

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
    simmer: null,
    records: {},
    now: null,
  };
}

// Applies one placed ingredient or clock tick to the kitchen state.
export function kitchenReducer(state: KitchenState, action: KitchenAction): KitchenState {
  if (action.type === "tick") return advanceClock(state, action.at);

  const step = state.plan.steps[state.current];
  if (!step || blockReason(state, action.id) !== null) return state;
  const startedAt = state.currentStartedAt ?? action.at;

  if (stationOf(step.tool) === "board") {
    return { ...state, chopping: { id: action.id, startedAt: action.at }, currentStartedAt: startedAt, now: action.at };
  }

  const next = { ...state, ingredients: { ...state.ingredients, [action.id]: "inPot" as const }, currentStartedAt: startedAt, now: action.at };
  if (!stepFinished(next, step)) return next;
  if (!step.durationSeconds) return completeCurrent(next, action.at);
  return {
    ...next,
    simmer: { stepId: step.id, stepStartedAt: startedAt, startedAt: action.at, durationMs: step.durationSeconds * 1000 },
    current: state.current + 1,
    currentStartedAt: action.at,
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
