import type { DishArt } from "./shared";

// Salads (thoke): picture and Burmese name per dish slug.
export const SALAD_ART: Record<string, DishArt> = {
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
};
