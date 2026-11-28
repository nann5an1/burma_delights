import Link from "next/link";
import type { MouseEventHandler } from "react";

export type JourneyStage = "book" | "market" | "kitchen" | "serve" | "medal";

type StageLink = { href: string; onClick?: MouseEventHandler<HTMLAnchorElement> };

const STAGES: readonly JourneyStage[] = ["book", "market", "kitchen", "serve", "medal"];
const LABEL: Record<JourneyStage, string> = { book: "recipe book", market: "market", kitchen: "kitchen", serve: "serve", medal: "medal" };
const DIM = { opacity: 0.6 };

// Breadcrumb of the cooking journey, with links back to earlier stages when given.
export function JourneyTrail({ current, links = {}, tone = "ink", top = 8 }: {
  current: JourneyStage; links?: Partial<Record<JourneyStage, StageLink>>; tone?: "ink" | "sun"; top?: number;
}) {
  const at = STAGES.indexOf(current);
  const ahead = STAGES.slice(at + 1).map((s) => LABEL[s]);

  return (
    <nav aria-label="Where you are" style={{ position: "absolute", left: 36, top, fontSize: 18, color: tone === "sun" ? "var(--bd-sun)" : "var(--bd-ink-soft)" }}>
      {STAGES.slice(0, at).map((stage) => {
        const link = links[stage];
        return (
          <span key={stage}>
            {link ? (
              <Link href={link.href} onClick={link.onClick} style={{ opacity: 0.75, color: "inherit" }}>{LABEL[stage]}</Link>
            ) : (
              <span style={DIM}>{LABEL[stage]}</span>
            )}
            <span style={DIM}> → </span>
          </span>
        );
      })}
      {LABEL[current]}
      {ahead.length > 0 && <span style={DIM}> → {ahead.join(" → ")}</span>}
    </nav>
  );
}
