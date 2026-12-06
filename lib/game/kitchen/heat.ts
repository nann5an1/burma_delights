import { recordOf, rewindToBeforeStir } from "./pot";
import type { KitchenState, Simmer, StepRecord } from "./types";

// After a step's cooking time is up the player has this long to take it off the heat before it burns.
export const BURN_GRACE_MS = 5000;

export type HeatPhase = "cooking" | "warning";
export type Heat = { phase: HeatPhase; elapsedMs: number; durationMs: number };

// The pot's clock counts up from Stir: cooking until the step's time, then the warning window until it burns.
export function heatOf(simmer: Simmer, now: number): Heat {
  const elapsedMs = Math.max(0, now - simmer.startedAt);
  return { phase: elapsedMs < simmer.durationMs ? "cooking" : "warning", elapsedMs, durationMs: simmer.durationMs };
}

function burnsAt(simmer: Simmer) {
  return simmer.startedAt + simmer.durationMs + BURN_GRACE_MS;
}

// Take off the heat: only once the time is up; inside the warning window the step is done on time.
export function takeOffHeat(state: KitchenState, at: number): KitchenState {
  const { simmer } = state;
  if (!simmer || heatOf(simmer, at).phase !== "warning") return state;
  if (at >= burnsAt(simmer)) return burnIfOverdue(state, at);
  const record: StepRecord = { startedAt: simmer.stepStartedAt, completedAt: at, ...recordOf(simmer.check), timing: "onTime" };
  return { ...state, simmer: null, records: { ...state.records, [simmer.stepId]: record } };
}

// Clock tick: a pot left past its warning window burns. The step restarts (its ingredients go back, as with Stop) and the burn is counted for the medal.
export function burnIfOverdue(state: KitchenState, at: number): KitchenState {
  const { simmer } = state;
  if (!simmer || at < burnsAt(simmer)) return state;
  const burntAt = burnsAt(simmer);
  return {
    ...rewindToBeforeStir(state),
    burns: { ...state.burns, [simmer.stepId]: (state.burns[simmer.stepId] ?? 0) + 1 },
    scorched: { stepId: simmer.stepId, at: burntAt },
    now: at,
  };
}
