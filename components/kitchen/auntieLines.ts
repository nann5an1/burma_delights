import type { KitchenStep } from "@/lib/api/types";
import { formatClock } from "@/lib/format";
import type { Heat } from "@/lib/game/kitchen/heat";

/** What Auntie last said in response to the player (text null = cleared), and when, so newer kitchen events can take over. */
export type AuntieRemark = { text: string | null; at: number };

// Auntie's note: the pot's clock wins (hurry, or it burnt), then her reply to the player's last move, then the step's tip.
export function auntieLineFor({ allDone, heat, scorched, burnt, scorchedStep, remark, tip }: {
  allDone: boolean; heat: Heat | null; scorched: { at: number } | null; burnt: boolean; scorchedStep: KitchenStep | undefined; remark: AuntieRemark | null; tip: string | null | undefined;
}): string {
  if (allDone) return burnt ? "A little smoky, but it will do. Go and serve it while it's hot!" : "Smells just like home. Go and serve it while it's hot!";
  if (heat?.phase === "warning") return "Time's up! Take it off the heat, quick, before it burns!";
  if (scorched && (!remark || remark.at < scorched.at)) {
    return `Oh no, it burnt! Everything's back in your basket. Cook "${scorchedStep?.title ?? "that step"}" again, and watch the timer this time, dear.`;
  }
  return remark?.text ?? tip ?? "Take your time, dear.";
}

// The pot's clock, counting up against the step's time: "0:12 / 0:25".
export function timerTextFor(heat: Heat): string {
  const clock = `${formatClock(heat.elapsedMs)} / ${formatClock(heat.durationMs)}`;
  return heat.phase === "cooking" ? clock : `${clock} · take it off!`;
}

// The label over the stove: what is cooking and its clock, a hurry once time's up, or a scorched pot.
export function stoveLabelFor(heat: Heat | null, simmerStep: KitchenStep | null, scorched: boolean): string {
  if (heat) return `stove · ${heat.phase === "cooking" ? simmerStep?.action ?? "cooking" : "hurry!"} ${timerTextFor(heat).replace(" · take it off!", "")}`;
  return scorched ? "stove · burnt!" : "stove";
}
