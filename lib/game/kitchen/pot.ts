import type { KitchenStep } from "@/lib/api/types";
import { canStir, checkPot } from "./rules";
import type { KitchenState, PotCheck } from "./types";

const CLEAN: PotCheck = { missing: [], extra: [] };

// 1 tsp = 1 drag-and-drop into the bowl or pot; half spoons round up, and every ingredient takes at least one.
export function dropsForQty(qty: number) {
  return Math.max(1, Math.ceil(qty));
}

export function dropsLeftAfterThis(state: KitchenState, id: string) {
  return (state.plan.dropsNeeded[id] ?? 1) - (state.drops[id] ?? 0) - 1;
}

// Notes ingredients going into the pot this step, and where each came from so Stop can hand it back.
export function notePotAdds(state: KitchenState, ids: readonly string[]): Pick<KitchenState, "potAdds" | "potOrigins"> {
  const fresh = ids.filter((id) => !state.potAdds.includes(id));
  return {
    potAdds: [...state.potAdds, ...fresh],
    potOrigins: { ...Object.fromEntries(fresh.map((id) => [id, state.ingredients[id]])), ...state.potOrigins },
  };
}

// One spoonful of a multi-drop ingredient; it only counts as in the bowl or pot once the last spoonful lands.
export function addSpoonful(state: KitchenState, id: string, intoPot: boolean, startedAt: number, at: number): KitchenState {
  const drops = { ...state.drops, [id]: (state.drops[id] ?? 0) + 1 };
  return { ...state, ...(intoPot ? notePotAdds(state, [id]) : {}), drops, currentStartedAt: startedAt, now: at };
}

// Stir closes the current stove step: the pot is checked against the step, then it cooks for the step's time (or finishes now).
export function stirPot(state: KitchenState, at: number): KitchenState {
  if (!canStir(state)) return state;
  const step: KitchenStep = state.plan.steps[state.current];
  const check = checkPot(state, step);
  const stepStartedAt = state.currentStartedAt ?? at;
  const next: KitchenState = { ...state, potAdds: [], potOrigins: {}, now: at };
  if (!step.durationSeconds) return completeCurrent(next, at, check);
  return {
    ...next,
    simmer: { stepId: step.id, stepStartedAt, startedAt: at, durationMs: step.durationSeconds * 1000, check, before: state },
    current: next.current + 1,
    currentStartedAt: at,
  };
}

// Stop rewinds to just before Stir: the step reopens and everything added for it goes back to the basket (or bowl) it came from.
export function stopPot(state: KitchenState, at: number): KitchenState {
  if (!state.simmer) return state;
  const before = state.simmer.before;
  const ingredients = { ...before.ingredients };
  const drops = { ...before.drops };
  for (const id of before.potAdds) {
    ingredients[id] = before.potOrigins[id] ?? "raw";
    delete drops[id];
  }
  return { ...before, ingredients, drops, potAdds: [], potOrigins: {}, stops: state.stops + 1, now: at };
}

export function completeCurrent(state: KitchenState, at: number, check: PotCheck = CLEAN): KitchenState {
  const step = state.plan.steps[state.current];
  return {
    ...state,
    records: { ...state.records, [step.id]: { startedAt: state.currentStartedAt ?? at, completedAt: at, ...recordOf(check) } },
    current: state.current + 1,
    currentStartedAt: at,
  };
}

// One mistake per missing ingredient and per extra one; this is what the medal score deducts from.
export function recordOf(check: PotCheck) {
  return { ...check, mistakes: check.missing.length + check.extra.length };
}
