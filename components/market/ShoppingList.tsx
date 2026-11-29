import type { BasketState } from "@/lib/api/types";
import type { BasketItem } from "./useMarketBasket";

// The shopping list card: what is still needed, and the way to the kitchen once the basket is full.
export function ShoppingList({ dishName, list, basket, left, kitchen }: {
  dishName: string; list: BasketItem[]; basket: BasketState; left: number;
  kitchen: { moving: boolean; error: string | null; goToKitchen: () => void };
}) {
  const lineHeight = list.length > 9 ? 30 : 35;

  return (
    <aside aria-label="Shopping list" style={{ position: "absolute", left: 920, top: 56, width: 300, padding: "28px 26px 24px", boxSizing: "border-box", transform: "rotate(2.2deg)", isolation: "isolate" }}>
      <span
        aria-hidden="true"
        style={{
          position: "absolute", inset: 0, zIndex: -1, background: "var(--bd-rice)", borderRadius: 3, filter: "url(#rough)",
          boxShadow: "4px 6px 0 rgba(90,58,34,0.22)",
          backgroundImage: `repeating-linear-gradient(transparent 0 ${lineHeight - 2}px, var(--bd-sand) ${lineHeight - 2}px ${lineHeight}px)`,
        }}
      />
      <h2 style={{ margin: 0, fontSize: 30, fontWeight: 700, lineHeight: 1 }}>Shopping list</h2>
      <div style={{ fontSize: 17, color: "var(--bd-ink-soft)", marginBottom: 6 }}>
        for {dishName.toLowerCase()} · {basket.basketCount} of {basket.needed}
      </div>
      <ul style={{ listStyle: "none", margin: 0, padding: 0, fontSize: list.length > 9 ? 20 : 22, lineHeight: `${lineHeight}px` }}>
        {list.map((item) => (
          <li key={item.id}>
            {item.inBasket ? (
              <>
                <s>{item.name.toLowerCase()}</s> <span aria-label="in your basket">✓</span>
              </>
            ) : (
              item.name.toLowerCase()
            )}
          </li>
        ))}
      </ul>

      {basket.complete ? (
        <button type="button" className="tag" onClick={kitchen.goToKitchen} disabled={kitchen.moving} aria-describedby="kitchen-note" style={{ marginTop: 14 }}>
          {kitchen.moving ? "Walking to the kitchen…" : "To the kitchen"}
        </button>
      ) : (
        <button type="button" className="tag tag-off" disabled aria-describedby="kitchen-note" style={{ marginTop: 14 }}>
          To the kitchen ({left} left)
        </button>
      )}
      <p id="kitchen-note" style={{ margin: "6px 0 0", fontSize: 15, color: "var(--bd-ink-soft)" }}>
        {basket.complete ? "All bought! Off to the kitchen." : "Fill the basket to cook."}
      </p>
      {kitchen.error && (
        <p role="alert" className="form-error" style={{ marginTop: 8, fontSize: 17 }}>
          {kitchen.error}
        </p>
      )}
    </aside>
  );
}
