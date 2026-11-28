import type { CSSProperties } from "react";

// Notebook page backdrop for the sign-up screen.
export function SignUpScene() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute", inset: 0,
        background: "radial-gradient(ellipse at 20% 14%,#FBE3B0 0,#F5E9D3 42%,#EAD9BC 100%)",
      }}
    >
      <div style={{ position: "absolute", inset: 0, filter: "url(#rough)" }}>
        <div style={{ ...absoluteBox(64, 46, 230, 250), background: "linear-gradient(#FFF8EC,#FBE3B0)", border: "12px solid #7A4E2D", boxShadow: "6px 8px 0 rgba(90,58,34,.2)" }} />
        <div style={{ ...absoluteBox(186, 58, 10, 230), background: "#7A4E2D" }} />
        <div style={{ ...absoluteBox(76, 166, 230, 10), background: "#7A4E2D" }} />
        <div style={{ ...absoluteBox(80, 310, 260, 340), background: "linear-gradient(rgba(251,227,176,.6),transparent)", clipPath: "polygon(0 0,100% 0,85% 100%,15% 100%)" }} />
        <div style={{ position: "absolute", left: -10, right: -10, bottom: -10, height: 150, background: "repeating-linear-gradient(90deg,#8A5A35 0 118px,#7A4E2D 118px 122px)", borderTop: "12px solid #6B4226" }} />
        <div style={{ ...absoluteBox(1040, 528, 190, 140), background: "#7A3E25", borderRadius: "40% 40% 48% 48%", boxShadow: "inset -14px -10px 0 rgba(0,0,0,.12)" }} />
        <div style={{ ...absoluteBox(1050, 516, 158, 30), background: "#E8A33D", borderRadius: "50%", border: "6px solid #5A3A22" }} />
        <svg style={{ position: "absolute", left: 1050, top: 410 }} width="170" height="110" viewBox="0 0 150 110" fill="none" stroke="#D9C7AE" strokeWidth="7" strokeLinecap="round">
          <path d="M30 105c-18-24 18-34 0-62" />
          <path d="M75 105c-18-24 18-34 0-62" />
          <path d="M120 105c-18-24 18-34 0-62" />
        </svg>
        <svg style={{ position: "absolute", left: 1070, top: -20 }} width="210" height="240" viewBox="0 0 210 240">
          <path d="M120 0c70 40 90 130 40 220-60-60-80-140-40-220z" fill="#6E8B3D" stroke="#4F6A2A" strokeWidth="5" />
          <path d="M120 6c20 70 30 130 40 210" stroke="#4F6A2A" strokeWidth="4" fill="none" />
        </svg>
        <div style={{ ...absoluteBox(372, 62, 450, 600), transform: "rotate(-1.2deg)", background: "repeating-linear-gradient(#FFF8EC 0 39px,#E6D5BA 39px 41px)", boxShadow: "7px 9px 0 rgba(90,58,34,.25)" }} />
        <div style={{ ...absoluteBox(392, 50, 410, 24), transform: "rotate(-1.2deg)", background: "radial-gradient(circle,#5A3A22 0 5px,transparent 6px) 0 0/30px 24px repeat-x" }} />
      </div>
    </div>
  );
}

function absoluteBox(left: number, top: number, width: number, height: number): CSSProperties {
  return { position: "absolute", left, top, width, height };
}
