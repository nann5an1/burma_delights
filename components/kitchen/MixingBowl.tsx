import { IngredientArt } from "@/components/ingredients/ingredientArt";
import type { ReactNode } from "react";
import type { KitchenIngredient } from "@/lib/api/types";
import { listNames } from "@/lib/format";
import { BOWL_ID } from "@/lib/game/kitchen/types";
import type { BowlSpot, Rect } from "./layout";
import type { Drag, DragHandlers } from "./useIngredientDrag";

const ITEM_SPOTS = [[70, 22], [104, 14], [138, 22], [86, 38], [120, 38], [154, 36], [52, 36], [88, 8], [122, 6], [156, 18], [36, 28], [104, 30]];
const CENTRE_SCALE = 1.6;

// Mixing bowl (beside the board, or centre stage when the dish has no stove steps): drop target, mixing animation, and draggable into the pot.
export function MixingBowl({ rect, spot, mixedArt, contents, bowlStep, mixing, progress, highlight, canTip, drag, handlers }: {
  rect: Rect; spot: BowlSpot; mixedArt: ReactNode; contents: KitchenIngredient[]; bowlStep: boolean; mixing: boolean; progress: number; highlight: boolean;
  canTip: boolean; drag: Drag | null; handlers: DragHandlers;
}) {
  const dragging = canTip && drag?.id === BOWL_ID;
  const status = mixing ? "mixing…" : canTip ? "drag the bowl into the pot" : bowlStep ? "drag ingredients in here" : "";
  const bowl = <BowlDrawing contents={contents} mixing={mixing} mixedArt={mixedArt} />;
  const centre = spot === "centre";
  const drawingStyle = centre
    ? { left: (rect.width - 208 * CENTRE_SCALE) / 2, top: 44, transform: `scale(${CENTRE_SCALE})`, transformOrigin: "0 0" }
    : { left: 0, top: 6 };
  const textStyle = centre
    ? { left: 0, top: 250, width: rect.width, textAlign: "center" as const }
    : { left: 226, top: 14, width: 140 };

  return (
    <>
      <div style={{ position: "absolute", ...rect, pointerEvents: "none" }}>
        {highlight && <span aria-hidden="true" className="drop-glow" style={{ position: "absolute", inset: -8, borderRadius: 30 }} />}
        <div aria-hidden="true" style={{ position: "absolute", ...drawingStyle, opacity: dragging ? 0.35 : 1 }}>{bowl}</div>
        <div style={{ position: "absolute", ...textStyle, color: "var(--bd-rice)" }}>
          <p style={{ margin: 0, fontSize: 18, lineHeight: 1.1 }}>{status}</p>
          {mixing && (
            <div aria-hidden="true" style={{ margin: centre ? "8px auto 0" : "8px 0 0", width: 120, height: 10, borderRadius: 5, background: "rgba(251,227,176,0.3)" }}>
              <div style={{ width: `${progress * 100}%`, height: "100%", borderRadius: 5, background: "var(--bd-leaf)" }} />
            </div>
          )}
          {contents.length > 0 && !mixing && (
            <p style={{ margin: "6px 0 0", fontSize: 14, lineHeight: 1.1, opacity: 0.85 }}>in it: {listNames(contents.map((i) => i.name))}</p>
          )}
        </div>
      </div>

      {canTip && (
        <button
          type="button"
          className="bowl-handle"
          style={{ left: rect.left, top: rect.top, width: 220, height: rect.height }}
          aria-label={`Mixing bowl with ${listNames(contents.map((i) => i.name))}. Drag it into the pot.`}
          {...handlers}
        />
      )}
      {dragging && drag && (
        <div aria-hidden="true" className="kitchen-ghost" style={{ left: drag.x - 80, top: drag.y - 50 }}>{bowl}</div>
      )}
    </>
  );
}

function BowlDrawing({ contents, mixing, mixedArt }: { contents: KitchenIngredient[]; mixing: boolean; mixedArt: ReactNode }) {
  return (
    <svg width="208" height="116" viewBox="0 0 208 116" style={{ display: "block", overflow: "visible" }}>
      <g filter="url(#rough)" stroke="#5A3A22" strokeWidth="3" strokeLinejoin="round">
        <path d="M14 40 q90 110 180 0 Z" fill="#C8462B" />
        <path d="M30 58 q74 30 148 0" fill="none" stroke="#FBE3B0" strokeWidth="4" />
        <ellipse cx="104" cy="40" rx="90" ry="22" fill="#FFF8EC" />
        <ellipse cx="104" cy="42" rx="78" ry="15" fill={contents.length > 0 ? "#E8C77A" : "#EAD9BC"} />
      </g>
      {mixedArt ?? (
        <g className={mixing ? "kitchen-mix" : undefined}>
          {contents.slice(0, ITEM_SPOTS.length).map((item, i) => (
            <g key={item.id} transform={`translate(${ITEM_SPOTS[i][0] - 16} ${ITEM_SPOTS[i][1] - 6}) scale(0.5)`}>
              <IngredientArt slug={item.id} swatch={item.swatch} size={64} />
            </g>
          ))}
          {mixing && <path d="M150 -10 l-40 52" stroke="#7A4E2D" strokeWidth="8" strokeLinecap="round" />}
        </g>
      )}
    </svg>
  );
}
