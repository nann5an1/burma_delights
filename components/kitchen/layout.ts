import type { KitchenStep } from "@/lib/api/types";
import { stationOf } from "@/lib/game/kitchen/rules";
import type { Station } from "@/lib/game/kitchen/types";

export type Rect = { left: number; top: number; width: number; height: number };
export type BowlSpot = "side" | "centre";
export type KitchenLayout = { board: Rect; boardCompact: boolean; bowl: Rect | null; bowlSpot: BowlSpot; stove: boolean };

const TALL_BOARD: Rect = { left: 66, top: 276, width: 368, height: 356 };
const SHORT_BOARD: Rect = { left: 66, top: 276, width: 368, height: 216 };
const SIDE_BOWL: Rect = { left: 66, top: 530, width: 368, height: 126 };
const CENTRE_BOWL: Rect = { left: 456, top: 290, width: 368, height: 330 };

export const STOVE_CX = 640;
export const STOVE_CY = 458;
export const RING_RADIUS = 214;
export const RING_LENGTH = 2 * Math.PI * RING_RADIUS;
export const BASKET_PAGE_SIZE = 9;
export const BASKET_COLUMNS = [920, 1036, 1152];
export const BASKET_ROWS = [336, 454, 572];

const STOVE_DROP_RADIUS = 170;

// Arranges the counter for a dish: the bowl sits under the board when the stove is used, or takes the stove's place when it isn't.
export function layoutFor(steps: readonly KitchenStep[]): KitchenLayout {
  const stove = steps.some((s) => stationOf(s.tool) === "stove");
  const hasBowl = steps.some((s) => stationOf(s.tool) === "bowl");
  const sideBowl = hasBowl && stove;
  return {
    board: sideBowl ? SHORT_BOARD : TALL_BOARD,
    boardCompact: sideBowl,
    bowl: hasBowl ? (stove ? SIDE_BOWL : CENTRE_BOWL) : null,
    bowlSpot: stove ? "side" : "centre",
    stove,
  };
}

// Which station (if any) a stage point is over in this layout.
export function zoneAt(layout: KitchenLayout, p: { x: number; y: number }): Station | null {
  if (isPointInRect(p, layout.board)) return "board";
  if (layout.bowl && isPointInRect(p, layout.bowl)) return "bowl";
  if (layout.stove && Math.hypot(p.x - STOVE_CX, p.y - STOVE_CY) <= STOVE_DROP_RADIUS) return "stove";
  return null;
}

function isPointInRect(p: { x: number; y: number }, r: Rect) {
  return p.x >= r.left && p.x <= r.left + r.width && p.y >= r.top && p.y <= r.top + r.height;
}
