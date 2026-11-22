// GET /api/cooking-sessions/{id}/market -> everything the /market screen needs to draw itself.
// Called ONCE when /market?session=<id> opens, and again on refresh or "Try again".
// Taps do NOT call this again: PUT/DELETE return the basket change themselves.
//
// GUIDE FILE: the steps are written as comments. Replace each TODO with code, then delete the hints.
//
// Success: 200 MarketResponse
// Errors:  401 not_signed_in, 404 session_not_found, 409 wrong_phase (not "shopping" any more),
//          500 server_error
//
// Read-only: this route never writes. That's what makes it safe to call any number of times.

import type { BasketState, MarketItem, MarketResponse, MarketStall } from "@/lib/api/types";
import { marketItems } from "@/lib/game/basket";
import { getCatalog } from "@/lib/game/catalog";
import { loadOwnedSession } from "@/lib/game/session";
import { NO_STORE, serverError } from "@/lib/http";
import { db } from "@/src/prisma/db";

// The order the stalls appear in on screen. Same order as the recipe page's shopping list.
const STALL_ORDER: Record<MarketStall, number> = { fish: 0, meat: 1, produce: 2, dry_goods: 3 };

// Next 16: `params` is a Promise. RouteContext<"..."> types it from the folder path.
export async function GET(_req: Request, ctx: RouteContext<"/api/cooking-sessions/[id]/market">) {
  const { id } = await ctx.params;

  try {
    // STEP 1: Signed in + owns this session + session is in "shopping". All in one call.
    //   No same-origin check here: this is a GET (reads only), like /api/me/progress.
      const r = await loadOwnedSession(id, ["shopping"]);
      if ("error" in r) return r.error;
      const { session } = r;
   
    // STEPS 2-4: the dish and what its market sells come from the in-memory catalogue (no query);
    //   the basket is per-player, so it always comes from the database. Both run together.
      const [catalog, basketRows] = await Promise.all([
        getCatalog(),
        db.orm.public.SessionBasketItem.where({ sessionId: session.id }).select("ingredientId").all(),
      ]);
      const dish = catalog.dishById.get(session.dishId);
      // The FK guarantees the dish exists; a missing one means the catalogue is out of step.
      if (!dish) return serverError("cooking-sessions/market", new Error("session's dish is missing"));

      // Everything for sale: the dish's own rows (required + hand-written look-alikes) plus this
      // session's auto-picked look-alikes (at most one per stall, the same on every refresh).
      const rows = marketItems(catalog, session.id, session.dishId);
      const inBasket = new Set(basketRows.map((b) => b.ingredientId));

    // STEP 5: BasketState. Same rules as basketState() in lib/game/basket.ts, which PUT and DELETE use:
    //   - needed:      the dish's REQUIRED ingredients
    //   - basketCount: every basket row (PUT only ever inserts required items)
    //   - complete:    === not >=, so a broken count can't let the player through
    const needed = rows.filter((row) => row.isRequired).length;
    const basketCount = inBasket.size;
    const basket: BasketState = {
      basketCount,
      needed,
      complete: basketCount === needed,
      wrongPicks: session.wrongPicks,
    };

    // STEP 6: The items the market shows. Only the public fields: isRequired never leaves the server,
    //   or the response would tell the player which items are look-alikes.
    const items: MarketItem[] = rows
      .map((row) => ({
        id: row.slug,
        name: row.name,
        stall: row.stall,
        swatch: row.swatch,
        inBasket: inBasket.has(row.id),
      }))
      // Stall by stall, then by name: the same order on every refresh, and it reveals nothing.
      // (Ordering by row id would put required items first, since the seed inserts them first.)
      .sort((a, b) => STALL_ORDER[a.stall] - STALL_ORDER[b.stall] || a.name.localeCompare(b.name));

    // The shopping list: required items only, in the same stall order as the recipe page.
    // (`items` is already sorted that way, so filtering it keeps the order.)
    const required = new Set(rows.filter((row) => row.isRequired).map((row) => row.slug));
    const shoppingList = items.filter((item) => required.has(item.id)).map((item) => item.id);

    // STEP 7: Respond.
      return Response.json(
              { sessionId: session.id, status: "shopping", dish: { id: dish.slug, name: dish.name },
                items, shoppingList, basket } satisfies MarketResponse,
              { headers: NO_STORE },
            );

  } catch (error) {
    return serverError("cooking-sessions/market", error);
  }
}

