"use client";

import { useEffect, useReducer } from "react";
import type { BasketState, MarketItem, MarketResponse } from "@/lib/api/types";
import { initialBasket, marketBasketReducer, rememberBasket, type BasketMemory } from "@/lib/game/market/basketReducer";

export type BasketItem = MarketItem & { inBasket: boolean };

const storageKeyFor = (sessionId: string) => `bd:market-basket:${sessionId}`;

function readSavedBasket(sessionId: string): BasketMemory | null {
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(storageKeyFor(sessionId)) ?? "null") as Partial<BasketMemory> | null;
    if (!saved || !Array.isArray(saved.basket) || !Array.isArray(saved.wrong)) return null;
    return { basket: saved.basket.map(String), wrong: saved.wrong.map(String) };
  } catch {
    return null;
  }
}

// The market basket, kept in the browser (and remembered across a refresh) until checkout sends the wrong-pick count.
export function useMarketBasket(market: MarketResponse) {
  const [state, dispatch] = useReducer(marketBasketReducer, market, (m) =>
    initialBasket({ items: m.items, shoppingList: m.shoppingList, saved: readSavedBasket(m.sessionId) }),
  );

  const savedJson = JSON.stringify(rememberBasket(state));
  useEffect(() => {
    window.sessionStorage.setItem(storageKeyFor(market.sessionId), savedJson);
  }, [market.sessionId, savedJson]);

  const items: BasketItem[] = market.items.map((i) => ({ ...i, inBasket: state.basket.has(i.id) }));
  const byId = new Map(items.map((i) => [i.id, i]));
  const needed = market.shoppingList.length;
  const basketCount = state.basket.size;
  const basket: BasketState = { basketCount, needed, complete: basketCount === needed, wrongPicks: state.wrong.size };

  return {
    items,
    byId,
    wrong: state.wrong,
    vendorLine: state.vendorLine,
    basket,
    tapItem: (item: MarketItem) => dispatch({ type: "tap", item }),
    forgetBasket: () => window.sessionStorage.removeItem(storageKeyFor(market.sessionId)),
  };
}
