// PUT    /api/cooking-sessions/{id}/basket/items/{ingredientId} -> the player picks an ingredient
// DELETE /api/cooking-sessions/{id}/basket/items/{ingredientId} -> the player puts one back
// {ingredientId} is the ingredient SLUG, e.g. "catfish" (the same id the market sent).
//
// Success: 200 BasketResponse (both methods, same shape, so the page handles every tap the same way)
// Errors:  403 forbidden (not same origin), 401 not_signed_in, 404 session_not_found,
//          404 ingredient_not_found, 409 wrong_phase, 500 server_error
//
// Both are IDEMPOTENT: sending the same request twice leaves the same result.
//   PUT an item already in the basket       -> still in the basket, 200.
//   DELETE an item that isn't in the basket -> still not in it, 200.
// That makes double-taps and network retries harmless.
//
// A WRONG PICK IS NOT AN ERROR. It's a normal game result: 200 with accepted: false.
// (4xx would send it down DataResponse's error path and show the "something went wrong" UI.)

import { z } from "zod";
import type { BasketResponse } from "@/lib/api/types";
import { basketState, findMarketItem, type MarketItemRule } from "@/lib/game/basket";
import { loadOwnedSession } from "@/lib/game/session";
import { NO_STORE, errorResponse, forbidden, isSameOrigin, serverError } from "@/lib/http";
import { db } from "@/src/prisma/db";

type Ctx = RouteContext<"/api/cooking-sessions/[id]/basket/items/[ingredientId]">;

// Same slug rule as everywhere else. A bad slug is simply an ingredient that isn't sold here.
const Slug = z.string().trim().toLowerCase().regex(/^[a-z0-9-]{1,64}$/);

// Thrown inside a transaction when the session stopped being "shopping" between loadOwnedSession and
// the write (e.g. another tab went to the kitchen). Throwing rolls the transaction back; the catch
// turns it into wrong_phase. A tiny class so the catch can tell it apart from real errors.
class LeftShopping extends Error {}

type Session = { id: string; dishId: bigint; wrongPicks: number };

/**
 * Steps 1-3, shared by PUT and DELETE: same origin, signed in + owns the session + still shopping,
 * and the ingredient is sold in THIS dish's market. Returns the Response to send, or what the write needs.
 */
type Tap = { error: Response } | { session: Session; playerId: bigint; item: MarketItemRule };

async function loadTap(req: Request, ctx: Ctx): Promise<Tap> {
  if (!isSameOrigin(req)) return { error: forbidden() };

  const { id, ingredientId } = await ctx.params;
  const r = await loadOwnedSession(id, ["shopping"]);
  if (r.error) return { error: r.error };
  const { session, playerId } = r;

  const slug = Slug.safeParse(ingredientId);
  if (!slug.success) return { error: errorResponse("ingredient_not_found") };

  const item = await findMarketItem(session.id, session.dishId, slug.data);
  if (!item) return { error: errorResponse("ingredient_not_found") };

  return { session, playerId, item };
}

/** "This session, but only while it's still mine AND still shopping." Used before every write. */
function stillShopping(orm: typeof db.orm.public, session: Session, playerId: bigint) {
  return orm.CookingSession.where({ id: session.id, playerId, status: "shopping" });
}

export async function PUT(req: Request, ctx: Ctx) {
  try {
    const tap = await loadTap(req, ctx);
    if ("error" in tap) return tap.error;
    const { session, playerId, item } = tap;

    // The write and the new basket state in ONE transaction, so the counts include this tap.
    const result = await db.transaction(async (tx) => {
      const orm = tx.orm.public;
      return item.isRequired
        ? addToBasket(orm, session, playerId, item)
        : countWrongPick(orm, session, playerId, item);
    });

    return Response.json(result, { headers: NO_STORE });
  } catch (error) {
    if (error instanceof LeftShopping) return errorResponse("wrong_phase");
    return serverError("cooking-sessions/basket:put", error);
  }
}

/** A look-alike: count the mistake, DON'T add it to the basket. */
async function countWrongPick(orm: typeof db.orm.public, session: Session, playerId: bigint, item: MarketItemRule) {
  // The ORM's update takes plain values (no "wrongPicks + 1"), so read, then write.
  // Known limit (fine for a single-player game): two look-alike taps at the very same instant could
  // both read the same number. The page disables an item while its request is in flight.
  const current = await stillShopping(orm, session, playerId).select("wrongPicks").first();
  if (!current) throw new LeftShopping();

  const wrongPicks = current.wrongPicks + 1;
  await stillShopping(orm, session, playerId).updateAndCount({ wrongPicks });

  return {
    ...(await basketState(session.id, session.dishId, wrongPicks, orm)),
    ingredientId: item.slug,
    accepted: false,
    inBasket: false,
    hint: item.wrongPickHint,
  } satisfies BasketResponse;
}

/** A required item: add it. Already there? onConflict "skip" makes the insert a no-op (idempotent). */
async function addToBasket(orm: typeof db.orm.public, session: Session, playerId: bigint, item: MarketItemRule) {
  if ((await stillShopping(orm, session, playerId).select("id").first()) === null) throw new LeftShopping();

  await orm.SessionBasketItem.createAll(
    [{ sessionId: session.id, ingredientId: item.ingredientId }],
    { onConflict: "skip" },
  );

  return {
    ...(await basketState(session.id, session.dishId, session.wrongPicks, orm)),
    ingredientId: item.slug,
    accepted: true,
    inBasket: true,
    hint: null,
  } satisfies BasketResponse;
}

export async function DELETE(req: Request, ctx: Ctx) {
  try {
    const tap = await loadTap(req, ctx);
    if ("error" in tap) return tap.error;
    const { session, playerId, item } = tap;

    const result = await db.transaction(async (tx) => {
      const orm = tx.orm.public;
      if ((await stillShopping(orm, session, playerId).select("id").first()) === null) throw new LeftShopping();

      // Both key columns in the WHERE = exactly one row, so it's .delete() (not .deleteAll()).
      // Not in the basket? It deletes nothing. Fine: still 200 (idempotent).
      await orm.SessionBasketItem.where({ sessionId: session.id, ingredientId: item.ingredientId }).delete();

      // wrongPicks is NOT touched: look-alikes never enter the basket, so DELETE only ever removes
      // correct items, and putting one back isn't a mistake.
      return {
        ...(await basketState(session.id, session.dishId, session.wrongPicks, orm)),
        ingredientId: item.slug,
        accepted: true,
        inBasket: false,
        hint: null,
      } satisfies BasketResponse;
    });

    return Response.json(result, { headers: NO_STORE });
  } catch (error) {
    if (error instanceof LeftShopping) return errorResponse("wrong_phase");
    return serverError("cooking-sessions/basket:delete", error);
  }
}
