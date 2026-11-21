import type { Metadata } from "next";
import { SignInPanel } from "@/components/auth/SignInPanel";
import { PaperOverlay } from "@/components/paper/PaperFilters";
import { IntroScene } from "@/components/scenes/IntroScene";
import { Stage } from "@/components/stage/Stage";

export const metadata: Metadata = { title: "Sign in · Burma Delights" };

/** Design "0 · Start game" at /login: Grandma's welcome card with the sign-in form. "/" redirects here. */
export default function StartGamePage() {
  return (
    <Stage>
      <IntroScene />

      <section
        className="paper"
        aria-labelledby="game-title"
        style={{
          position: "absolute", left: 800, top: 64, width: 400, padding: "36px 36px 30px", boxSizing: "border-box",
          transform: "rotate(1.2deg)", display: "flex", flexDirection: "column", gap: 14,
        }}
      >
        <h1 id="game-title" style={{ margin: 0, fontSize: 60, fontWeight: 700, lineHeight: 0.95, color: "var(--bd-chilli)" }}>
          Burma<br />Delights
        </h1>
        <div className="my" lang="my" style={{ fontSize: 24, color: "var(--bd-ink-soft)" }}>မြန်မာ့ အရသာ</div>
        <p style={{ margin: "4px 0 6px", fontSize: 22, lineHeight: 1.3 }}>
          “Come in, little one. Wash your hands — today we make mohinga together.”
        </p>
        <div style={{ fontSize: 16, color: "var(--bd-ink-soft)", marginTop: -8 }}>— Grandma</div>
        <SignInPanel />
      </section>

      <PaperOverlay vignette="radial-gradient(ellipse at 40% 30%, rgba(251,227,176,0.35), rgba(122,62,37,0.22) 100%)" />
    </Stage>
  );
}
