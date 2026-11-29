// Kitchen counter backdrop: tiled wall, cutting board, stove (left out when the dish has no stove steps) and basket shelf.
export function KitchenBackdrop({ boardHeight = 356, stove = true }: { boardHeight?: number; stove?: boolean }) {
  const grain = boardHeight > 300 ? "M100 330 q140 -10 300 4 M96 420 q160 8 310 -4 M104 540 q150 -8 296 6" : "M100 326 q140 -10 300 4 M96 392 q160 8 310 -4 M104 456 q150 -8 296 6";
  return (
    <svg aria-hidden="true" width="1280" height="800" viewBox="0 0 1280 800" style={{ position: "absolute", left: 0, top: 0, background: "var(--bd-teak)" }}>
      <g filter="url(#rough)">
        <rect x="-20" y="-20" width="1320" height="226" fill="#F5E9D3" />
        <g stroke="#EAD9BC" strokeWidth="3">
          <path d="M0 60 H1280 M0 120 H1280 M0 180 H1280" />
          <path d="M100 0 V200 M260 0 V200 M420 0 V200 M580 0 V200 M740 0 V200 M900 0 V200 M1060 0 V200 M1220 0 V200" />
        </g>
        <rect x="-20" y="196" width="1320" height="22" fill="#6B4226" />
        <g stroke="#6B4226" strokeWidth="3" fill="none" opacity="0.55">
          <path d="M0 300 q320 -12 660 6 t620 -4 M0 660 q300 10 620 -6 t660 6 M200 760 q240 -8 480 4" />
        </g>

        <rect x="66" y="276" width="368" height={boardHeight} rx="34" fill="#5A3A22" opacity="0.25" transform="translate(8 10)" />
        <rect x="66" y="276" width="368" height={boardHeight} rx="34" fill="#D9B48F" stroke="#7A4E2D" strokeWidth="4" />
        <g stroke="#C59A72" strokeWidth="2" fill="none"><path d={grain} /></g>
        <circle cx="406" cy="308" r="10" fill="#8A5A35" />

        {stove ? (
        <g transform="translate(640 458) scale(0.86) translate(-640 -458)">
          <circle cx="640" cy="458" r="196" fill="#5A3A22" opacity="0.25" transform="translate(8 10)" />
          <circle cx="640" cy="458" r="196" fill="#A65A3A" stroke="#5A3A22" strokeWidth="4" />
          <circle cx="640" cy="458" r="158" fill="#5A3A22" />
          <g fill="#E8A33D"><circle cx="520" cy="470" r="12" /><circle cx="560" cy="580" r="10" /><circle cx="740" cy="560" r="12" /><circle cx="770" cy="420" r="10" /></g>
          <g fill="#C8462B"><circle cx="540" cy="540" r="9" /><circle cx="760" cy="500" r="9" /><circle cx="700" cy="590" r="8" /></g>
          <circle cx="640" cy="452" r="132" fill="#7A3E25" stroke="#3E2414" strokeWidth="10" />
        </g>
        ) : null}

        <rect x="852" y="276" width="368" height="356" rx="20" fill="#5A3A22" opacity="0.25" transform="translate(8 10)" />
        <rect x="852" y="276" width="368" height="356" rx="20" fill="#7A4E2D" stroke="#5A3A22" strokeWidth="4" />

        <circle cx="1196" cy="150" r="40" fill="#C68B5E" stroke="#5A3A22" strokeWidth="3" />
        <path d="M1156 142 q4 -44 40 -44 q36 0 40 44 q-10 -22 -40 -22 q-30 0 -40 22 Z" fill="#5A3A22" />
        <path d="M1180 152 q5 -5 10 0 M1202 152 q5 -5 10 0 M1186 168 q10 8 20 0" stroke="#5A3A22" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M1236 118 q20 0 24 18" stroke="#E8A33D" strokeWidth="7" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}
