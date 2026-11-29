import type { SessionStatusResponse } from "@/lib/api/types";
import { loadOwnedSession } from "@/lib/game/session";
import { NO_STORE, forbiddenResponse, isSameOrigin, serverError } from "@/lib/http";
import { db } from "@/src/prisma/db";

type Ctx = RouteContext<"/api/cooking-sessions/[id]/finish-cooking">;

// Moves a cooking session to the serve table (the steps check is added once step results are saved).
export async function POST(req: Request, ctx: Ctx) {
  if (!isSameOrigin(req)) return forbiddenResponse();
  const { id } = await ctx.params;

  try {
    const owned = await loadOwnedSession(id, ["cooking", "serving"]);
    if ("error" in owned) return owned.error;
    const { session, playerId } = owned;
    const ok: SessionStatusResponse = { sessionId: session.id, status: "serving" };
    if (session.status === "serving") return Response.json(ok, { headers: NO_STORE });

    const moved = await db.orm.public.CookingSession
      .where({ id: session.id, playerId, status: "cooking" })
      .updateAndCount({ status: "serving", timerStartedAt: null });

    if (moved === 0) {
      const now = await loadOwnedSession(id, ["serving"]);
      if ("error" in now) return now.error;
    }
    return Response.json(ok, { headers: NO_STORE });
  } catch (error) {
    return serverError("cooking-sessions/finish-cooking", error);
  }
}
