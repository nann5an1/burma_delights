import type { CardSlot } from "./DishCard";

export const CARDS_PER_PAGE = 4;

export const FIRST_PAGE_SLOTS: CardSlot[] = [
  { left: 676, top: 126, rotate: -1.5 },
  { left: 930, top: 120, rotate: 1.5 },
  { left: 684, top: 440, rotate: 1 },
  { left: 936, top: 446, rotate: -1.5 },
];

export const LATER_PAGE_SLOTS: CardSlot[] = [
  { left: 160, top: 236, rotate: -1.5 },
  { left: 398, top: 244, rotate: 1.5 },
  { left: 680, top: 132, rotate: -1 },
  { left: 922, top: 140, rotate: 1.5 },
];
