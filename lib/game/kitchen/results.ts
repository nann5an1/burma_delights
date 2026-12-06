import type { KitchenStepResult } from "@/lib/api/types";
import type { KitchenState } from "./types";

// The finished steps as finish-cooking expects them: a timed step is on time only if it came off the heat in its window and never burnt.
export function stepResultsFor(state: KitchenState): KitchenStepResult[] {
  return state.plan.steps.flatMap((step) => {
    const record = state.records[step.id];
    if (!record) return [];
    const startedAt = Math.round(record.startedAt);
    return [{
      stepId: step.id,
      startedAt,
      completedAt: Math.max(startedAt, Math.round(record.completedAt)),
      onTime: record.timing === "untimed" || (record.timing === "onTime" && !state.burns[step.id]),
      mistakes: record.mistakes,
    }];
  });
}
