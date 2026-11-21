// lib/api/types.ts
// Response shapes shared by the BFF routes (which build them) and the screens (which read them).
// Types only: safe to import from both server and browser code.

export type DishStatus = "open" | "locked" | "festival-closed";
export type MedalTierName = "gold" | "silver" | "bronze";

export type ProgressDish = {
  /** The dish slug, e.g. "mohinga". */
  id: string;
  name: string;
  status: DishStatus;
  medal: MedalTierName | null;
  festivalName: string | null;
  /** Slug of the dish whose medal unlocks this one. Only present when status is "locked". */
  lockedBy?: string | null;
};

/** GET /api/me/progress */
export type ProgressResponse = {
  serverNow: string;
  totals: { medals: number; open: number; dishes: number };
  dishes: ProgressDish[];
};
