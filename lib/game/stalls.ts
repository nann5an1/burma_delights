// lib/game/stalls.ts
// The market's stalls, shared by the server (which picks look-alikes per stall) and the /market page
// (which draws them). Plain data with no server code, so both sides can import it.

import type { MarketStall } from "@/lib/api/types";

/**
 * The three stalls drawn in the market scene, left to right, and which ingredient stalls each sells.
 * The design has three stalls; fish and meat share the first one.
 */
export const MARKET_STALLS: readonly { key: string; label: string; sells: readonly MarketStall[] }[] = [
  { key: "fish-meat", label: "Fish and meat stall", sells: ["fish", "meat"] },
  { key: "produce", label: "Produce stall", sells: ["produce"] },
  { key: "dry-goods", label: "Dry goods stall", sells: ["dry_goods"] },
];

/** How many items a stall shows at once. More than this and the stall gets page tags. */
export const STALL_PAGE_SIZE = 5;

/**
 * The most look-alikes (ingredients the dish doesn't use) any one stall shows. A dish's hand-written
 * look-alikes count first (mohinga has one per stall), so auto-picks only fill a stall that has none.
 */
export const MAX_LOOKALIKES_PER_STALL = 1;

/** Which of the three drawn stalls sells an ingredient from this stall. */
export function marketStallOf(stall: MarketStall) {
  return MARKET_STALLS.find((s) => s.sells.includes(stall))!;
}
