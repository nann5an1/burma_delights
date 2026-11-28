import type { CSSProperties, ReactNode } from "react";
import { PAPER_CARD } from "./paperCard";

const CARD: Record<"rice" | "sun", CSSProperties> = {
  rice: { ...PAPER_CARD, borderRadius: 6, boxShadow: "3px 5px 0 rgba(90,58,34,0.2)" },
  sun: { ...PAPER_CARD, background: "var(--bd-sun)", boxShadow: "3px 4px 0 rgba(90,58,34,0.25)" },
};

// A character's quote on a paper note, named above the quote ("speaks") or signed below it ("signs").
export function CharacterNote({ who, children, style, variant = "speaks", landmark = false, live = false }: {
  who: string; children: ReactNode; style: CSSProperties; variant?: "speaks" | "signs"; landmark?: boolean; live?: boolean;
}) {
  const speaks = variant === "speaks";
  const Tag = landmark ? "aside" : "div";

  return (
    <Tag
      aria-label={landmark ? who : undefined}
      aria-live={live ? "polite" : undefined}
      style={{ position: "relative", padding: speaks ? "14px 18px" : "14px 16px", boxSizing: "border-box", isolation: "isolate", lineHeight: 1.3, ...style }}
    >
      <span aria-hidden="true" style={CARD[speaks ? "rice" : "sun"]} />
      {speaks ? (
        <>
          <span style={{ fontSize: "0.8em", fontWeight: 700, color: "var(--bd-chilli)" }}>{who}</span>
          <br />“{children}”
        </>
      ) : (
        <>
          “{children}” <span style={{ display: "block", color: "var(--bd-chilli)", fontWeight: 700 }}>— {who}</span>
        </>
      )}
    </Tag>
  );
}
