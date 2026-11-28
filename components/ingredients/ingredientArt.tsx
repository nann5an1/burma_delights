import type { ReactNode } from "react";
import { FISH_AND_MEAT_ART, OUTLINE } from "./art/fishAndMeatArt";
import { NOODLE_AND_GRAIN_ART } from "./art/noodleAndGrainArt";
import { PANTRY_ART } from "./art/pantryArt";
import { PRODUCE_ART } from "./art/produceArt";
import { SPICE_ART } from "./art/spiceArt";

export const INGREDIENT_ART = new Map<string, ReactNode>([
  ...FISH_AND_MEAT_ART, ...PRODUCE_ART, ...NOODLE_AND_GRAIN_ART, ...SPICE_ART, ...PANTRY_ART,
]);

// Papercraft picture of one ingredient, falling back to its colour dot when it has no drawing yet.
export function IngredientArt({ slug, swatch, size = 48 }: { slug: string; swatch: string | null; size?: number }) {
  const art = INGREDIENT_ART.get(slug);
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64" style={{ display: "block", overflow: "visible" }}>
      <g stroke={OUTLINE} strokeWidth="2.5" strokeLinejoin="round">
        {art ?? <circle cx="32" cy="32" r="22" fill={swatch ?? "#EAD9BC"} />}
      </g>
    </svg>
  );
}
