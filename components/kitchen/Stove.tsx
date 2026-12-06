import type { KitchenIngredient } from "@/lib/api/types";
import type { Heat } from "@/lib/game/kitchen/heat";
import { RING_LENGTH, RING_RADIUS, STOVE_CX, STOVE_CY } from "./layout";

const RING_COLOUR = { cooking: "#FBE3B0", warning: "#E8A33D" } as const;

// The pot on the stove: ingredients in it, steam and stirring while cooking, the timer ring (amber and pulsing once time's up), and a scorched pot after a burn.
export function Stove({ inPot, heat, scorched, highlight }: {
  inPot: KitchenIngredient[]; heat: Heat | null; scorched: boolean; highlight: boolean;
}) {
  const progress = heat ? Math.min(1, heat.elapsedMs / heat.durationMs) : 0;
  const warning = heat?.phase === "warning";
  const potFill = scorched ? "#2B1A10" : inPot.length > 0 ? "#E8A33D" : "#3E2414";

  return (
    <svg aria-hidden="true" width="1280" height="800" viewBox="0 0 1280 800" style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      <g transform={`translate(${STOVE_CX} ${STOVE_CY}) scale(0.86) translate(${-STOVE_CX} ${-STOVE_CY})`} filter="url(#rough)">
        <circle cx="640" cy="452" r="112" fill={potFill} />
        {inPot.map((item, i) => {
          const angle = i * 2.4;
          const r = 30 + (i % 3) * 22;
          return (
            <circle
              key={item.id} cx={640 + Math.cos(angle) * r} cy={452 + Math.sin(angle) * r} r="13"
              fill={scorched ? "#4A3A2E" : item.swatch ?? "#D9C7AE"} stroke="#7A4E2D" strokeWidth="2"
            />
          );
        })}
        <g className={heat ? "kitchen-stir" : undefined}>
          <path d="M700 380 l70 -150" stroke="#7A4E2D" strokeWidth="10" strokeLinecap="round" />
          <ellipse cx="702" cy="378" rx="22" ry="12" fill="#7A4E2D" transform="rotate(-25 702 378)" />
        </g>
        {heat && (
          <g stroke="#FFF8EC" strokeWidth="7" fill="none" strokeLinecap="round" opacity="0.8" className="kitchen-steam">
            <path d="M590 360 c-14 -20 14 -32 0 -56" />
            <path d="M650 350 c-14 -22 14 -34 0 -60" />
            <path d="M700 362 c-14 -20 14 -30 0 -52" />
          </g>
        )}
        {scorched && (
          <g fill="#6B5E55" opacity="0.75" className="kitchen-smoke">
            <circle cx="600" cy="330" r="26" />
            <circle cx="650" cy="300" r="34" />
            <circle cx="700" cy="324" r="24" />
          </g>
        )}
        <circle
          cx={STOVE_CX} cy={STOVE_CY} r={RING_RADIUS} fill="none" stroke="#FBE3B0" strokeWidth={highlight ? 8 : 4} strokeDasharray="14 12"
          opacity={heat && !highlight ? 0.35 : 1}
        />
        {heat && (
          <circle
            cx={STOVE_CX} cy={STOVE_CY} r={RING_RADIUS} fill="none" stroke={RING_COLOUR[heat.phase]} strokeWidth={warning ? 14 : 10} strokeLinecap="round"
            strokeDasharray={`${progress * RING_LENGTH} ${RING_LENGTH}`} transform={`rotate(-90 ${STOVE_CX} ${STOVE_CY})`}
            className={warning ? "kitchen-warn" : undefined}
          />
        )}
      </g>
    </svg>
  );
}
