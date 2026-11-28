import type { BasketState, MarketItem, MarketResponse, MarketStall } from "@/lib/api/types";
import { marketItems } from "@/lib/game/market/basket";
import { getCatalog } from "@/lib/game/catalog";
import { loadOwnedSession } from "@/lib/game/session";
import { NO_STORE, serverError } from "@/lib/http";
import { db } from "@/src/prisma/db";

const STALL_ORDER: Record<MarketStall, number> = { fish: 0, meat: 1, produce: 2, dry_goods: 3 };

// Returns this session's market stalls, shopping list and basket.
export async function GET(_req: Request, ctx: RouteContext<"/api/cooking-sessions/[id]/market">) {
  const { id } = await ctx.params;

  try {
      const r = await loadOwnedSession(id, ["shopping"]);
      if ("error" in r) return r.error;
      const { session } = r;

      const [catalog, basketRows] = await Promise.all([
        getCatalog(),
        db.orm.public.SessionBasketItem.where({ sessionId: session.id }).select("ingredientId").all(),
      ]);
      const dish = catalog.dishById.get(session.dishId);
      if (!dish) return serverError("cooking-sessions/market", new Error("session's dish is missing"));

      const rows = marketItems(catalog, session.id, session.dishId);
      const inBasket = new Set(basketRows.map((b) => b.ingredientId));

    const needed = rows.filter((row) => row.isRequired).length;
    const basketCount = inBasket.size;
    const basket: BasketState = {
      basketCount,
      needed,
      complete: basketCount === needed,
      wrongPicks: session.wrongPicks,
    };

    const items: MarketItem[] = rows
      .map((row) => ({
        id: row.slug,
        name: row.name,
        stall: row.stall,
        swatch: row.swatch,
        inBasket: inBasket.has(row.id),
      }))
      .sort((a, b) => STALL_ORDER[a.stall] - STALL_ORDER[b.stall] || a.name.localeCompare(b.name));

    const required = new Set(rows.filter((row) => row.isRequired).map((row) => row.slug));
    const shoppingList = items.filter((item) => required.has(item.id)).map((item) => item.id);

      return Response.json(
              { sessionId: session.id, status: "shopping", dish: { id: dish.slug, name: dish.name },
                items, shoppingList, basket } satisfies MarketResponse,
              { headers: NO_STORE },
            );

  } catch (error) {
    return serverError("cooking-sessions/market", error);
  }
}
