import type { CookingSessionResponse } from "@/lib/api/types";
import { getCatalog } from "@/lib/game/catalog";
import { loadOwnedSession } from "@/lib/game/session";
import { NO_STORE, serverError } from "@/lib/http";

// Returns which phase the player's session is in, so the /cook screens can send them to the right one.
export async function GET(_req: Request, ctx: RouteContext<"/api/cooking-sessions/[id]">) {
  const { id } = await ctx.params;

  try {
    const owned = await loadOwnedSession(id, ["shopping", "cooking", "serving", "served", "abandoned"]);
    if ("error" in owned) return owned.error;
    const { session } = owned;

    const dish = (await getCatalog()).dishById.get(session.dishId);
    if (!dish) return serverError("cooking-sessions/status", new Error("session's dish is missing"));

    const body: CookingSessionResponse = { sessionId: session.id, status: session.status, dish: { id: dish.slug, name: dish.name } };
    return Response.json(body, { headers: NO_STORE });
  } catch (error) {
    return serverError("cooking-sessions/status", error);
  }
}
