/**
 * Art for design "0b · Recipe book cover": Grandma's kitchen wall, the teak table, a bowl of mohinga
 * and a banana plant. The lacquer book itself is <RecipeBookCover>, because it animates open.
 * Ported from the canvas board RecipeCover.dc.html.
 */
export function CoverScene() {
  return (
    <svg aria-hidden="true" width="1280" height="800" viewBox="0 0 1280 800" style={{ position: "absolute", left: 0, top: 0 }}>
      <rect width="1280" height="800" fill="#F5E9D3" />
      <g filter="url(#rough)">
        {/* wall */}
        <rect x="-20" y="-20" width="1320" height="300" fill="#F5E9D3" />
        <path d="M0 90 H1280 M0 200 H1280" stroke="#EAD9BC" strokeWidth="3" />
        {/* teak table */}
        <rect x="-20" y="270" width="1320" height="560" fill="#8A5A35" />
        <rect x="-20" y="262" width="1320" height="18" fill="#6B4226" />
        <path
          d="M30 380 q300 -14 640 8 M80 520 q360 12 760 -6 M700 640 q220 -8 520 6 M40 720 q180 6 360 -4"
          stroke="#6B4226" strokeWidth="3" fill="none" opacity="0.6"
        />
        {/* bowl of mohinga + steam */}
        <ellipse cx="190" cy="610" rx="120" ry="40" fill="#5A3A22" opacity="0.25" />
        <path d="M80 560 q0 70 110 70 q110 0 110 -70 Z" fill="#FFF8EC" stroke="#5A3A22" strokeWidth="4" />
        <ellipse cx="190" cy="560" rx="110" ry="26" fill="#E8A33D" stroke="#5A3A22" strokeWidth="4" />
        <path d="M130 556 q20 8 40 0 q20 -8 40 0 q20 8 40 0" stroke="#FFF8EC" strokeWidth="4" fill="none" strokeLinecap="round" />
        <g stroke="#D9C7AE" strokeWidth="6" fill="none" strokeLinecap="round">
          <path d="M160 520 c-12 -20 12 -30 0 -54" />
          <path d="M200 516 c-12 -22 12 -34 0 -60" />
        </g>
        {/* banana plant */}
        <path d="M1040 690 l14 -90 h110 l14 90 Z" fill="#B5543C" stroke="#5A3A22" strokeWidth="4" />
        <path d="M1110 600 c-80 -50 -110 -190 -50 -300 c40 90 66 200 50 300 Z" fill="#6E8B3D" stroke="#4F6A2A" strokeWidth="4" />
        <path d="M1110 600 c70 -70 120 -150 90 -270 c-70 80 -96 180 -90 270 Z" fill="#6E8B3D" stroke="#4F6A2A" strokeWidth="4" />
        <path d="M1110 600 l-46 -280 M1110 600 l86 -262" stroke="#4F6A2A" strokeWidth="3" />
      </g>
    </svg>
  );
}
