import type { MarketStall } from "@/lib/api/types";

export const MARKET_STALLS: readonly { key: string; label: string; sells: readonly MarketStall[] }[] = [
  { key: "fish-meat", label: "Fish and meat stall", sells: ["fish", "meat"] },
  { key: "produce", label: "Produce stall", sells: ["produce"] },
  { key: "dry-goods", label: "Dry goods stall", sells: ["dry_goods"] },
];

export const STALL_PAGE_SIZE = 5;

export const MAX_LOOKALIKES_PER_STALL = 1;

export function marketStallOf(stall: MarketStall) {
  return MARKET_STALLS.find((s) => s.sells.includes(stall))!;
}
