"use client";

import { JourneyTrail } from "@/components/navigation/JourneyTrail";
import { useAdvanceSession } from "@/components/navigation/useAdvanceSession";
import { CharacterNote } from "@/components/paper/CharacterNote";
import { sessionApi } from "@/lib/api/client";
import type { MarketResponse } from "@/lib/api/types";
import { cookHref, recipeHref } from "@/lib/routes";
import { MARKET_STALLS } from "@/lib/game/market/stalls";
import { STALL_LEFT } from "./layout";
import { MarketItemButton } from "./MarketItemButton";
import { ShoppingList } from "./ShoppingList";
import { Stall } from "./Stall";
import { useMarketBasket } from "./useMarketBasket";

// One market visit: the three stalls, the vendor's remarks and the shopping list.
export function MarketScene({ market }: { market: MarketResponse }) {
  const { items, byId, wrong, vendorLine, basket, tapItem, forgetBasket } = useMarketBasket(market);
  const kitchenHref = cookHref(market.sessionId, "kitchen");
  const checkout = useAdvanceSession(() => sessionApi.checkoutBasket(market.sessionId, basket.wrongPicks), kitchenHref);

  return (
    <>
      <JourneyTrail current="market" links={{ book: { href: recipeHref(market.dish.id) } }} />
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
            renderItem={(item) => <MarketItemButton item={item} wrong={wrong.has(item.id)} onTap={tapItem} />}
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
        kitchen={{ moving: checkout.moving, error: checkout.error, goToKitchen: () => checkout.advanceToNextPhase(forgetBasket) }}
      />
    </>
  );
}
