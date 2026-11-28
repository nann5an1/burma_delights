"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { SIGNED_OUT_CODES, sessionApi } from "@/lib/api/client";
import type { BasketResponse, BasketState, MarketItem, MarketResponse } from "@/lib/api/types";

export const VENDOR_HELLO = "Everything on your list is here somewhere, dear. Take your time.";
const VENDOR_WRONG = "Hmm, that's not quite what your dish needs, dear.";

// Market basket state: optimistic picks and put-backs, sent to the API one at a time and rolled back on error.
export function useMarketBasket(market: MarketResponse) {
  const router = useRouter();
  const [items, setItems] = useState<MarketItem[]>(market.items);
  const [wrong, setWrong] = useState<ReadonlySet<string>>(new Set());
  const [pending, setPending] = useState<ReadonlySet<string>>(new Set());
  const [wrongPicks, setWrongPicks] = useState(market.basket.wrongPicks);
  const [vendorLine, setVendorLine] = useState(VENDOR_HELLO);
  const [tapError, setTapError] = useState<string | null>(null);
  const queue = useRef<Promise<void>>(Promise.resolve());

  const required = new Set(market.shoppingList);

  function setInBasket(id: string, inBasket: boolean) {
    setItems((all) => all.map((i) => (i.id === id ? { ...i, inBasket } : i)));
  }
  function toggleInSet(setter: typeof setWrong, id: string, on: boolean) {
    setter((ids) => {
      const next = new Set(ids);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function tapItem(item: MarketItem) {
    if (pending.has(item.id) || wrong.has(item.id)) return;
    setTapError(null);

    const puttingBack = item.inBasket;
    const lookalike = !puttingBack && !required.has(item.id);
    if (lookalike) {
      toggleInSet(setWrong, item.id, true);
      setVendorLine(VENDOR_WRONG);
    } else {
      setInBasket(item.id, !puttingBack);
    }
    toggleInSet(setPending, item.id, true);

    queue.current = queue.current.then(async () => {
      const res = puttingBack
        ? await sessionApi.putBackIngredient(market.sessionId, item.id)
        : await sessionApi.pickIngredient(market.sessionId, item.id);
      toggleInSet(setPending, item.id, false);

      if (!res.ok) {
        if (lookalike) toggleInSet(setWrong, item.id, false);
        else setInBasket(item.id, puttingBack);
        if (SIGNED_OUT_CODES.has(res.error.code)) router.replace("/login");
        else setTapError(res.error.message);
        return;
      }
      applyBasketResult(res.data);
    });
  }

  function applyBasketResult(r: BasketResponse) {
    setInBasket(r.ingredientId, r.inBasket);
    setWrongPicks(r.wrongPicks);
    if (!r.accepted) {
      toggleInSet(setWrong, r.ingredientId, true);
      setVendorLine(r.hint ?? VENDOR_WRONG);
    } else {
      toggleInSet(setWrong, r.ingredientId, false);
    }
  }

  const byId = new Map(items.map((i) => [i.id, i]));
  const basketCount = market.shoppingList.filter((id) => byId.get(id)?.inBasket).length;
  const needed = market.shoppingList.length;
  const basket: BasketState = { basketCount, needed, complete: basketCount === needed, wrongPicks };

  return { items, byId, wrong, pending, vendorLine, tapError, basket, tapItem };
}
