import "server-only";

/** TIER_RANK in the database: 1 is best. Matches the CHECK (TIER_RANK BETWEEN 1 AND 3). */
export const MEDAL_TIERS = { 1: "gold", 2: "silver", 3: "bronze" } as const;
export type MedalTier = (typeof MEDAL_TIERS)[keyof typeof MEDAL_TIERS];

export function tierName(rank: number): MedalTier {
  const name = MEDAL_TIERS[rank as keyof typeof MEDAL_TIERS];
  if (!name) throw new Error(`Invalid medal tier rank: ${rank}`);
  return name;
}
