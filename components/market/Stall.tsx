"use client";

import { useState, type ReactNode } from "react";
import type { BasketItem } from "./useMarketBasket";
import { STALL_PAGE_SIZE } from "@/lib/game/market/stalls";
import { LIST_HEIGHT, ROW_GAP, STALL_TOP } from "./layout";

// One market stall: its goods in a paged column.
export function Stall({ label, left, goods, renderItem }: {
  label: string; left: number; goods: BasketItem[]; renderItem: (item: BasketItem) => ReactNode;
}) {
  const pages = Math.ceil(goods.length / STALL_PAGE_SIZE);
  const [page, setPage] = useState(0);
  const shown = goods.slice(page * STALL_PAGE_SIZE, (page + 1) * STALL_PAGE_SIZE);

  return (
    <section aria-label={label} style={{ position: "absolute", left, top: STALL_TOP, width: 236 }}>
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: ROW_GAP, height: LIST_HEIGHT }}>
        {shown.map((item) => (
          <li key={item.id}>{renderItem(item)}</li>
        ))}
      </ul>
      {pages > 1 && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginTop: 6 }}>
          <button
            type="button"
            className="stall-page"
            onClick={() => setPage((p) => p - 1)}
            disabled={page === 0}
            aria-label={`Previous items at the ${label.toLowerCase()}`}
          >
            ‹
          </button>
          <span aria-live="polite" style={{ fontSize: 17, color: "var(--bd-ink-soft)" }}>
            {page + 1} of {pages}
          </span>
          <button
            type="button"
            className="stall-page"
            onClick={() => setPage((p) => p + 1)}
            disabled={page === pages - 1}
            aria-label={`More items at the ${label.toLowerCase()}`}
          >
            ›
          </button>
        </div>
      )}
    </section>
  );
}
