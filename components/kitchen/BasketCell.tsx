import { IngredientArt } from "@/components/ingredients/ingredientArt";
import type { KitchenIngredient } from "@/lib/api/types";
import type { IngredientState } from "@/lib/game/kitchen/types";
import type { DragHandlers } from "./useIngredientDrag";

const STATUS_LABEL: Record<IngredientState, string | null> = { raw: null, prepped: "chopped", inBowl: "in the bowl", inPot: "in the pot" };
const BADGE: Record<IngredientState, string | null> = { raw: null, prepped: "✂", inBowl: "◡", inPot: "✓" };

// One draggable basket ingredient, showing whether it is chopped, in the bowl or already in the pot.
export function BasketCell({ item, left, top, status, dragging, reason, hint, handlers }: {
  item: KitchenIngredient; left: number; top: number; status: IngredientState; dragging: boolean; reason: string | null; hint: string; handlers: DragHandlers;
}) {
  const className = ["basket-cell", dragging && "dragging", status === "inPot" && "in-pot", status === "inBowl" && "in-bowl"].filter(Boolean).join(" ");
  const label = [item.name, STATUS_LABEL[status], reason ?? hint].filter(Boolean).join(", ");

  return (
    <button
      type="button"
      className={className}
      style={{ left, top }}
      disabled={reason !== null}
      aria-label={label}
      title={reason ?? hint}
      {...handlers}
    >
      <span className="dot" aria-hidden="true">
        <IngredientArt slug={item.id} swatch={item.swatch} size={54} />
      </span>
      <span className="name" aria-hidden="true">{item.name}</span>
      {BADGE[status] && <span className="badge" aria-hidden="true">{BADGE[status]}</span>}
    </button>
  );
}
