import { BOWL, type DishArt } from "./shared";

// Noodle dishes: picture and Burmese name per dish slug.
export const NOODLE_ART: Record<string, DishArt> = {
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
};
