import Link from "next/link";
import { PAPER_CARD } from "@/components/paper/paperCard";
import type { MedalBreakdown, MedalTierName, ServeResultResponse } from "@/lib/api/types";
import { DISH_LIST_HREF } from "@/lib/routes";

const MEDAL_COLOUR: Record<MedalTierName, string> = { gold: "#F2C14E", silver: "#C9CED6", bronze: "#C07A45" };
const PARTS: readonly { key: keyof MedalBreakdown; label: string; outOf: number }[] = [
  { key: "timer", label: "Timing on the stove", outOf: 60 },
  { key: "cooking", label: "Adding the ingredients", outOf: 20 },
  { key: "market", label: "Shopping at the market", outOf: 15 },
  { key: "toppings", label: "Toppings", outOf: 5 },
];

function headlineFor(result: ServeResultResponse) {
  if (!result.medal) return "No medal this time";
  return `${result.medal.charAt(0).toUpperCase()}${result.medal.slice(1)} medal!`;
}

// The medal card after serving: the medal (or none), the score out of 100, how each part scored, and the way back to the book.
export function MedalResult({ result, dishName }: { result: ServeResultResponse; dishName: string }) {
  const keptBest = result.bestMedal !== null && result.bestMedal !== result.medal;

  return (
    <section
      role="dialog"
      aria-labelledby="medal-title"
      style={{ position: "absolute", left: 380, top: 150, width: 520, padding: "26px 30px 24px", boxSizing: "border-box", zIndex: 20, isolation: "isolate", transform: "rotate(-1deg)" }}
    >
      <span aria-hidden="true" style={{ ...PAPER_CARD, boxShadow: "6px 8px 0 rgba(90,58,34,0.3)" }} />
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <MedalDisc tier={result.medal} />
        <div>
          <h2 id="medal-title" style={{ margin: 0, fontSize: 34, lineHeight: 1 }}>{headlineFor(result)}</h2>
          <p style={{ margin: "6px 0 0", fontSize: 20 }}>{dishName}: <strong>{result.score}</strong> / 100</p>
        </div>
      </div>
      <ul style={{ listStyle: "none", margin: "18px 0 0", padding: 0, display: "flex", flexDirection: "column", gap: 6, fontSize: 19 }}>
        {PARTS.map((part) => (
          <li key={part.key} style={{ display: "flex", justifyContent: "space-between", borderBottom: "2px dashed #d9b48f" }}>
            <span>{part.label}</span>
            <span>{result.breakdown[part.key]} / {part.outOf}</span>
          </li>
        ))}
      </ul>
      <p style={{ margin: "14px 0 0", fontSize: 17, color: "var(--bd-ink-soft)" }}>
        {result.medal ? "" : "Score 50 or more for a bronze medal and the next dish. "}
        {keptBest ? `Your best on this dish is still ${result.bestMedal}.` : ""}
      </p>
      <div style={{ marginTop: 18, display: "flex", justifyContent: "center" }}>
        <Link href={DISH_LIST_HREF} className="tag" style={{ fontSize: 22 }}>Back to the recipe book</Link>
      </div>
    </section>
  );
}

function MedalDisc({ tier }: { tier: MedalTierName | null }) {
  return (
    <svg aria-hidden="true" width="70" height="90" viewBox="0 0 40 52" style={{ flex: "none" }}>
      <path d="M10 0 h8 l4 18 h-8 Z M22 0 h8 l-4 18 h-8 Z" fill={tier ? "#C8462B" : "#B9A58C"} />
      <circle cx="20" cy="32" r="16" fill={tier ? MEDAL_COLOUR[tier] : "#E6D5BA"} stroke="#5A3A22" strokeWidth="2.5" />
      {tier && <path d="M20 23 l2.6 5.4 l5.9 .8 l-4.3 4.1 l1 5.8 l-5.2 -2.8 l-5.2 2.8 l1 -5.8 l-4.3 -4.1 l5.9 -.8 Z" fill="#FFF8EC" opacity="0.85" />}
    </svg>
  );
}
