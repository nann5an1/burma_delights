import { z } from "zod";
import type { BasketResponse } from "@/lib/api/types";
import { basketState, findMarketItem, type MarketItemRule } from "@/lib/game/market/basket";
import { loadOwnedSession } from "@/lib/game/session";
import { NO_STORE, errorResponse, forbiddenResponse, isSameOrigin, serverError } from "@/lib/http";
import { db } from "@/src/prisma/db";

type Ctx = RouteContext<"/api/cooking-sessions/[id]/basket/items/[ingredientId]">;

const Slug = z.string().trim().toLowerCase().regex(/^[a-z0-9-]{1,64}$/);

class LeftShopping extends Error {}

type Session = { id: string; dishId: bigint; wrongPicks: number };

type Tap = { error: Response } | { session: Session; playerId: bigint; item: MarketItemRule };

async function loadTap(req: Request, ctx: Ctx): Promise<Tap> {
  if (!isSameOrigin(req)) return { error: forbiddenResponse() };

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

function stillShopping(orm: typeof db.orm.public, session: Session, playerId: bigint) {
  return orm.CookingSession.where({ id: session.id, playerId, status: "shopping" });
}

// Adds an ingredient to the basket; a look-alike counts as a wrong pick instead.
export async function PUT(req: Request, ctx: Ctx) {
  try {
    const tap = await loadTap(req, ctx);
    if ("error" in tap) return tap.error;
    const { session, playerId, item } = tap;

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

async function countWrongPick(orm: typeof db.orm.public, session: Session, playerId: bigint, item: MarketItemRule) {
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

// Removes an ingredient from the basket.
export async function DELETE(req: Request, ctx: Ctx) {
  try {
    const tap = await loadTap(req, ctx);
    if ("error" in tap) return tap.error;
    const { session, playerId, item } = tap;

    const result = await db.transaction(async (tx) => {
      const orm = tx.orm.public;
      if ((await stillShopping(orm, session, playerId).select("id").first()) === null) throw new LeftShopping();

      await orm.SessionBasketItem.where({ sessionId: session.id, ingredientId: item.ingredientId }).delete();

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
