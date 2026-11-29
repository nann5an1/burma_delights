import { NOODLE_ART } from "./art/noodles";
import { SALAD_ART } from "./art/salads";
import { BOWL, type DishArt } from "./art/shared";
import { SWEET_ART } from "./art/sweets";

const DISH_ART: Record<string, DishArt> = { ...NOODLE_ART, ...SALAD_ART, ...SWEET_ART };

const FALLBACK: DishArt = {
  my: "",
  viewBox: "0 0 200 140",
  picture: (
    <>
      {BOWL}
      <ellipse cx="100" cy="62" rx="70" ry="18" fill="#E8C77A" stroke="#5A3A22" strokeWidth="3" />
    </>
  ),
};

// Looks up a dish's art and Burmese name, falling back to a plain bowl.
export function dishArt(slug: string): DishArt {
  return DISH_ART[slug] ?? FALLBACK;
}

// Draws a dish's picture.
export function DishPicture({ slug, festival = false, width = 190 }: { slug: string; festival?: boolean; width?: number }) {
  const art = dishArt(slug);
  const ratio = festival ? 116 / 190 : 130 / 190;
  return (
    <svg aria-hidden="true" width={width} height={Math.round(width * ratio)} viewBox={art.viewBox}>
      <g filter="url(#rough)">{art.picture}</g>
    </svg>
  );
}
