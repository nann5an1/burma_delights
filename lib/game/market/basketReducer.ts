import type { MarketItem } from "@/lib/api/types";

export const VENDOR_HELLO = "Everything on your list is here somewhere, dear. Take your time.";
const VENDOR_WRONG = "Hmm, that's not quite what your dish needs, dear.";

export type BasketMemory = { basket: string[]; wrong: string[] };

export type MarketBasketState = {
  required: ReadonlySet<string>;
  basket: ReadonlySet<string>;
  wrong: ReadonlySet<string>;
  vendorLine: string;
};

export type MarketBasketAction = { type: "tap"; item: MarketItem };

// Starting basket for a market, keeping only remembered picks that still fit this market.
export function initialBasket({ items, shoppingList, saved }: { items: readonly MarketItem[]; shoppingList: readonly string[]; saved: BasketMemory | null }): MarketBasketState {
  const required = new Set(shoppingList);
  const lookalikes = new Set(items.filter((i) => !required.has(i.id)).map((i) => i.id));
  return {
    required,
    basket: new Set((saved?.basket ?? []).filter((id) => required.has(id))),
    wrong: new Set((saved?.wrong ?? []).filter((id) => lookalikes.has(id))),
    vendorLine: VENDOR_HELLO,
  };
}

// One tap at a stall: a required item goes in or back out; a look-alike is turned away once (so wrong picks = wrong.size).
export function marketBasketReducer(state: MarketBasketState, action: MarketBasketAction): MarketBasketState {
  const { item } = action;
  if (state.wrong.has(item.id)) return state;

  if (!state.required.has(item.id)) {
    return {
      ...state,
      wrong: new Set(state.wrong).add(item.id),
      vendorLine: item.hint ?? VENDOR_WRONG,
    };
  }

  const basket = new Set(state.basket);
  if (basket.has(item.id)) basket.delete(item.id);
  else basket.add(item.id);
  return { ...state, basket };
}

export function rememberBasket(state: MarketBasketState): BasketMemory {
  return { basket: [...state.basket], wrong: [...state.wrong] };
}
