import type { Station } from "@/lib/game/kitchen/types";

export const BOARD = { left: 66, top: 276, width: 368, height: 356 };
export const STOVE_CX = 640;
export const STOVE_CY = 458;
export const RING_RADIUS = 214;
export const RING_LENGTH = 2 * Math.PI * RING_RADIUS;
export const BASKET_PAGE_SIZE = 9;
export const BASKET_COLUMNS = [920, 1036, 1152];
export const BASKET_ROWS = [336, 454, 572];

const STOVE_DROP_RADIUS = 170;

// Which station (if any) a stage point is over.
export function zoneAt(p: { x: number; y: number }): Station | null {
  if (p.x >= BOARD.left && p.x <= BOARD.left + BOARD.width && p.y >= BOARD.top && p.y <= BOARD.top + BOARD.height) return "board";
  if (Math.hypot(p.x - STOVE_CX, p.y - STOVE_CY) <= STOVE_DROP_RADIUS) return "stove";
  return null;
}
