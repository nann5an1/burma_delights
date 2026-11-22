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

export type BasketState = {
  basketCount: number;   // required items in the basket
  needed: number;        // required items in total
  complete: boolean;     // basketCount === needed -> show "Go to the kitchen"
  wrongPicks: number;
};

export type MarketItem = {
  id: string;            // ingredient slug
  name: string;
  stall: MarketStall;
  swatch: string | null;
  inBasket: boolean;
};

export type TotalStalls = {
  mixedIngredients: string[];
}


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

/** A cooking session that isn't finished yet (served and abandoned sessions are never "active"). */
export type ActiveSessionStatus = "shopping" | "cooking" | "serving";

/**
 * POST /api/cooking-sessions { dishId }
 * 201 when a new session was created; 200 when the player's existing session for the same dish was returned.
 */
export type StartSessionResponse = {
  /** COOKING_SESSIONS_ID (a UUID). The same value goes into /api/cooking-sessions/{id}/… and /market?session=… */
  sessionId: string;
  /** The dish slug, e.g. "mohinga". */
  dishId: string;
  /** Which screen to open: shopping → /market, cooking → kitchen, serving → serve. */
  status: ActiveSessionStatus;
  /** True when this is an existing session being continued, so the UI can say "Welcome back". */
  resumed: boolean;
};

export type BasketResponse = BasketState & {
  ingredientId: string;
  accepted: boolean;     // false = look-alike, not added (DELETE is always true)
  inBasket: boolean;     // where this item is now; the page just copies it
  hint: string | null;   // the vendor's line, only on a wrong pick
};

export type MarketResponse = {
  sessionId: string;
  status: "shopping";
  dish: { id: string; name: string };
  items: MarketItem[];   // required + look-alikes mixed; the page groups them by `stall`
  /** Slugs of the REQUIRED items, in recipe-page order. The market board shows the shopping list
   *  (the recipe page already showed it), so this reveals nothing new. Names come from `items`. */
  shoppingList: string[];
  basket: BasketState;
}

