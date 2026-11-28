import type { MarketItem } from "@/lib/api/types";

// One ingredient on a stall: tap to put it in the basket or back; look-alikes are struck out.
export function MarketItemButton({ item, wrong, busy, onTap }: { item: MarketItem; wrong: boolean; busy: boolean; onTap: (item: MarketItem) => void }) {
  const className = ["market-item", item.inBasket && "got", wrong && "wrong"].filter(Boolean).join(" ");
  return (
    <button
      type="button"
      className={className}
      aria-pressed={item.inBasket}
      aria-busy={busy || undefined}
      disabled={wrong}
      onClick={() => onTap(item)}
      title={item.inBasket ? "In your basket. Tap to put it back." : undefined}
    >
      {wrong ? (
        <span>
          <s>{item.name}</s> <span style={{ fontSize: 15, color: "var(--bd-chilli)" }}>not today</span>
        </span>
      ) : (
        <span>
          {item.inBasket && <span aria-hidden="true">✓&nbsp;</span>}
          {item.name}
        </span>
      )}
    </button>
  );
}
