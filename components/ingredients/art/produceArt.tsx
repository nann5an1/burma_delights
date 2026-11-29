import type { ReactNode } from "react";

const POD = "M14 16 q32 4 40 36 q-2 5 -7 1 q-10 -24 -33 -30 Z";

export const PRODUCE_ART: [string, ReactNode][] = [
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
  ["galangal", (
    <>
      <path d="M8 40 q-2 -10 9 -11 q3 -9 12 -7 q7 -7 15 -1 q10 -3 12 7 q7 5 1 12 q-3 7 -12 5 q-7 6 -15 1 q-8 4 -14 -1 q-8 1 -8 -5 Z" fill="#E6D5BA" />
      <path d="M18 31 v10 M30 24 v12 M42 26 v11" fill="none" stroke="#D98C8C" strokeWidth="2.5" />
      <path d="M44 21 q2 -8 8 -10" fill="none" stroke="#D98C8C" strokeWidth="4" strokeLinecap="round" />
    </>
  )],
  ["onion", (
    <>
      <path d="M32 12 q20 12 20 28 q0 16 -20 16 q-20 0 -20 -16 q0 -16 20 -28 Z" fill="#E9D7E0" />
      <path d="M32 16 q-10 14 -6 38 M32 16 q10 14 6 38" fill="none" stroke="#C9A3B8" strokeWidth="2" />
      <path d="M32 12 v-6" fill="none" strokeWidth="3" />
      <path d="M28 56 l-2 4 M32 56 v5 M36 56 l2 4" fill="none" strokeWidth="2" />
    </>
  )],
  ["tomato", (
    <>
      <circle cx="32" cy="36" r="21" fill="#C8462B" />
      <path d="M32 18 l-10 -4 l6 7 l-9 4 l11 0 l2 6 l2 -6 l11 0 l-9 -4 l6 -7 Z" fill="#6E8B3D" strokeWidth="2" />
      <path d="M18 34 q2 -8 8 -10" fill="none" stroke="#E8765B" strokeWidth="3" strokeLinecap="round" />
    </>
  )],
  ["green-chilli", (
    <>
      <path d={POD} fill="#6E8B3D" />
      <path d="M14 16 q-4 -5 -1 -11" fill="none" strokeWidth="3" />
      <path d="M22 22 q14 6 22 20" fill="none" stroke="#A3B86C" strokeWidth="2.5" strokeLinecap="round" />
    </>
  )],
  ["red-chilli", (
    <>
      <path d={POD} fill="#B5332A" />
      <path d="M14 16 q-4 -5 -1 -11" fill="none" stroke="#6E8B3D" strokeWidth="4" strokeLinecap="round" />
      <path d="M22 22 q14 6 22 20" fill="none" stroke="#E8765B" strokeWidth="2.5" strokeLinecap="round" />
    </>
  )],
  ["cabbage", (
    <>
      <circle cx="32" cy="34" r="24" fill="#C9D9A6" />
      <path d="M12 26 q10 -6 18 6 M52 26 q-10 -6 -18 6 M14 44 q12 4 18 -4 q6 8 18 4" fill="none" stroke="#9DB46E" strokeWidth="2.5" />
      <path d="M32 14 v20" fill="none" stroke="#E8EDC9" strokeWidth="3" />
    </>
  )],
  ["lime", (
    <>
      <circle cx="24" cy="30" r="17" fill="#8DB255" />
      <path d="M14 24 q3 -6 9 -7" fill="none" stroke="#B7D27A" strokeWidth="3" strokeLinecap="round" />
      <path d="M34 54 a16 16 0 0 1 28 -12 Z" fill="#D8E8A8" />
      <path d="M42 50 l6 -8 M48 52 l8 -7" fill="none" stroke="#8DB255" strokeWidth="2" />
    </>
  )],
  ["mustard-greens", (
    <>
      <path d="M30 58 q-22 -10 -20 -34 q14 2 20 18 Z" fill="#5F7F3A" />
      <path d="M34 58 q22 -10 20 -34 q-14 2 -20 18 Z" fill="#6E8B3D" />
      <path d="M32 58 q-10 -26 0 -50 q10 24 0 50 Z" fill="#7E9A50" />
      <path d="M32 56 v-40 M30 56 q-8 -14 -16 -26 M34 56 q8 -14 16 -26" fill="none" stroke="#C9D9A6" strokeWidth="2" />
    </>
  )],
  ["green-papaya", (
    <>
      <ellipse cx="32" cy="36" rx="17" ry="23" fill="#B7CC7A" />
      <path d="M22 26 q2 -10 8 -12" fill="none" stroke="#DCE8B0" strokeWidth="3" strokeLinecap="round" />
      <path d="M32 13 v-7" fill="none" stroke="#7A4E2D" strokeWidth="4" strokeLinecap="round" />
    </>
  )],
  ["carrot", (
    <>
      <path d="M20 20 q12 -8 24 0 l-10 38 q-2 3 -4 0 Z" fill="#E8833A" />
      <path d="M24 30 h6 M28 40 h6 M30 48 h3" fill="none" strokeWidth="2" />
      <path d="M32 18 q-8 -10 -12 -12 M32 18 q0 -10 2 -14 M32 18 q8 -10 12 -12" fill="none" stroke="#6E8B3D" strokeWidth="4" strokeLinecap="round" />
    </>
  )],
  ["cucumber", (
    <>
      <rect x="6" y="24" width="44" height="18" rx="9" fill="#9DBB6E" transform="rotate(-20 28 33)" />
      <g fill="#5F7F3A" stroke="none"><circle cx="18" cy="36" r="1.5" /><circle cx="28" cy="30" r="1.5" /><circle cx="38" cy="28" r="1.5" /></g>
      <circle cx="50" cy="48" r="10" fill="#E3EEC4" />
      <circle cx="50" cy="48" r="4" fill="none" stroke="#9DBB6E" strokeWidth="2" />
    </>
  )],
];
