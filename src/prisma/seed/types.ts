export type Stall = "fish" | "meat" | "produce" | "dry_goods";

export interface IngredientSeed {
  slug: string;
  name: string;
  stall: Stall;
  swatch: string;
}

export interface DishSeed {
  slug: string;
  name: string;
  sortOrder: number;
  description: string;
  grandmaLine?: string;
  unlockAfter?: string;
  festival?: { name: string; from: Date; to: Date };
  required: string[];
  /** Teaspoons per serving, keyed by a required ingredient slug; only spoon-measured powders, pastes and sauces. */
  qty?: Record<string, number>;
  lookalikes?: { slug: string; hint: string }[];
  garnishes?: string[];
}

export type StepAction = "chop" | "pound" | "toast" | "fry" | "boil" | "simmer" | "stir" | "add" | "mix";
export type StepTool = "board" | "mortar" | "pot" | "pan" | "bowl";

export interface StepSeed {
  title: string;
  action: StepAction;
  tool: StepTool;
  durationSeconds?: number;
  tip?: string;
  ingredients: string[];
}
