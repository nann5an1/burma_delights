import { z } from "zod";
import type { SessionStatusResponse } from "@/lib/api/types";
import { getCatalog } from "@/lib/game/catalog";
import { marketItems } from "@/lib/game/market/basket";
import { loadOwnedSession } from "@/lib/game/session";
import { NO_STORE, errorResponse, forbiddenResponse, invalidInputResponse, isSameOrigin, readJson, serverError } from "@/lib/http";
import { db } from "@/src/prisma/db";

type Ctx = RouteContext<"/api/cooking-sessions/[id]/checkout">;

const Body = z.object({ wrongPicks: z.number().int().min(0) });

// Moves a shopping session into the kitchen: the basket is the dish's required list, and the browser reports its wrong picks.
export async function POST(req: Request, ctx: Ctx) {
  if (!isSameOrigin(req)) return forbiddenResponse();
  const { id } = await ctx.params;

  try {
    const owned = await loadOwnedSession(id, ["shopping", "cooking"], "gameAction");
    if ("error" in owned) return owned.error;
    const { session, playerId } = owned;
    const ok: SessionStatusResponse = { sessionId: session.id, status: "cooking" };
    if (session.status === "cooking") return Response.json(ok, { headers: NO_STORE });

    const parsed = Body.safeParse(await readJson(req));
    if (!parsed.success) return invalidInputResponse();

    const rows = marketItems(await getCatalog(), session.id, session.dishId);
    const lookalikes = rows.filter((r) => !r.isRequired).length;
    if (parsed.data.wrongPicks > lookalikes) return invalidInputResponse();
    const basket = rows.filter((r) => r.isRequired).map((r) => ({ sessionId: session.id, ingredientId: r.id }));

    const moved = await db.transaction(async (tx) => {
      const orm = tx.orm.public;
      const locked = await orm.CookingSession.where({ id: session.id, playerId }).select("status").forUpdate().first();
      if (locked?.status !== "shopping") return locked?.status === "cooking";

      await orm.SessionBasketItem.createAll(basket, { onConflict: "skip" });
      await orm.CookingSession
        .where({ id: session.id, playerId, status: "shopping" })
        .updateAndCount({ status: "cooking", wrongPicks: parsed.data.wrongPicks, stepIdx: 0, timerStartedAt: null });
      return true;
    });

    if (!moved) return errorResponse("wrong_phase");
    return Response.json(ok, { headers: NO_STORE });
  } catch (error) {
    return serverError("cooking-sessions/checkout", error);
  }
}
