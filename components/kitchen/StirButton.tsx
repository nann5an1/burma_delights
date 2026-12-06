import type { KitchenIngredient } from "@/lib/api/types";
import { listNames } from "@/lib/format";
import { heatOf } from "@/lib/game/kitchen/heat";
import { canStir, checkPot, stationOf } from "@/lib/game/kitchen/rules";
import type { KitchenState, PotCheck } from "@/lib/game/kitchen/types";

export type PotButtonAction = "stir" | "stop" | "takeOff";

const TAKE_OFF_REMARK = "Just in time! That's cooked perfectly.";
const STOP_REMARK = "Alright, I took everything back out of the pot. Try that step again, dear.";
const BUTTON_SPOT = { position: "absolute", left: 640, top: 588, transform: "translateX(-50%) rotate(-2deg)", zIndex: 5 } as const;

// The button under the pot: Stir starts cooking; while it cooks, Stop takes it all back out; once time's up, Take off the heat before it burns.
export function StirButton({ state, byId, onPress }: {
  state: KitchenState; byId: ReadonlyMap<string, KitchenIngredient>; onPress: (type: PotButtonAction, at: number, remark: string | null) => void;
}) {
  if (state.simmer && heatOf(state.simmer, state.now ?? 0).phase === "warning") {
    return (
      <button type="button" className="tag kitchen-btn kitchen-hurry" style={BUTTON_SPOT} title="Time's up! Take it off before it burns" onClick={() => onPress("takeOff", Date.now(), TAKE_OFF_REMARK)}>
        Take off the heat
      </button>
    );
  }
  if (state.simmer) {
    return (
      <button type="button" className="tag kitchen-btn" style={BUTTON_SPOT} title="Made a mistake? Stop and take everything back out" onClick={() => onPress("stop", Date.now(), STOP_REMARK)}>
        Stop
      </button>
    );
  }

  const step = state.plan.steps[state.current];
  if (!step || stationOf(step.tool) !== "stove") return null;
  const enabled = canStir(state);

  return (
    <button
      type="button"
      className={`tag kitchen-btn${enabled ? "" : " off"}`}
      style={BUTTON_SPOT}
      disabled={!enabled}
      title={enabled ? "Start cooking what's in the pot" : "Add ingredients to the pot first"}
      onClick={() => onPress("stir", Date.now(), describePotCheck(checkPot(state, step), byId))}
    >
      Stir
    </button>
  );
}

// Auntie's comment on a stirred pot, or null when it matched the step exactly.
function describePotCheck({ missing, extra }: PotCheck, byId: ReadonlyMap<string, KitchenIngredient>): string | null {
  const joinNames = (ids: readonly string[]) => listNames(ids.map((id) => byId.get(id)?.name ?? id));
  const lines = [
    missing.length > 0 && `Oh dear, you forgot the ${joinNames(missing)}.`,
    extra.length > 0 && `The ${joinNames(extra)} didn't belong in this step.`,
  ].filter(Boolean);
  return lines.length > 0 ? lines.join(" ") : null;
}
