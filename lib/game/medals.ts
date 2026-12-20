import "server-only";
import type { MedalBreakdown } from "@/lib/api/types";

export const MEDAL_TIERS = { 1: "gold", 2: "silver", 3: "bronze" } as const;
export type MedalTier = (typeof MEDAL_TIERS)[keyof typeof MEDAL_TIERS];

export function tierName(rank: number): MedalTier {
  const name = MEDAL_TIERS[rank as keyof typeof MEDAL_TIERS];
  if (!name) throw new Error(`Invalid medal tier rank: ${rank}`);
  return name;
}

/** The user's split of the 100 points (decided 2026-12-06). */
export const MEDAL_WEIGHTS = { timer: 60, cooking: 20, market: 15, toppings: 5 } as const;
const MARKET_POINTS_PER_WRONG_PICK = 5;
const TIER_CUTOFFS: readonly (readonly [rank: number, minScore: number])[] = [[1, 90], [2, 75], [3, 50]];

export type DishScoreInput = {
  /** Steps with a cooking time, and how many of them came off the heat in time without ever burning. */
  timedSteps: number;
  timedOnTime: number;
  /** Ingredient drops the stove steps ask for, and the misses (missing, short on spoonfuls, or extra) at Stir. */
  cookingSlots: number;
  cookingMistakes: number;
  wrongPicks: number;
  toppingsChosen: number;
  toppingsOffered: number;
};

// Scores a served dish out of 100 and picks its medal rank (null below bronze).
export function scoreDish(input: DishScoreInput): { score: number; tierRank: number | null; breakdown: MedalBreakdown } {
  const clampShare = (got: number, of: number) => (of <= 0 ? 1 : Math.min(1, Math.max(0, got / of)));
  const breakdown: MedalBreakdown = {
    timer: Math.round(MEDAL_WEIGHTS.timer * clampShare(input.timedOnTime, input.timedSteps)),
    cooking: Math.round(MEDAL_WEIGHTS.cooking * clampShare(input.cookingSlots - input.cookingMistakes, input.cookingSlots)),
    market: Math.max(0, MEDAL_WEIGHTS.market - MARKET_POINTS_PER_WRONG_PICK * input.wrongPicks),
    toppings: Math.round(MEDAL_WEIGHTS.toppings * clampShare(input.toppingsChosen, input.toppingsOffered)),
  };
  const score = breakdown.timer + breakdown.cooking + breakdown.market + breakdown.toppings;
  return { score, tierRank: tierRankFor(score), breakdown };
}

// The medal rank a score earns: 1 gold, 2 silver, 3 bronze, or null for no medal.
export function tierRankFor(score: number): number | null {
  return TIER_CUTOFFS.find(([, min]) => score >= min)?.[0] ?? null;
}
