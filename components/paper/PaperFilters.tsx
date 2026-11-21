/**
 * SVG filters shared by every papercraft screen. Rendered once per stage.
 * - #rough: wobbles edges so shapes look hand-cut from paper.
 * - #grain: paper texture laid over the whole scene.
 */
export function PaperFilters() {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}>
      <filter id="rough" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={2} seed={7} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={6} xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} stitchTiles="stitch" />
        <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.23  0 0 0 0 0.13  1.2 0 0 0 -0.45" />
      </filter>
    </svg>
  );
}

/** Warm vignette + paper grain, drawn on top of a scene. Never catches clicks. */
export function PaperOverlay({ vignette }: { vignette: string }) {
  return (
    <>
      <div
        aria-hidden="true"
        style={{ position: "absolute", inset: 0, pointerEvents: "none", background: vignette }}
      />
      <svg
        aria-hidden="true"
        width="1280"
        height="800"
        style={{
          position: "absolute", left: 0, top: 0, pointerEvents: "none", mixBlendMode: "multiply", opacity: 0.5,
        }}
      >
        <rect width="1280" height="800" filter="url(#grain)" />
      </svg>
    </>
  );
}
