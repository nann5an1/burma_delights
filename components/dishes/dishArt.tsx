import type { ReactNode } from "react";

/**
 * The art for each dish, keyed by the dish slug the API returns (DISHES.SLUG).
 * The database holds game data (name, unlock order, festival dates); the look of a dish lives here.
 * Bowls are ported from the "Choose a dish" boards (DishList / DishList2).
 * A sone thoke had no card art in the design, so its plate is drawn in the same style.
 *
 * To swap in a painted PNG later: put it in /public/dishes/<slug>.png and render
 * <img src={`/dishes/${slug}.png`} alt="" /> where <DishPicture> is used.
 */
type DishArt = {
  /** Burmese name, shown under the English name. */
  my: string;
  /** viewBox of the picture: bowls are 200x140, festival leaves 200x124. */
  viewBox: string;
  picture: ReactNode;
};

const BOWL = (
  <path d="M30 62 q0 62 70 62 q70 0 70 -62 Z" fill="#FFF8EC" stroke="#5A3A22" strokeWidth="3" />
);

export const DISH_ART: Record<string, DishArt> = {
  mohinga: {
    my: "မုန့်ဟင်းခါး",
    viewBox: "0 0 200 140",
    picture: (
      <>
        {BOWL}
        <ellipse cx="100" cy="62" rx="70" ry="18" fill="#E8A33D" stroke="#5A3A22" strokeWidth="3" />
        <path d="M52 62 q12 6 24 0 q12 -6 24 0 q12 6 24 0 q12 -6 22 0" stroke="#FFF8EC" strokeWidth="3" fill="none" strokeLinecap="round" />
        <ellipse cx="126" cy="56" rx="16" ry="10" fill="#FFF8EC" stroke="#E8C77A" strokeWidth="2" />
        <circle cx="126" cy="56" r="5" fill="#F2C14E" />
        <ellipse cx="80" cy="55" rx="16" ry="7" fill="#D9B48F" stroke="#7A4E2D" strokeWidth="2" />
        <path d="M100 50 l6 -6 M104 52 l8 -3" stroke="#6E8B3D" strokeWidth="3" strokeLinecap="round" />
        <path d="M86 34 c-8 -12 8 -18 0 -30 M112 34 c-8 -12 8 -18 0 -30" stroke="#D9C7AE" strokeWidth="4" fill="none" strokeLinecap="round" />
      </>
    ),
  },
  "ohn-no-khao-swe": {
    my: "အုန်းနို့ခေါက်ဆွဲ",
    viewBox: "0 0 200 140",
    picture: (
      <>
        {BOWL}
        <ellipse cx="100" cy="62" rx="70" ry="18" fill="#E8C77A" stroke="#5A3A22" strokeWidth="3" />
        <path d="M56 60 q10 -10 20 0 q10 10 20 0 q10 -10 20 0" stroke="#7A4E2D" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M118 58 a12 10 0 0 1 24 0 Z" fill="#FFF8EC" stroke="#E8C77A" strokeWidth="2" />
        <circle cx="130" cy="56" r="4" fill="#F2C14E" />
        <path d="M66 52 l14 4 l-10 6 Z" fill="#B9C98A" stroke="#6E8B3D" strokeWidth="2" />
      </>
    ),
  },
  "laphet-thoke": {
    my: "လက်ဖက်သုပ်",
    viewBox: "0 0 200 140",
    picture: (
      <>
        <ellipse cx="100" cy="86" rx="82" ry="30" fill="#FFF8EC" stroke="#5A3A22" strokeWidth="3" />
        <path d="M54 82 q20 -34 46 -30 q26 -4 46 30 q-46 14 -92 0 Z" fill="#4F6A2A" stroke="#3E5520" strokeWidth="2" />
        <g fill="#D9B48F" stroke="#7A4E2D" strokeWidth="1.5">
          <circle cx="70" cy="92" r="6" /><circle cx="84" cy="98" r="6" /><circle cx="132" cy="94" r="6" /><circle cx="120" cy="100" r="5" />
        </g>
        <g fill="#C8462B"><circle cx="100" cy="64" r="7" /><circle cx="112" cy="72" r="6" /></g>
        <g fill="#FFF8EC"><circle cx="90" cy="70" r="2" /><circle cx="96" cy="78" r="2" /><circle cx="106" cy="62" r="2" /></g>
      </>
    ),
  },
  "mont-lone-yay-paw": {
    my: "မုန့်လုံးရေပေါ်",
    viewBox: "0 0 200 124",
    picture: (
      <>
        <path d="M14 80 q86 -70 172 0 q-86 50 -172 0 Z" fill="#6E8B3D" stroke="#4F6A2A" strokeWidth="3" />
        <path d="M20 80 q80 -10 160 0" stroke="#4F6A2A" strokeWidth="2" fill="none" />
        <g fill="#FFF8EC" stroke="#D4A94E" strokeWidth="2">
          <circle cx="70" cy="70" r="15" /><circle cx="100" cy="64" r="15" /><circle cx="130" cy="70" r="15" /><circle cx="86" cy="86" r="14" /><circle cx="116" cy="86" r="14" />
        </g>
        <g stroke="#FFF8EC" strokeWidth="2" strokeLinecap="round"><path d="M64 50 l4 -6 M96 44 l2 -7 M126 50 l5 -5 M140 60 l6 -2" /></g>
      </>
    ),
  },
  "shan-khao-swe": {
    my: "ရှမ်းခေါက်ဆွဲ",
    viewBox: "0 0 200 140",
    picture: (
      <>
        {BOWL}
        <ellipse cx="100" cy="62" rx="70" ry="18" fill="#FFF8EC" stroke="#5A3A22" strokeWidth="3" />
        <path d="M44 62 q14 -6 28 0 q14 6 28 0 q14 -6 28 0 q14 6 26 0" stroke="#E8C77A" strokeWidth="5" fill="none" strokeLinecap="round" />
        <ellipse cx="96" cy="56" rx="30" ry="10" fill="#B5543C" stroke="#7A3E25" strokeWidth="2" />
        <g fill="#D9B48F" stroke="#7A4E2D" strokeWidth="1.5"><circle cx="122" cy="58" r="4" /><circle cx="130" cy="62" r="4" /><circle cx="116" cy="64" r="3" /></g>
        <path d="M60 54 q8 -8 16 0" stroke="#6E8B3D" strokeWidth="5" fill="none" strokeLinecap="round" />
      </>
    ),
  },
  "nan-gyi-thoke": {
    my: "နန်းကြီးသုပ်",
    viewBox: "0 0 200 140",
    picture: (
      <>
        <ellipse cx="100" cy="88" rx="82" ry="30" fill="#FFF8EC" stroke="#5A3A22" strokeWidth="3" />
        <path d="M54 86 q10 -40 46 -38 q36 -2 46 38 q-46 12 -92 0 Z" fill="#FFF8EC" stroke="#D9B48F" strokeWidth="2" />
        <g stroke="#E8C77A" strokeWidth="6" fill="none" strokeLinecap="round"><path d="M66 78 q16 -12 32 0 q16 12 32 0" /><path d="M72 66 q14 -10 28 0 q14 10 26 0" /></g>
        <path d="M78 86 q22 -20 44 0 Z" fill="#E8A33D" opacity="0.85" />
        <path d="M118 62 a12 10 0 0 1 24 0 Z" fill="#FFF8EC" stroke="#E8C77A" strokeWidth="2" />
        <circle cx="130" cy="60" r="4" fill="#F2C14E" />
        <path d="M60 96 l8 -6 M74 100 l8 -4" stroke="#6E8B3D" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
  "kyay-oh": {
    my: "ကြေးအိုး",
    viewBox: "0 0 200 140",
    picture: (
      <>
        <path d="M40 58 q-4 70 60 70 q64 0 60 -70 Z" fill="#7A3E25" stroke="#5A3A22" strokeWidth="3" />
        <rect x="32" y="50" width="136" height="14" rx="7" fill="#5A3A22" />
        <ellipse cx="100" cy="52" rx="62" ry="12" fill="#E8C77A" />
        <g fill="#8A5A35" stroke="#5A3A22" strokeWidth="1.5"><circle cx="76" cy="50" r="7" /><circle cx="92" cy="54" r="7" /><circle cx="122" cy="50" r="7" /></g>
        <path d="M100 48 a10 8 0 0 1 20 0 Z" fill="#FFF8EC" stroke="#E8C77A" strokeWidth="2" />
        <path d="M60 50 l8 -6 M140 48 l8 -6" stroke="#6E8B3D" strokeWidth="3" strokeLinecap="round" />
        <path d="M90 36 c-8 -12 8 -18 0 -30 M112 36 c-8 -12 8 -18 0 -30" stroke="#D9C7AE" strokeWidth="4" fill="none" strokeLinecap="round" />
      </>
    ),
  },
  htamane: {
    my: "ထမနဲ",
    viewBox: "0 0 200 124",
    picture: (
      <>
        <path d="M14 84 q86 -64 172 0 q-86 44 -172 0 Z" fill="#6E8B3D" stroke="#4F6A2A" strokeWidth="3" />
        <path d="M44 84 q14 -46 56 -48 q42 2 56 48 q-56 16 -112 0 Z" fill="#F5E9D3" stroke="#D4A94E" strokeWidth="2" />
        <g fill="#D9B48F" stroke="#7A4E2D" strokeWidth="1.5"><circle cx="78" cy="66" r="5" /><circle cx="104" cy="56" r="5" /><circle cx="124" cy="70" r="5" /><circle cx="92" cy="78" r="4" /></g>
        <g fill="#5A3A22"><circle cx="86" cy="60" r="1.6" /><circle cx="112" cy="66" r="1.6" /><circle cx="98" cy="70" r="1.6" /><circle cx="118" cy="58" r="1.6" /></g>
        <g stroke="#FFF8EC" strokeWidth="2.5" strokeLinecap="round"><path d="M70 74 l8 -3 M130 78 l6 -5 M108 46 l3 -6" /></g>
      </>
    ),
  },
  // Not in the design: a mixed salad on a plate, in the same papercraft style.
  "a-sone-thoke": {
    my: "အစုံသုပ်",
    viewBox: "0 0 200 140",
    picture: (
      <>
        <ellipse cx="100" cy="88" rx="82" ry="30" fill="#FFF8EC" stroke="#5A3A22" strokeWidth="3" />
        <path d="M52 86 q14 -40 48 -40 q34 0 48 40 q-48 12 -96 0 Z" fill="#E8C77A" stroke="#D9B48F" strokeWidth="2" />
        <g stroke="#FFF8EC" strokeWidth="4" fill="none" strokeLinecap="round"><path d="M64 78 q14 -10 28 0 q14 10 28 0" /></g>
        <g fill="#C9D9A6" stroke="#6E8B3D" strokeWidth="1.5"><path d="M72 64 l12 -6 l-2 10 Z" /><path d="M118 60 l12 4 l-10 6 Z" /></g>
        <g fill="#E8833A"><rect x="94" y="56" width="4" height="14" rx="2" transform="rotate(20 96 63)" /><rect x="104" y="60" width="4" height="12" rx="2" transform="rotate(-15 106 66)" /></g>
        <g fill="#D9A441" stroke="#7A4E2D" strokeWidth="1.2"><circle cx="80" cy="84" r="4" /><circle cx="120" cy="82" r="4" /><circle cx="100" cy="90" r="3.5" /></g>
        <path d="M134 74 a10 8 0 0 1 18 2 Z" fill="#8DB255" stroke="#4F6A2A" strokeWidth="1.5" />
      </>
    ),
  },
};

/** A plain bowl for any dish added to the database before its art exists. */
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

export function dishArt(slug: string): DishArt {
  return DISH_ART[slug] ?? FALLBACK;
}

/** The dish's picture, drawn with the paper-edge filter. Decorative: the card's text names the dish. */
export function DishPicture({ slug, festival = false, width = 190 }: { slug: string; festival?: boolean; width?: number }) {
  const art = dishArt(slug);
  const ratio = festival ? 116 / 190 : 130 / 190;
  return (
    <svg aria-hidden="true" width={width} height={Math.round(width * ratio)} viewBox={art.viewBox}>
      <g filter="url(#rough)">{art.picture}</g>
    </svg>
  );
}
