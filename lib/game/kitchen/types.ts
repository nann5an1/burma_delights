import type { KitchenStep } from "@/lib/api/types";

export type Station = "board" | "bowl" | "stove";
export type IngredientState = "raw" | "prepped" | "inBowl" | "inPot";
/** How a stove step was cooked when the player pressed Stir: what the step wanted but the pot lacked, and what went in that it didn't want. */
export type PotCheck = { missing: readonly string[]; extra: readonly string[] };
/** onTime: taken off the heat inside the warning window; untimed: a step with no cooking time. A burnt step restarts, so it has no record until it is redone. */
export type StepTiming = "onTime" | "untimed";
export type StepRecord = PotCheck & { startedAt: number; completedAt: number; mistakes: number; timing: StepTiming };
export type Chopping = { id: string; startedAt: number };
export type Mixing = { startedAt: number };
/** before: the kitchen just before Stir was pressed, so Stop can rewind to it. */
export type Simmer = { stepId: string; stepStartedAt: number; startedAt: number; durationMs: number; check: PotCheck; before: KitchenState };
/** dropsNeeded: drag-and-drops an ingredient takes to land in the bowl or pot (1 tsp = 1 drop, rounded up); absent means 1. */
export type Plan = { steps: readonly KitchenStep[]; prepIds: ReadonlySet<string>; usedIds: ReadonlySet<string>; dropsNeeded: Readonly<Record<string, number>> };

export type KitchenState = {
  plan: Plan;
  ingredients: Readonly<Record<string, IngredientState>>;
  /** Spoonfuls dropped so far for ingredients that take several drops and aren't fully in yet. */
  drops: Readonly<Record<string, number>>;
  current: number;
  currentStartedAt: number | null;
  chopping: Chopping | null;
  mixing: Mixing | null;
  simmer: Simmer | null;
  /** Ingredients dropped into the pot since the last Stir, in drop order. */
  potAdds: readonly string[];
  /** Where each of potAdds was before it went into the pot (basket, board or bowl). */
  potOrigins: Readonly<Record<string, IngredientState>>;
  /** How many times the player pressed Stop; kept for the medal score. */
  stops: number;
  /** How many times each stove step burnt and had to restart; a step that burnt loses its timer share of the medal. */
  burns: Readonly<Record<string, number>>;
  /** The step that last burnt, until the next Stir: the pot stays scorched and Auntie says so. */
  scorched: { stepId: string; at: number } | null;
  records: Readonly<Record<string, StepRecord>>;
  now: number | null;
};

// The mixing bowl itself, dragged into the pot to tip its contents in.
export const BOWL_ID = "__bowl__";

// The block reason for an ingredient that still needs the cutting board; it stays draggable so Auntie can say so.
export const CHOP_FIRST = "chop it first";

export type KitchenAction = { type: "place"; id: string; at: number } | { type: "stir"; at: number } | { type: "stop"; at: number } | { type: "takeOff"; at: number } | { type: "tick"; at: number };
