import type { KitchenStep } from "@/lib/api/types";

export type Station = "board" | "stove";
export type IngredientState = "raw" | "prepped" | "inPot";
export type StepRecord = { startedAt: number; completedAt: number; mistakes: number };
export type Chopping = { id: string; startedAt: number };
export type Simmer = { stepId: string; stepStartedAt: number; startedAt: number; durationMs: number };
export type Plan = { steps: readonly KitchenStep[]; prepIds: ReadonlySet<string>; usedIds: ReadonlySet<string> };

export type KitchenState = {
  plan: Plan;
  ingredients: Readonly<Record<string, IngredientState>>;
  current: number;
  currentStartedAt: number | null;
  chopping: Chopping | null;
  simmer: Simmer | null;
  records: Readonly<Record<string, StepRecord>>;
  now: number | null;
};

export type KitchenAction = { type: "place"; id: string; at: number } | { type: "tick"; at: number };
