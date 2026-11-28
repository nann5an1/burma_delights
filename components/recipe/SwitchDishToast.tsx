import { useEffect, useRef } from "react";
import { PAPER_CARD } from "@/components/paper/paperCard";

// Toast asking whether to give up the dish already in progress and start this one instead.
export function SwitchDishToast({ dishName, busy, onRestart, onKeep }: {
  dishName: string;
  busy: boolean;
  onRestart: () => void;
  onKeep: () => void;
}) {
  const keepRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    keepRef.current?.focus();
    const closeOnEscape = (e: KeyboardEvent) => { if (e.key === "Escape") onKeep(); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onKeep]);

  return (
    <div
      role="alertdialog"
      aria-labelledby="switch-dish-title"
      aria-describedby="switch-dish-body"
      style={{
        position: "fixed", left: 190, top: 672, width: 900, zIndex: 20, padding: "16px 20px", boxSizing: "border-box",
        display: "flex", alignItems: "center", gap: 14, isolation: "isolate", color: "var(--bd-outline)",
      }}
    >
      <span aria-hidden="true" style={PAPER_CARD} />
      <p style={{ margin: 0, flex: 1, fontSize: 19, lineHeight: 1.3 }}>
        <strong id="switch-dish-title">You&apos;re already cooking another dish.</strong>{" "}
        <span id="switch-dish-body">
          Start {dishName} instead? The other dish&apos;s shopping and cooking will be lost.
        </span>
      </p>
      <button type="button" className="tag" onClick={onRestart} disabled={busy} style={{ whiteSpace: "nowrap" }}>
        {busy ? "Starting…" : `Start ${dishName}`}
      </button>
      <button ref={keepRef} type="button" className="tag" onClick={onKeep} disabled={busy} style={{ whiteSpace: "nowrap", color: "var(--bd-outline)" }}>
        Keep the other dish
      </button>
    </div>
  );
}
