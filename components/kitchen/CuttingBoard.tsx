import { IngredientArt } from "@/components/ingredients/ingredientArt";
import type { KitchenIngredient } from "@/lib/api/types";
import { listNames } from "@/lib/format";
import type { Rect } from "./layout";

const SPOTS = {
  tall: { art: [124, 60, 120], knife: [210, 20], bar: 194, circle: [130, 66], text: 222, chopped: 256 },
  compact: { art: [136, 18, 96], knife: [204, -16], bar: 128, circle: [72, 50], text: 142, chopped: 172 },
};

// Cutting board: the drop target, the chopping animation and what has been chopped so far.
export function CuttingBoard({ rect, compact, item, progress, boardStep, highlight, chopped }: {
  rect: Rect; compact: boolean; item: KitchenIngredient | null; progress: number; boardStep: boolean; highlight: boolean; chopped: KitchenIngredient[];
}) {
  const at = compact ? SPOTS.compact : SPOTS.tall;
  return (
    <div style={{ position: "absolute", ...rect, pointerEvents: "none" }}>
      {highlight && <span aria-hidden="true" className="drop-glow" style={{ position: "absolute", inset: -8, borderRadius: 40 }} />}
      {item ? (
        <>
          <div style={{ position: "absolute", left: at.art[0], top: at.art[1] }}>
            <IngredientArt slug={item.id} swatch={item.swatch} size={at.art[2]} />
          </div>
          <svg aria-hidden="true" width="120" height="140" viewBox="0 0 120 140" className="kitchen-knife" style={{ position: "absolute", left: at.knife[0], top: at.knife[1] }}>
            <g filter="url(#rough)" stroke="#5A3A22" strokeWidth="3" strokeLinejoin="round">
              <path d="M20 20 l70 0 l10 14 l-80 10 Z" fill="#FFF8EC" />
              <rect x="88" y="14" width="30" height="12" rx="4" fill="#7A4E2D" />
            </g>
          </svg>
          <div aria-hidden="true" style={{ position: "absolute", left: 104, top: at.bar, width: 160, height: 10, borderRadius: 5, background: "rgba(90,58,34,0.25)" }}>
            <div style={{ width: `${progress * 100}%`, height: "100%", borderRadius: 5, background: "var(--bd-leaf)" }} />
          </div>
        </>
      ) : (
        boardStep && (
          <svg aria-hidden="true" width={rect.width} height={rect.height} style={{ position: "absolute", left: 0, top: 0 }}>
            <circle cx="184" cy={at.circle[0]} r={at.circle[1]} fill="none" stroke="#7A4E2D" strokeWidth="4" strokeDasharray="12 10" filter="url(#rough)" />
          </svg>
        )
      )}
      <p style={{ position: "absolute", left: 24, top: at.text, width: 320, margin: 0, textAlign: "center", fontSize: 19, color: "var(--bd-outline)" }}>
        {item ? `chopping the ${item.name}…` : boardStep ? "drag an ingredient here" : ""}
      </p>
      {chopped.length > 0 && (
        <p style={{ position: "absolute", left: 24, top: at.chopped, width: 320, margin: 0, textAlign: "center", fontSize: 15, lineHeight: 1.1, color: "var(--bd-ink-soft)" }}>
          chopped: {listNames(chopped.map((i) => i.name))}
        </p>
      )}
    </div>
  );
}
