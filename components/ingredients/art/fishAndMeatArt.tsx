import type { ReactNode } from "react";

export const OUTLINE = "#5A3A22";

const CURL = "M0 10 q0 -10 10 -10 q7 0 7 7 q-4 -3 -8 0 q-3 3 -1 8 Z";

export const FISH_AND_MEAT_ART: [string, ReactNode][] = [
  ["catfish", (
    <>
      <path d="M6 34 q16 -17 36 -6 l14 -9 v26 l-14 -9 q-20 11 -36 -2 Z" fill="#D9C7AE" />
      <path d="M26 26 q5 7 0 14" fill="none" stroke="#A8957A" />
      <circle cx="15" cy="31" r="2.2" fill={OUTLINE} stroke="none" />
      <path d="M8 36 q-5 4 -4 11 M11 37 q-1 6 3 10" fill="none" strokeWidth="2" />
    </>
  )],
  ["prawns", (
    <>
      <path d="M46 14 q14 10 6 28 q-8 14 -26 12 l-8 7 l-3 -10 l-9 -3 l11 -3 q16 2 21 -9 q4 -10 -4 -16 Z" fill="#E8765B" />
      <path d="M44 25 q6 4 4 10 M37 35 q5 3 4 9" fill="none" strokeWidth="2" />
      <circle cx="47" cy="19" r="2.2" fill={OUTLINE} stroke="none" />
      <path d="M50 14 q4 -9 12 -9 M46 13 q0 -8 6 -10" fill="none" strokeWidth="2" />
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
  ["dried-shrimp", (
    <>
      <ellipse cx="32" cy="46" rx="26" ry="10" fill="#FFF8EC" />
      <path d={CURL} fill="#E8A07A" transform="translate(12 30)" />
      <path d={CURL} fill="#E8A07A" transform="translate(28 24)" />
      <path d={CURL} fill="#E8A07A" transform="translate(38 34)" />
      <path d={CURL} fill="#E8A07A" transform="translate(22 38)" />
    </>
  )],
  ["chicken", (
    <>
      <path d="M10 32 q0 -20 20 -22 q16 0 18 14 q2 12 -12 16 l-6 2 q-20 6 -20 -10 Z" fill="#F2D3B3" />
      <path d="M18 24 q4 -6 10 -7" fill="none" stroke="#FFF8EC" strokeWidth="3" strokeLinecap="round" />
      <path d="M36 40 l13 13" strokeWidth="8" strokeLinecap="round" />
      <path d="M36 40 l13 13" stroke="#FFF8EC" strokeWidth="4" strokeLinecap="round" />
      <circle cx="53" cy="51" r="4.5" fill="#FFF8EC" />
      <circle cx="49" cy="56" r="4.5" fill="#FFF8EC" />
    </>
  )],
  ["minced-pork", (
    <>
      <path d="M6 46 l48 -8 l4 14 l-48 8 Z" fill="#FFF8EC" />
      <path d="M12 46 q0 -18 20 -20 q20 0 22 16 q-20 8 -42 4 Z" fill="#E3A592" />
      <path d="M20 38 q3 -3 6 0 t6 0 M28 32 q3 -3 6 0 t6 0 M34 41 q3 -3 6 0" fill="none" stroke="#B9705E" strokeWidth="2" />
    </>
  )],
  ["pork-bones", (
    <>
      <g transform="rotate(35 32 32)">
        <rect x="12" y="28" width="40" height="8" fill="#EFE3D0" />
        <circle cx="12" cy="27" r="5.5" fill="#EFE3D0" /><circle cx="12" cy="37" r="5.5" fill="#EFE3D0" />
        <circle cx="52" cy="27" r="5.5" fill="#EFE3D0" /><circle cx="52" cy="37" r="5.5" fill="#EFE3D0" />
      </g>
      <g transform="rotate(-35 32 32)">
        <rect x="12" y="28" width="40" height="8" fill="#EFE3D0" />
        <circle cx="12" cy="27" r="5.5" fill="#EFE3D0" /><circle cx="12" cy="37" r="5.5" fill="#EFE3D0" />
        <circle cx="52" cy="27" r="5.5" fill="#EFE3D0" /><circle cx="52" cy="37" r="5.5" fill="#EFE3D0" />
      </g>
    </>
  )],
];
