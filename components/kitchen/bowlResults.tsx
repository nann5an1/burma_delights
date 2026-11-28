import type { ReactNode } from "react";
import type { KitchenStep } from "@/lib/api/types";
import { stationOf } from "@/lib/game/kitchen/rules";
import type { KitchenState } from "@/lib/game/kitchen/types";

const OUTLINE = "#5A3A22";
const SHRIMP = "M0 5 q0 -5 5 -5 q4 0 4 4 q-2 -2 -4 0 q-1 2 0 4 Z";

// Finished laphet thoke: dark tea leaves tossed with cabbage, tomato, chilli, crunchy beans, peanuts, garlic, shrimp and sesame.
const LAPHET_THOKE = (
  <g>
    <path d="M26 46 q14 -42 78 -44 q64 2 78 44 Z" fill="#5E6B30" stroke={OUTLINE} strokeWidth="3" strokeLinejoin="round" />
    <g fill="#3F5522">
      <path d="M50 30 q8 -8 16 -2 q-8 8 -16 2 Z" /><path d="M118 18 q8 -8 16 -2 q-8 8 -16 2 Z" />
      <path d="M146 34 q8 -8 16 -2 q-8 8 -16 2 Z" /><path d="M84 38 q8 -8 16 -2 q-8 8 -16 2 Z" />
    </g>
    <g fill="none" stroke="#E3EEC4" strokeWidth="2.5" strokeLinecap="round">
      <path d="M40 40 q8 -6 14 -2" /><path d="M70 20 q8 -6 14 -2" /><path d="M128 34 q8 -6 14 -2" />
      <path d="M100 12 q6 -4 12 0" /><path d="M150 42 q6 -4 12 0" /><path d="M60 42 q6 -5 12 -1" />
    </g>
    <g stroke={OUTLINE} strokeWidth="1.5">
      <path d="M58 22 a7 7 0 0 1 14 0 Z" fill="#C8462B" /><path d="M136 26 a7 7 0 0 1 14 0 Z" fill="#C8462B" />
      <path d="M100 32 a7 7 0 0 1 14 0 Z" fill="#C8462B" />
    </g>
    <g fill="none" stroke="#6E8B3D" strokeWidth="2.5">
      <circle cx="90" cy="22" r="3" /><circle cx="160" cy="30" r="3" /><circle cx="46" cy="36" r="3" />
    </g>
    <g fill="#D9A441" stroke={OUTLINE} strokeWidth="1">
      <circle cx="76" cy="30" r="3" /><circle cx="82" cy="26" r="3" /><circle cx="122" cy="40" r="3" /><circle cx="128" cy="12" r="3" /><circle cx="36" cy="42" r="3" />
    </g>
    <g fill="#C08A4E" stroke={OUTLINE} strokeWidth="1">
      <ellipse cx="108" cy="20" rx="4" ry="3" /><ellipse cx="68" cy="36" rx="4" ry="3" /><ellipse cx="152" cy="22" rx="4" ry="3" /><ellipse cx="94" cy="42" rx="4" ry="3" />
    </g>
    <g fill="#F2D99A" stroke={OUTLINE} strokeWidth="1">
      <ellipse cx="114" cy="28" rx="3.5" ry="2" /><ellipse cx="56" cy="44" rx="3.5" ry="2" /><ellipse cx="142" cy="44" rx="3.5" ry="2" />
    </g>
    <g fill="#E8A07A" stroke={OUTLINE} strokeWidth="1">
      <path d={SHRIMP} transform="translate(96 4)" /><path d={SHRIMP} transform="translate(140 36)" /><path d={SHRIMP} transform="translate(62 28)" />
    </g>
    <g fill="#FBF1DE">
      <ellipse cx="86" cy="14" rx="1.6" ry="1" /><ellipse cx="104" cy="26" rx="1.6" ry="1" /><ellipse cx="124" cy="22" rx="1.6" ry="1" />
      <ellipse cx="74" cy="40" rx="1.6" ry="1" /><ellipse cx="134" cy="38" rx="1.6" ry="1" /><ellipse cx="112" cy="40" rx="1.6" ry="1" />
      <ellipse cx="96" cy="34" rx="1.6" ry="1" /><ellipse cx="146" cy="16" rx="1.6" ry="1" />
    </g>
    <g stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round">
      <path d="M164 44 a14 14 0 0 1 26 -8 Z" fill="#8DB255" />
      <path d="M168 42 a10 10 0 0 1 18 -6 Z" fill="#D8E8A8" strokeWidth="1.5" />
    </g>
  </g>
);

// Drawings of what a bowl step turns into once mixed, keyed by "dish:step position".
export const BOWL_RESULT_ART = new Map<string, ReactNode>([
  ["laphet-thoke:2", LAPHET_THOKE],
]);

// The finished-dish drawing for the bowl, once everything in it has been mixed by a step that has one.
export function bowlResultArt(dishId: string, steps: readonly KitchenStep[], state: KitchenState, inBowl: readonly string[]): ReactNode {
  const mixed = steps.filter((s) => stationOf(s.tool) === "bowl" && state.records[s.id]);
  const last = mixed[mixed.length - 1];
  if (!last || inBowl.length === 0) return null;
  const mixedIds = new Set(mixed.flatMap((s) => s.ingredientIds));
  return inBowl.every((id) => mixedIds.has(id)) ? BOWL_RESULT_ART.get(`${dishId}:${last.position}`) ?? null : null;
}
