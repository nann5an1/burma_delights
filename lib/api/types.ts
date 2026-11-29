export type DishStatus = "open" | "locked" | "festival-closed";
export type MedalTierName = "gold" | "silver" | "bronze";

export type ProgressDish = {
  id: string;
  name: string;
  status: DishStatus;
  medal: MedalTierName | null;
  festivalName: string | null;
  lockedBy?: string | null;
};

export type ProgressResponse = {
  serverNow: string;
  totals: { medals: number; open: number; dishes: number };
  dishes: ProgressDish[];
};

export type BasketState = {
  basketCount: number;
  needed: number;
  complete: boolean;
  wrongPicks: number;
};

export type MarketItem = {
  id: string;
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
  id: string;
  name: string;
  stall: MarketStall;
  swatch: string | null;
};

export type DishRecipeResponse = {
  dish: {
    id: string;
    name: string;
    description: string | null;
    grandmaLine: string | null;
    festivalName: string | null;
  };
  stepCount: number;
  ingredients: RecipeIngredient[];
  hasLookalikes: boolean;
};

export type ActiveSessionStatus = "shopping" | "cooking" | "serving";

export type SessionStatusResponse = { sessionId: string; status: ActiveSessionStatus };

export type CookingSessionStatus = ActiveSessionStatus | "served" | "abandoned";

export type CookingSessionResponse = { sessionId: string; status: CookingSessionStatus; dish: { id: string; name: string } };

export type StartSessionResponse = {
  sessionId: string;
  dishId: string;
  status: ActiveSessionStatus;
  resumed: boolean;
};

export type BasketResponse = BasketState & {
  ingredientId: string;
  accepted: boolean;
  inBasket: boolean;
  hint: string | null;
};

export type KitchenTool = "board" | "mortar" | "pot" | "pan" | "bowl";

export type StepAction = "chop" | "pound" | "toast" | "fry" | "boil" | "simmer" | "stir" | "add" | "mix";

export type KitchenStep = {
  id: string;
  position: number;
  title: string;
  action: StepAction;
  tool: KitchenTool;
  durationSeconds: number | null;
  tip: string | null;
  ingredientIds: string[];
};

export type KitchenIngredient = {
  id: string;
  name: string;
  swatch: string | null;
  /** Teaspoons per serving for spoon-measured powders, pastes and sauces; null otherwise. */
  qty: number | null;
};

export type KitchenResponse = {
  sessionId: string;
  status: "cooking";
  dish: { id: string; name: string };
  basket: KitchenIngredient[];
  steps: KitchenStep[];
};

export type ServeGarnish = { id: string; name: string };

export type ServeResponse = {
  sessionId: string;
  dish: { id: string; name: string };
  garnishes: ServeGarnish[];
};

export type MarketResponse = {
  sessionId: string;
  status: "shopping";
  dish: { id: string; name: string };
  items: MarketItem[];
  shoppingList: string[];
  basket: BasketState;
}
