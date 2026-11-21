/**
 * Art for design "0c · Choose a dish": the recipe book lying open on the teak table, two cream pages,
 * the spine and the red ribbon bookmark. Ported from DishList.dc.html / DishList2.dc.html.
 * Page-specific decorations (the bowl, the turned-up page corners) are drawn by <DishChooser>.
 */
export function BookSpread() {
  return (
    <svg aria-hidden="true" width="1280" height="800" viewBox="0 0 1280 800" style={{ position: "absolute", left: 0, top: 0 }}>
      <rect width="1280" height="800" fill="#8A5A35" />
      <g filter="url(#rough)">
        <path d="M0 40 q320 -10 700 6 t580 -4 M0 770 q300 8 640 -6 t640 6" stroke="#6B4226" strokeWidth="3" fill="none" opacity="0.7" />
        {/* page shadows */}
        <path d="M130 96 q255 -18 510 6 v640 q-255 -22 -510 -4 Z" fill="#5A3A22" opacity="0.35" transform="translate(10 12)" />
        <path d="M650 102 q255 -24 510 -6 v640 q-255 -18 -510 4 Z" fill="#5A3A22" opacity="0.35" transform="translate(10 12)" />
        {/* left and right pages */}
        <path d="M120 90 q260 -18 520 8 v640 q-260 -24 -520 -6 Z" fill="#FFF8EC" stroke="#D9B48F" strokeWidth="3" />
        <path d="M640 98 q260 -26 520 -8 v640 q-260 -18 -520 6 Z" fill="#FFF8EC" stroke="#D9B48F" strokeWidth="3" />
        {/* spine */}
        <path d="M640 98 v640" stroke="#D9C7AE" strokeWidth="10" />
        {/* ribbon bookmark */}
        <path d="M1110 60 v110 l-14 -12 l-14 12 v-110 Z" fill="#C8462B" />
      </g>
    </svg>
  );
}

/** The bowl and chopsticks drawn at the bottom of the first page. */
export function BowlAndChopsticks() {
  return (
    <svg aria-hidden="true" width="1280" height="800" viewBox="0 0 1280 800" style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      <g filter="url(#rough)" transform="translate(250 560)">
        <path d="M0 0 q-6 70 80 70 q86 0 80 -70 Z" fill="#FFF8EC" stroke="#5A3A22" strokeWidth="3" />
        <ellipse cx="80" cy="0" rx="80" ry="20" fill="#7A3E25" stroke="#5A3A22" strokeWidth="3" />
        <path d="M150 -10 l90 -70 M160 -4 l90 -66" stroke="#7A4E2D" strokeWidth="7" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** A turned-up page corner: bottom-right when there's a next page, bottom-left when there's a previous one. */
export function PageCorner({ side }: { side: "left" | "right" }) {
  const d = side === "right" ? "M1160 718 l-46 4 l42 -40 Z" : "M120 728 l44 4 l-4 -40 Z";
  return (
    <svg aria-hidden="true" width="1280" height="800" viewBox="0 0 1280 800" style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      <g filter="url(#rough)">
        <path d={d} fill="#EAD9BC" stroke="#D9B48F" strokeWidth="2" />
      </g>
    </svg>
  );
}
