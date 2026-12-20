import { z } from "zod";
import type { ServeResponse, ServeResultResponse } from "@/lib/api/types";
import { getCatalog } from "@/lib/game/catalog";
import { scoreDish, tierName } from "@/lib/game/medals";
import { loadDishScoreInput } from "@/lib/game/scoring";
import { loadOwnedSession } from "@/lib/game/session";
import { errorResponse, forbiddenResponse, invalidInputResponse, isSameOrigin, NO_STORE, readJson, serverError } from "@/lib/http";
import { db } from "@/src/prisma/db";

type Ctx = RouteContext<"/api/cooking-sessions/[id]/serve">;
type Orm = typeof db.orm.public;

const Body = z.object({ garnishIds: z.array(z.string().regex(/^\d{1,18}$/)).max(30) });

// Returns this session's dish and the garnishes the player can choose from.
export async function GET(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;

  try {
    const ownedSession = await loadOwnedSession(id, ["serving"]);
    if ("error" in ownedSession) return ownedSession.error;
    const { session } = ownedSession;

    const [catalog, rows] = await Promise.all([
      getCatalog(),
      db.orm.public.DishGarnish.where({ dishId: session.dishId }).select("id", "name", "position").all(),
    ]);
    const dish = catalog.dishById.get(session.dishId);
    if (!dish) return serverError("cooking-sessions/serve", new Error("session's dish is missing"));
    if (rows.length === 0) return errorResponse("garnish_not_found");

    const garnishes = rows
      .sort((a, b) => a.position - b.position)
      .map((g) => ({ id: String(g.id), name: g.name }));

    const body: ServeResponse = { sessionId: session.id, dish: { id: dish.slug, name: dish.name }, garnishes };
    return Response.json(body, { headers: NO_STORE });
  } catch (error) {
    return serverError("cooking-sessions/serve", error);
  }
}

// Serves the dish: saves the chosen toppings, scores the whole run, closes the session and keeps the player's best medal for the dish.
export async function POST(req: Request, ctx: Ctx) {
  if (!isSameOrigin(req)) return forbiddenResponse();
  const { id } = await ctx.params;

  try {
    const owned = await loadOwnedSession(id, ["serving", "served"], "gameAction");
    if ("error" in owned) return owned.error;
    const { session, playerId } = owned;
    if (session.status === "served") return Response.json(await servedResult(db.orm.public, session, playerId), { headers: NO_STORE });

    const parsed = Body.safeParse(await readJson(req));
    if (!parsed.success) return invalidInputResponse();
    const chosen = [...new Set(parsed.data.garnishIds)];
    const offered = await db.orm.public.DishGarnish.where({ dishId: session.dishId }).select("id").all();
    const offeredIds = new Set(offered.map((g) => String(g.id)));
    if (chosen.some((g) => !offeredIds.has(g))) return invalidInputResponse();

    const result = await db.transaction(async (tx) => {
      const orm = tx.orm.public;
      const locked = await orm.CookingSession.where({ id: session.id, playerId }).select("status").forUpdate().first();
      if (locked?.status === "served") return servedResult(orm, session, playerId);
      if (locked?.status !== "serving") return null;

      await orm.SessionGarnish.createAll(chosen.map((g) => ({ sessionId: session.id, garnishId: BigInt(g) })), { onConflict: "skip" });
      const { score, tierRank } = scoreDish(await loadDishScoreInput(orm, session, chosen.length));
      await orm.CookingSession
        .where({ id: session.id, playerId, status: "serving" })
        .updateAndCount({ status: "served", servedAt: new Date(), score, tierRank });
      if (tierRank !== null) await keepBestMedal(orm, { playerId, dishId: session.dishId, sessionId: session.id, score, tierRank });
      return servedResult(orm, session, playerId);
    });

    if (!result) return errorResponse("wrong_phase");
    return Response.json(result, { headers: NO_STORE });
  } catch (error) {
    return serverError("cooking-sessions/serve", error);
  }
}

// Saves the medal when the player has none for this dish yet, or when this run scored higher than their best.
async function keepBestMedal(orm: Orm, medal: { playerId: bigint; dishId: bigint; sessionId: string; score: number; tierRank: number }) {
  const best = await orm.Medal.where({ playerId: medal.playerId, dishId: medal.dishId }).select("id", "score").forUpdate().first();
  if (!best) {
    await orm.Medal.createAll([medal], { onConflict: "skip" });
    return;
  }
  if (medal.score > best.score) {
    await orm.Medal.where({ id: best.id }).updateAll({ sessionId: medal.sessionId, score: medal.score, tierRank: medal.tierRank, earnedAt: new Date() });
  }
}

// The served run's score, medal and breakdown (recomputed from what was saved), plus the player's best medal on the dish.
async function servedResult(orm: Orm, session: { id: string; dishId: bigint; wrongPicks: number }, playerId: bigint): Promise<ServeResultResponse> {
  const [toppings, best] = await Promise.all([
    orm.SessionGarnish.where({ sessionId: session.id }).select("garnishId").all(),
    orm.Medal.where({ playerId, dishId: session.dishId }).select("tierRank").first(),
  ]);
  const { score, tierRank, breakdown } = scoreDish(await loadDishScoreInput(orm, session, toppings.length));
  return {
    sessionId: session.id,
    status: "served",
    score,
    medal: tierRank === null ? null : tierName(tierRank),
    breakdown,
    bestMedal: best ? tierName(best.tierRank) : null,
  };
}
