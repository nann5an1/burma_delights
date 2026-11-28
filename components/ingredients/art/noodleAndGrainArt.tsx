import type { ReactNode } from "react";

const WAVES = "M10 18 q11 -6 22 0 t22 0 M10 27 q11 -6 22 0 t22 0 M10 36 q11 -6 22 0 t22 0 M10 45 q11 -6 22 0 t22 0";
const THICK_WAVES = "M8 22 q12 -8 24 0 t24 0 M8 36 q12 -8 24 0 t24 0 M8 50 q12 -8 24 0 t24 0";

export const NOODLE_AND_GRAIN_ART: [string, ReactNode][] = [
  ["rice-vermicelli", (
    <>
      <g fill="none">
        <path d={WAVES} strokeWidth="6" />
        <path d={WAVES} stroke="#FFF8EC" strokeWidth="3" />
      </g>
      <rect x="28" y="10" width="8" height="42" rx="2" fill="#C8462B" />
    </>
  )],
  ["glass-noodles", (
    <>
      <g fill="none">
        <path d={WAVES} strokeWidth="5" />
        <path d={WAVES} stroke="#EEF0EA" strokeWidth="2.5" />
        <path d="M14 17 q6 -3 10 -1 M14 35 q6 -3 10 -1" stroke="#FFFFFF" strokeWidth="1.5" />
      </g>
      <rect x="28" y="10" width="8" height="42" rx="2" fill="#6E8B3D" />
    </>
  )],
  ["thick-rice-noodles", (
    <g key="thick-rice-noodles" fill="none" strokeLinecap="round">
      <path d={THICK_WAVES} strokeWidth="11" />
      <path d={THICK_WAVES} stroke="#F5E9D3" strokeWidth="7" />
    </g>
  )],
  ["flat-rice-noodles", (
    <>
      <path d="M6 18 q13 -8 26 0 t26 0 v9 q-13 -8 -26 0 t-26 0 Z" fill="#FBF1DE" />
      <path d="M6 32 q13 -8 26 0 t26 0 v9 q-13 -8 -26 0 t-26 0 Z" fill="#FBF1DE" />
      <path d="M6 46 q13 -8 26 0 t26 0 v9 q-13 -8 -26 0 t-26 0 Z" fill="#FBF1DE" />
    </>
  )],
  ["wheat-noodles", (
    <>
      <circle cx="32" cy="34" r="22" fill="#F2D99A" />
      <path d="M32 34 m-4 0 a4 4 0 1 1 8 0 a8 8 0 1 1 -16 0 a12 12 0 1 1 24 0 a16 16 0 1 1 -32 0" fill="none" stroke="#C9A24E" strokeWidth="2.5" />
    </>
  )],
  ["glutinous-rice", (
    <>
      <path d="M14 32 q18 -22 36 0 Z" fill="#FFFDF6" />
      <path d="M8 32 h48 q-2 22 -24 24 q-22 -2 -24 -24 Z" fill="#7A4E2D" />
      <g fill="#E8DFC8" stroke="none"><ellipse cx="26" cy="25" rx="2.5" ry="1.4" /><ellipse cx="34" cy="21" rx="2.5" ry="1.4" /><ellipse cx="40" cy="27" rx="2.5" ry="1.4" /><ellipse cx="31" cy="28" rx="2.5" ry="1.4" /></g>
    </>
  )],
  ["glutinous-rice-flour", (
    <>
      <path d="M18 20 q-6 18 -4 34 h36 q2 -16 -4 -34 Z" fill="#FFF8EC" />
      <path d="M18 20 q14 -10 28 0 q-6 -12 -14 -12 q-8 0 -14 12 Z" fill="#FAF6EC" />
      <path d="M22 18 h20" strokeWidth="4" stroke="#C8462B" />
      <path d="M8 56 q12 -12 24 0 Z" fill="#FAF6EC" />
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
];
