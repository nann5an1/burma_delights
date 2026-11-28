import type { ReactNode } from "react";

const OUTLINE = "#5A3A22";

const INGREDIENT_ART = new Map<string, ReactNode>([
  ["catfish", (
    <>
      <path d="M6 34 q16 -17 36 -6 l14 -9 v26 l-14 -9 q-20 11 -36 -2 Z" fill="#D9C7AE" />
      <path d="M26 26 q5 7 0 14" fill="none" stroke="#A8957A" />
      <circle cx="15" cy="31" r="2.2" fill={OUTLINE} stroke="none" />
      <path d="M8 36 q-5 4 -4 11 M11 37 q-1 6 3 10" fill="none" strokeWidth="2" />
    </>
  )],
  ["fish-sauce", (
    <>
      <rect x="26" y="5" width="12" height="9" rx="2" fill="#C8462B" />
      <path d="M27 14 h10 v6 q8 4 8 12 v24 q0 4 -4 4 h-18 q-4 0 -4 -4 v-24 q0 -8 8 -12 Z" fill="#7A3E25" />
      <rect x="22" y="34" width="20" height="13" rx="2" fill="#FBE3B0" />
    </>
  )],
  ["shrimp-paste", (
    <>
      <path d="M14 22 h36 v28 q0 6 -6 6 h-24 q-6 0 -6 -6 Z" fill="#FFF8EC" />
      <path d="M18 30 h28 v17 q0 4 -4 4 h-20 q-4 0 -4 -4 Z" fill="#8A5A35" stroke="none" />
      <rect x="15" y="13" width="34" height="9" rx="3" fill="#C8462B" />
    </>
  )],
  ["lemongrass", (
    <g key="lemongrass" strokeLinecap="round" fill="none">
      <path d="M20 58 L26 8 M32 58 L32 6 M44 58 L38 10" strokeWidth="9" />
      <path d="M20 58 L26 8 M32 58 L32 6 M44 58 L38 10" stroke="#A3B86C" strokeWidth="5" />
      <path d="M20 58 L22.5 38 M32 58 L32 38 M44 58 L41.5 38" stroke="#E6E2B8" strokeWidth="5" />
    </g>
  )],
  ["banana-stem", (
    <>
      <rect x="14" y="16" width="36" height="40" rx="6" fill="#B9C98A" />
      <ellipse cx="32" cy="16" rx="18" ry="7" fill="#E8EDC9" />
      <ellipse cx="32" cy="16" rx="11" ry="4" fill="none" stroke="#8FA35E" strokeWidth="2" />
      <ellipse cx="32" cy="16" rx="4" ry="1.5" fill="none" stroke="#8FA35E" strokeWidth="2" />
    </>
  )],
  ["rice-vermicelli", (
    <>
      <g fill="none">
        <path d="M10 18 q11 -6 22 0 t22 0 M10 27 q11 -6 22 0 t22 0 M10 36 q11 -6 22 0 t22 0 M10 45 q11 -6 22 0 t22 0" strokeWidth="6" />
        <path d="M10 18 q11 -6 22 0 t22 0 M10 27 q11 -6 22 0 t22 0 M10 36 q11 -6 22 0 t22 0 M10 45 q11 -6 22 0 t22 0" stroke="#FFF8EC" strokeWidth="3" />
      </g>
      <rect x="28" y="10" width="8" height="42" rx="2" fill="#C8462B" />
    </>
  )],
  ["toasted-rice-flour", (
    <>
      <path d="M17 31 q15 -20 30 0 Z" fill="#E8C77A" />
      <path d="M8 31 h48 q-2 21 -24 23 q-22 -2 -24 -23 Z" fill="#7A4E2D" />
      <path d="M14 38 q18 6 36 0" fill="none" stroke="#A8764A" strokeWidth="2" />
    </>
  )],
  ["toasted-chickpea-flour", (
    <>
      <path d="M19 22 q-9 14 -7 28 q2 8 20 8 q18 0 20 -8 q2 -14 -7 -28 Z" fill="#E0B35A" />
      <path d="M23 12 q9 6 18 0 l-4 10 h-10 Z" fill="#E0B35A" />
      <path d="M21 22 h22" strokeWidth="4" stroke="#7A4E2D" />
      <path d="M24 38 q8 4 16 0" fill="none" stroke="#B8893A" strokeWidth="2" />
    </>
  )],
  ["shallots", (
    <>
      <path d="M22 57 q-14 -2 -12 -16 q2 -12 12 -21 q10 9 12 21 q2 14 -12 16 Z" fill="#B5543C" />
      <path d="M22 20 v-9" fill="none" />
      <path d="M43 57 q-12 -2 -10 -14 q2 -10 10 -17 q8 7 10 17 q2 12 -10 14 Z" fill="#C9705A" />
      <path d="M43 26 v-8" fill="none" />
    </>
  )],
  ["garlic", (
    <>
      <path d="M32 9 q4 8 12 12 q12 8 10 20 q-2 15 -22 15 q-20 0 -22 -15 q-2 -12 10 -20 q8 -4 12 -12 Z" fill="#F7F0E1" />
      <path d="M32 22 q-6 14 0 33 M32 22 q9 14 7 33 M32 22 q-13 12 -12 31" fill="none" stroke="#C9B99A" strokeWidth="2" />
    </>
  )],
  ["ginger", (
    <>
      <path d="M9 41 q-2 -10 8 -12 q2 -10 12 -8 q6 -8 14 -2 q10 -4 12 6 q8 4 2 12 q-2 8 -12 6 q-6 6 -14 2 q-8 4 -14 -2 q-8 2 -8 -2 Z" fill="#D9B48F" />
      <path d="M19 35 q4 2 6 0 M36 29 q3 3 6 1 M29 43 q4 2 8 0" fill="none" stroke="#A8825A" strokeWidth="2" />
    </>
  )],
  ["turmeric", (
    <>
      <path d="M20 35 q2 -14 14 -23 q7 2 4 9 q-6 8 -8 16" fill="#B88A5A" />
      <path d="M8 43 q6 -17 27 -19 q12 -1 18 4 q-4 11 -18 15 q-15 4 -27 0 Z" fill="#B88A5A" />
      <ellipse cx="51" cy="32" rx="5" ry="6.5" fill="#E8A33D" />
    </>
  )],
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
