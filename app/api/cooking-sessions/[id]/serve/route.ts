import type { ServeResponse } from "@/lib/api/types";
import { getCatalog } from "@/lib/game/catalog";
import { loadOwnedSession } from "@/lib/game/session";
import { errorResponse, NO_STORE, serverError } from "@/lib/http";
import { db } from "@/src/prisma/db";

// Returns this session's dish and the garnishes the player can choose from.
export async function GET(_req: Request, ctx: RouteContext<"/api/cooking-sessions/[id]/serve">) {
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
