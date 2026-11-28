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
  lookalikes?: { slug: string; hint: string }[];
  garnishes?: string[];
}
