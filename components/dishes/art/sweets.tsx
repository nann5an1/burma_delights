import type { DishArt } from "./shared";

// Sweets and snacks: picture and Burmese name per dish slug.
export const SWEET_ART: Record<string, DishArt> = {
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
};
