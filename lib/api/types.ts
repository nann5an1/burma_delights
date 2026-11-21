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

export type MarketStall = "fish" | "meat" | "produce" | "dry_goods";

export type RecipeIngredient = {
  /** The ingredient slug, e.g. "lemongrass". */
  id: string;
  name: string;
  stall: MarketStall;
  /** Hex colour for the list dot, e.g. "#A3B86C". */
  swatch: string | null;
};

/** GET /api/dish-recipe?dish=<slug> */
export type DishRecipeResponse = {
  dish: {
    id: string;
    name: string;
    description: string | null;
    grandmaLine: string | null;
    festivalName: string | null;
  };
  /** Kitchen steps, shown as "7 steps". */
  stepCount: number;
  /** Required ingredients only (DISH_INGREDIENTS.IS_REQUIRED), sorted by market stall. */
  ingredients: RecipeIngredient[];
  /** True when the market will also show look-alikes for this dish. Which ones stays a surprise. */
  hasLookalikes: boolean;
};
