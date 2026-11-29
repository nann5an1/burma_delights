import "server-only";

export const MEDAL_TIERS = { 1: "gold", 2: "silver", 3: "bronze" } as const;
export type MedalTier = (typeof MEDAL_TIERS)[keyof typeof MEDAL_TIERS];

export function tierName(rank: number): MedalTier {
  const name = MEDAL_TIERS[rank as keyof typeof MEDAL_TIERS];
  if (!name) throw new Error(`Invalid medal tier rank: ${rank}`);
  return name;
}
