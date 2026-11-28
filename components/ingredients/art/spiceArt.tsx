import type { ReactNode } from "react";

const DRIED_POD = "M0 0 q20 2 26 22 q-1 4 -5 1 q-4 -6 -8 -8 q-2 4 -5 0 q-3 -6 -8 -9 Z";

export const SPICE_ART: [string, ReactNode][] = [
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
  ["dried-chilli", (
    <>
      <path d={DRIED_POD} fill="#9E2B20" transform="translate(10 14)" />
      <path d={DRIED_POD} fill="#B5332A" transform="translate(22 30) rotate(-12)" />
      <path d="M10 14 q-4 -4 -2 -9 M22 30 q-5 -3 -4 -9" fill="none" stroke="#7A4E2D" strokeWidth="3" strokeLinecap="round" />
    </>
  )],
  ["black-pepper", (
    <>
      <ellipse cx="32" cy="42" rx="26" ry="12" fill="#FFF8EC" />
      <g fill="#4A3A2E" strokeWidth="1.5">
        <circle cx="22" cy="38" r="4" /><circle cx="31" cy="35" r="4" /><circle cx="40" cy="38" r="4" />
        <circle cx="26" cy="45" r="4" /><circle cx="36" cy="45" r="4" /><circle cx="45" cy="44" r="3.5" /><circle cx="17" cy="44" r="3.5" />
      </g>
    </>
  )],
];
