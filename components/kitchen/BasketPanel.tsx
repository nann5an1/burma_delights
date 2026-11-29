"use client";

import { useState } from "react";
import { IngredientArt } from "@/components/ingredients/ingredientArt";
import type { KitchenIngredient } from "@/lib/api/types";
import { blockReason, dropsLeft } from "@/lib/game/kitchen/rules";
import type { KitchenState, Station } from "@/lib/game/kitchen/types";
import { BasketCell } from "./BasketCell";
import { BASKET_COLUMNS, BASKET_PAGE_SIZE, BASKET_ROWS } from "./layout";
import type { Drag, DragHandlers } from "./useIngredientDrag";

const HINT: Record<Station, string> = { board: "drag onto the cutting board", bowl: "drag into the mixing bowl", stove: "drag into the pot" };

// Paged basket grid; opens on the first page holding an ingredient the current step can use.
export function BasketPanel({ basket, state, station, drag, handlersFor }: {
  basket: readonly KitchenIngredient[]; state: KitchenState; station: Station | null; drag: Drag | null; handlersFor: (id: string) => DragHandlers;
}) {
  const [pagePick, setPagePick] = useState<{ step: number; page: number } | null>(null);

  const pages = Math.max(1, Math.ceil(basket.length / BASKET_PAGE_SIZE));
  const step = state.plan.steps[state.current];
  const isWanted = (id: string) => blockReason(state, id) === null && (station !== "stove" || Boolean(step?.ingredientIds.includes(id)));
  const pagesWithPicks = new Set(basket.flatMap((item, index) => (isWanted(item.id) ? [Math.floor(index / BASKET_PAGE_SIZE)] : [])));
  const autoPage = pagesWithPicks.size > 0 ? Math.min(...pagesWithPicks) : 0;
  const page = pagePick?.step === state.current ? pagePick.page : autoPage;
  const shown = basket.slice(page * BASKET_PAGE_SIZE, (page + 1) * BASKET_PAGE_SIZE);
  const dragItem = drag ? basket.find((i) => i.id === drag.id) ?? null : null;

  return (
    <>
      <section aria-label="From your basket">
        <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {shown.map((item, index) => (
            <li key={item.id}>
              <BasketCell
                item={item}
                left={BASKET_COLUMNS[index % 3] - 55}
                top={BASKET_ROWS[Math.floor(index / 3)] - 36}
                status={state.ingredients[item.id]}
                dropsLeft={dropsLeft(state, item.id)}
                dragging={drag?.id === item.id}
                reason={blockReason(state, item.id)}
                hint={station ? HINT[station] : ""}
                handlers={handlersFor(item.id)}
              />
            </li>
          ))}
        </ul>
        {pages > 1 && (
          <div role="group" aria-label="Basket pages" style={{ position: "absolute", left: 1076, top: 222, display: "flex", gap: 8 }}>
            {Array.from({ length: pages }, (_, p) => (
              <button
                key={p}
                type="button"
                className="basket-page"
                aria-current={p === page ? "page" : undefined}
                aria-label={`Basket page ${p + 1}${pagesWithPicks.has(p) ? ", has ingredients for this step" : ""}`}
                onClick={() => setPagePick({ step: state.current, page: p })}
              >
                {p + 1}
                {pagesWithPicks.has(p) && p !== page && <span aria-hidden="true" className="basket-page-dot" />}
              </button>
            ))}
          </div>
        )}
      </section>

      {drag && dragItem && (
        <div aria-hidden="true" className="kitchen-ghost" style={{ left: drag.x - 40, top: drag.y - 40 }}>
          <IngredientArt slug={dragItem.id} swatch={dragItem.swatch} size={80} />
        </div>
      )}
    </>
  );
}
