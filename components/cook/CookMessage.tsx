import type { ReactNode } from "react";
import { SignOutCorner } from "@/components/auth/SignOutCorner";
import { BackToBook } from "@/components/book/BackToBook";
import { PaperOverlay } from "@/components/paper/PaperFilters";
import { PAPER_CARD } from "@/components/paper/paperCard";
import { BookSpread } from "@/components/scenes/BookSpread";
import { Stage } from "@/components/stage/Stage";

// A full-screen note for a cooking session that can't be played here (an error, or a dish already served or put aside).
export function CookMessage({ text, action }: { text: string; action?: ReactNode }) {
  return (
    <Stage>
      <BookSpread />
      <div role="alert" style={{ position: "absolute", left: 170, top: 200, width: 460, padding: "20px 24px", boxSizing: "border-box", isolation: "isolate" }}>
        <span aria-hidden="true" style={PAPER_CARD} />
        <p style={{ margin: "0 0 12px", fontSize: 22, lineHeight: 1.3 }}>{text}</p>
        <div style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
          {action}
          <BackToBook />
        </div>
      </div>
      <SignOutCorner />
      <PaperOverlay vignette="radial-gradient(ellipse at 55% 40%, rgba(251,227,176,0.28), rgba(90,58,34,0.3) 100%)" />
    </Stage>
  );
}
