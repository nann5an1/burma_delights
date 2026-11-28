"use client";

import { JourneyTrail } from "@/components/navigation/JourneyTrail";
import { CharacterNote } from "@/components/paper/CharacterNote";
import type { MarketResponse } from "@/lib/api/types";
import { MARKET_STALLS } from "@/lib/game/market/stalls";
import { STALL_LEFT } from "./layout";
import { MarketItemButton } from "./MarketItemButton";
import { ShoppingList } from "./ShoppingList";
import { Stall } from "./Stall";
import { useMarketBasket } from "./useMarketBasket";

// One market visit: the three stalls, the vendor's remarks and the shopping list.
export function MarketScene({ market }: { market: MarketResponse }) {
  const { items, byId, wrong, pending, vendorLine, tapError, basket, tapItem } = useMarketBasket(market);

  return (
    <>
      <JourneyTrail current="market" links={{ book: { href: `/recipe/ingredient-list?dish=${encodeURIComponent(market.dish.id)}` } }} />
      <h1 className="sr-only">Market: shopping for {market.dish.name}</h1>

      {MARKET_STALLS.map((stall, index) => {
        const goods = items.filter((i) => stall.sells.includes(i.stall));
        if (goods.length === 0) return null;
        return (
          <Stall
            key={stall.key}
            label={stall.label}
            left={STALL_LEFT[index]}
            goods={goods}
            renderItem={(item) => <MarketItemButton item={item} wrong={wrong.has(item.id)} busy={pending.has(item.id)} onTap={tapItem} />}
          />
        );
      })}

      <CharacterNote who="Daw Hla, the vendor" live style={{ position: "absolute", left: 250, top: 630, width: 330, transform: "rotate(-1deg)", fontSize: 20 }}>
        {vendorLine}
      </CharacterNote>

      <ShoppingList
        dishName={market.dish.name}
        list={market.shoppingList.flatMap((id) => {
          const item = byId.get(id);
          return item ? [item] : [];
        })}
        basket={basket}
        left={basket.needed - basket.basketCount}
        tapError={tapError}
        kitchenHref={`/kitchen?session=${encodeURIComponent(market.sessionId)}&dish=${encodeURIComponent(market.dish.id)}`}
      />
    </>
  );
}
