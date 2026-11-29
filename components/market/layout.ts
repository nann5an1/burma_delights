import { STALL_PAGE_SIZE } from "@/lib/game/market/stalls";

export const STALL_LEFT = [52, 332, 612];
export const STALL_TOP = 290;
export const ROW_GAP = 4;

const ROW_HEIGHT = 38;

export const LIST_HEIGHT = STALL_PAGE_SIZE * ROW_HEIGHT + (STALL_PAGE_SIZE - 1) * ROW_GAP;
