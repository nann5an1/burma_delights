/**
 * Art for design "0 · Start game": Grandma's papercraft kitchen (window, spice shelf, hanging chillies,
 * Grandma, the steaming pot on the stove, banana plant). Pure decoration: hidden from screen readers.
 * Ported from the canvas board Intro.dc.html.
 */
export function IntroScene() {
  return (
    <svg
      aria-hidden="true"
      width="1280"
      height="800"
      viewBox="0 0 1280 800"
      style={{ position: "absolute", left: 0, top: 0 }}
    >
      <rect width="1280" height="800" fill="#F5E9D3" />
      <g filter="url(#rough)">
        {/* wall lines + window light */}
        <path d="M0 120 H1280 M0 250 H1280 M0 380 H1280" stroke="#EAD9BC" strokeWidth="3" fill="none" />
        <path d="M560 250 L760 560 L360 560 L470 250 Z" fill="#FBE3B0" opacity="0.55" />
        {/* window with the sun */}
        <rect x="400" y="70" width="230" height="190" rx="6" fill="#FBE3B0" stroke="#7A4E2D" strokeWidth="12" />
        <path d="M515 70 V260 M400 165 H630" stroke="#7A4E2D" strokeWidth="8" />
        <circle cx="580" cy="115" r="22" fill="#F2C14E" />
        {/* spice shelf and jars */}
        <rect x="70" y="200" width="270" height="14" rx="4" fill="#7A4E2D" />
        <path d="M95 200 v-58 q0 -10 10 -10 h36 q10 0 10 10 v58 Z" fill="#E8A33D" stroke="#5A3A22" strokeWidth="3" />
        <rect x="92" y="122" width="62" height="14" rx="4" fill="#7A4E2D" />
        <path d="M180 200 v-46 q0 -10 10 -10 h34 q10 0 10 10 v46 Z" fill="#C8462B" stroke="#5A3A22" strokeWidth="3" />
        <rect x="177" y="136" width="60" height="12" rx="4" fill="#7A4E2D" />
        <path d="M260 200 v-64 q0 -10 10 -10 h34 q10 0 10 10 v64 Z" fill="#FFF8EC" stroke="#5A3A22" strokeWidth="3" />
        <rect x="257" y="116" width="60" height="14" rx="4" fill="#7A4E2D" />
        {/* hanging dried chillies */}
        <path d="M660 40 v60" stroke="#5A3A22" strokeWidth="3" />
        <path
          d="M660 100 c-8 26 -10 50 -2 74 M660 100 c8 28 10 54 2 80 M660 100 c0 30 2 56 0 90"
          stroke="#C8462B" strokeWidth="7" fill="none" strokeLinecap="round"
        />
        {/* Grandma */}
        <path d="M165 560 q-6 -110 40 -150 q50 -36 70 -36 q20 0 70 36 q46 40 40 150 Z" fill="#FFF8EC" stroke="#5A3A22" strokeWidth="3" />
        <path d="M200 420 q75 50 150 0 l-8 40 q-68 34 -134 0 Z" fill="#E8A33D" stroke="#5A3A22" strokeWidth="3" />
        <circle cx="275" cy="330" r="46" fill="#C68B5E" stroke="#5A3A22" strokeWidth="3" />
        <path d="M229 322 q4 -50 46 -52 q42 2 46 52 q-10 -26 -46 -28 q-36 2 -46 28 Z" fill="#5A3A22" />
        <circle cx="275" cy="268" r="22" fill="#5A3A22" />
        <path d="M256 334 q6 -6 12 0 M282 334 q6 -6 12 0" stroke="#5A3A22" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M262 352 q13 12 26 0" stroke="#5A3A22" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="252" cy="348" r="7" fill="#C8462B" opacity="0.3" />
        <circle cx="298" cy="348" r="7" fill="#C8462B" opacity="0.3" />
        {/* teak floor */}
        <rect x="-20" y="560" width="1320" height="260" fill="#8A5A35" />
        <rect x="-20" y="556" width="1320" height="16" fill="#6B4226" />
        <path d="M40 640 q200 -10 420 6 M120 710 q260 10 560 -4 M540 650 q120 -6 200 4" stroke="#6B4226" strokeWidth="3" fill="none" opacity="0.6" />
        {/* clay stove with embers */}
        <path d="M440 560 l12 -96 h136 l12 96 Z" fill="#A65A3A" stroke="#5A3A22" strokeWidth="3" />
        <path d="M484 560 v-34 q36 -30 72 0 v34 Z" fill="#5A3A22" />
        <circle cx="505" cy="548" r="7" fill="#E8A33D" />
        <circle cx="522" cy="544" r="6" fill="#C8462B" />
        <circle cx="538" cy="550" r="7" fill="#E8A33D" />
        {/* pot + steam */}
        <path d="M458 404 q-4 62 62 62 q66 0 62 -62 Z" fill="#7A3E25" stroke="#5A3A22" strokeWidth="3" />
        <rect x="448" y="394" width="144" height="16" rx="8" fill="#5A3A22" />
        <g stroke="#D9C7AE" strokeWidth="6" fill="none" strokeLinecap="round">
          <path d="M490 380 c-14 -20 14 -30 0 -54 c-12 -20 10 -30 4 -46" />
          <path d="M528 378 c-14 -22 14 -34 0 -60 c-12 -22 10 -32 4 -50" />
          <path d="M566 380 c-14 -20 14 -30 0 -54" />
        </g>
        {/* banana plant in a pot */}
        <path d="M660 560 l10 -60 h80 l10 60 Z" fill="#B5543C" stroke="#5A3A22" strokeWidth="3" />
        <path d="M710 500 c-60 -40 -90 -140 -40 -220 c30 70 50 150 40 220 Z" fill="#6E8B3D" stroke="#4F6A2A" strokeWidth="3" />
        <path d="M710 500 c50 -50 90 -110 70 -200 c-50 60 -70 130 -70 200 Z" fill="#6E8B3D" stroke="#4F6A2A" strokeWidth="3" />
        <path d="M710 500 l-36 -200 M710 500 l62 -190" stroke="#4F6A2A" strokeWidth="2" />
        {/* shallots on the floor */}
        <g fill="#B5543C" stroke="#5A3A22" strokeWidth="3">
          <ellipse cx="120" cy="600" rx="26" ry="22" />
          <ellipse cx="166" cy="608" rx="22" ry="19" />
        </g>
        <path d="M118 578 q2 -14 8 -18 M164 589 q2 -12 6 -16" stroke="#6E8B3D" strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}
