import type { ReactNode } from "react";

const DISH = <ellipse cx="32" cy="46" rx="26" ry="10" fill="#FFF8EC" />;

export const PANTRY_ART: [string, ReactNode][] = [
  ["coconut-milk", (
    <>
      <path d="M16 14 v38 q0 6 16 6 q16 0 16 -6 v-38 Z" fill="#FDFBF5" />
      <ellipse cx="32" cy="14" rx="16" ry="5" fill="#E6E2D6" />
      <rect x="16" y="26" width="32" height="18" fill="#6E8B3D" />
      <circle cx="32" cy="35" r="6" fill="#7A4E2D" strokeWidth="2" />
    </>
  )],
  ["shredded-coconut", (
    <>
      <path d="M8 30 a24 24 0 0 0 48 0 Z" fill="#7A4E2D" />
      <path d="M12 30 a20 18 0 0 0 40 0 Z" fill="#FDFBF5" strokeWidth="2" />
      <path d="M18 24 q4 -6 8 0 M26 20 q4 -6 8 0 M34 22 q4 -6 8 0 M24 28 q4 -5 8 0" fill="none" stroke="#F8F3E6" strokeWidth="5" strokeLinecap="round" />
      <path d="M18 24 q4 -6 8 0 M26 20 q4 -6 8 0 M34 22 q4 -6 8 0 M24 28 q4 -5 8 0" fill="none" strokeWidth="1.5" />
    </>
  )],
  ["jaggery", (
    <>
      <path d="M8 50 q0 -16 14 -16 q14 0 14 16 Z" fill="#8B5A2B" />
      <path d="M28 50 q0 -18 14 -18 q14 0 14 18 Z" fill="#9E6A36" />
      <path d="M18 34 q0 -18 14 -18 q14 0 14 18 q-14 4 -28 0 Z" fill="#7A4A22" />
      <path d="M24 24 q4 -3 8 -2" fill="none" stroke="#B8844E" strokeWidth="2.5" strokeLinecap="round" />
    </>
  )],
  ["pickled-tea-leaves", (
    <>
      {DISH}
      <path d="M12 44 q4 -20 20 -22 q16 2 20 22 q-20 6 -40 0 Z" fill="#4F6A2A" />
      <path d="M22 40 q4 -8 10 -10 M32 38 q2 -8 8 -10 M26 30 l4 4" fill="none" stroke="#7E9A50" strokeWidth="2" />
    </>
  )],
  ["fried-split-peas", (
    <>
      {DISH}
      <g fill="#D9A441" strokeWidth="1.5">
        <circle cx="22" cy="40" r="4" /><circle cx="30" cy="36" r="4" /><circle cx="38" cy="39" r="4" /><circle cx="44" cy="44" r="4" />
        <circle cx="26" cy="46" r="4" /><circle cx="34" cy="45" r="4" /><circle cx="16" cy="45" r="3.5" /><circle cx="34" cy="30" r="3.5" />
      </g>
    </>
  )],
  ["roasted-peanuts", (
    <>
      <path d="M10 26 q0 -12 12 -12 q8 0 10 6 q2 6 8 6 q12 0 12 12 q0 12 -12 12 q-8 0 -10 -6 q-2 -6 -8 -6 q-12 0 -12 -12 Z" fill="#D9B48F" />
      <path d="M16 22 l4 4 M24 18 l3 4 M38 36 l4 4 M44 32 l3 4" fill="none" stroke="#A8825A" strokeWidth="2" />
      <ellipse cx="18" cy="52" rx="7" ry="5" fill="#C08A4E" />
      <ellipse cx="34" cy="56" rx="7" ry="5" fill="#C08A4E" />
    </>
  )],
  ["toasted-sesame", (
    <>
      {DISH}
      <g fill="#E6D3A8" strokeWidth="1.5">
        <ellipse cx="22" cy="42" rx="2.5" ry="4" transform="rotate(30 22 42)" /><ellipse cx="30" cy="38" rx="2.5" ry="4" transform="rotate(-20 30 38)" />
        <ellipse cx="38" cy="43" rx="2.5" ry="4" transform="rotate(50 38 43)" /><ellipse cx="44" cy="38" rx="2.5" ry="4" transform="rotate(-40 44 38)" />
        <ellipse cx="28" cy="47" rx="2.5" ry="4" transform="rotate(70 28 47)" /><ellipse cx="18" cy="47" rx="2.5" ry="4" transform="rotate(-10 18 47)" />
      </g>
    </>
  )],
  ["peanut-oil", (
    <>
      <rect x="27" y="4" width="10" height="8" rx="2" fill="#7A4E2D" />
      <path d="M28 12 h8 v8 q10 4 10 14 v20 q0 4 -4 4 h-20 q-4 0 -4 -4 v-20 q0 -10 10 -14 Z" fill="#E3B94A" />
      <rect x="22" y="36" width="20" height="12" rx="2" fill="#FFF8EC" />
      <ellipse cx="32" cy="42" rx="4" ry="3" fill="#C08A4E" strokeWidth="1.5" />
    </>
  )],
  ["soy-sauce", (
    <>
      <rect x="27" y="4" width="10" height="8" rx="2" fill="#C8462B" />
      <path d="M28 12 h8 v8 q10 4 10 14 v20 q0 4 -4 4 h-20 q-4 0 -4 -4 v-20 q0 -10 10 -14 Z" fill="#3B2418" />
      <rect x="22" y="36" width="20" height="12" rx="2" fill="#FBE3B0" />
    </>
  )],
  ["tamarind", (
    <>
      <path d="M6 40 q4 -12 12 -8 q4 -10 12 -6 q6 -8 14 -2 q8 -6 14 4 q-2 6 -8 4 q-4 8 -12 4 q-6 8 -14 2 q-6 8 -12 2 q-4 4 -6 0 Z" fill="#6B3E26" />
      <path d="M14 36 q8 -4 16 -6 q8 -2 20 -4" fill="none" stroke="#9A6A48" strokeWidth="2" />
      <path d="M58 28 q4 -4 2 -10" fill="none" strokeWidth="2.5" />
    </>
  )],
  ["tofu", (
    <>
      <path d="M8 30 l14 -8 l18 6 l-14 8 Z" fill="#FBF1D6" />
      <path d="M8 30 v16 l18 6 v-16 Z" fill="#F4E6B8" />
      <path d="M26 36 l14 -8 v16 l-14 8 Z" fill="#E3CF95" />
      <path d="M36 44 l10 -6 l12 4 l-10 6 Z" fill="#FBF1D6" />
      <path d="M36 44 v10 l12 4 v-10 Z" fill="#F4E6B8" />
      <path d="M48 48 l10 -6 v10 l-10 6 Z" fill="#E3CF95" />
    </>
  )],
  ["eggs", (
    <>
      <ellipse cx="24" cy="36" rx="13" ry="17" fill="#F6EEDC" transform="rotate(-12 24 36)" />
      <ellipse cx="42" cy="40" rx="12" ry="16" fill="#EFE3CB" transform="rotate(10 42 40)" />
      <path d="M17 28 q2 -6 6 -8" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
    </>
  )],
];
