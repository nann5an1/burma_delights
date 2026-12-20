import { z } from "zod";
import type { SessionStatusResponse } from "@/lib/api/types";
import { stationOf } from "@/lib/game/kitchen/rules";
import { loadOwnedSession } from "@/lib/game/session";
import { NO_STORE, errorResponse, forbiddenResponse, invalidInputResponse, isSameOrigin, readJson, serverError } from "@/lib/http";
import { db } from "@/src/prisma/db";

type Ctx = RouteContext<"/api/cooking-sessions/[id]/finish-cooking">;

const EpochMs = z.number().int().positive().max(8.64e15);
const Body = z.object({
  steps: z
    .array(z.object({ stepId: z.string().regex(/^\d{1,18}$/), startedAt: EpochMs, completedAt: EpochMs, onTime: z.boolean(), mistakes: z.number().int().min(0).max(100) }))
    .max(50),
});

// Moves a cooking session to the serve table, saving the kitchen's result for every step of the dish (the medal is scored from these).
export async function POST(req: Request, ctx: Ctx) {
  if (!isSameOrigin(req)) return forbiddenResponse();
  const { id } = await ctx.params;

  try {
    const owned = await loadOwnedSession(id, ["cooking", "serving"], "gameAction");
    if ("error" in owned) return owned.error;
    const { session, playerId } = owned;
    const ok: SessionStatusResponse = { sessionId: session.id, status: "serving" };
    if (session.status === "serving") return Response.json(ok, { headers: NO_STORE });

    const parsed = Body.safeParse(await readJson(req));
    if (!parsed.success) return invalidInputResponse();
    const reported = new Map(parsed.data.steps.map((s) => [s.stepId, s]));
    if (reported.size !== parsed.data.steps.length) return invalidInputResponse();

    const steps = await db.orm.public.DishStep.where({ dishId: session.dishId }).select("id", "tool", "durationSeconds").all();
    if (steps.length !== reported.size) return errorResponse("steps_incomplete");
    const paired = steps.map((step) => ({ step, result: reported.get(String(step.id)) }));
    if (paired.some(({ result }) => !result)) return errorResponse("steps_incomplete");
    if (paired.some(({ result }) => result && result.completedAt < result.startedAt)) return invalidInputResponse();
    const rows = paired.flatMap(({ step, result }) => (result ? [{
      sessionId: session.id,
      stepId: step.id,
      startedAt: new Date(result.startedAt),
      completedAt: new Date(result.completedAt),
      // Only timed steps can miss their window, and only stove steps can have the wrong ingredients.
      onTime: step.durationSeconds === null || result.onTime,
      mistakes: stationOf(step.tool) === "stove" ? result.mistakes : 0,
    }] : []));

    const moved = await db.transaction(async (tx) => {
      const orm = tx.orm.public;
      const locked = await orm.CookingSession.where({ id: session.id, playerId }).select("status").forUpdate().first();
      if (locked?.status !== "cooking") return locked?.status === "serving";

      await orm.SessionStepResult.createAll(rows, { onConflict: "skip" });
      await orm.CookingSession
        .where({ id: session.id, playerId, status: "cooking" })
        .updateAndCount({ status: "serving", stepIdx: rows.length, timerStartedAt: null });
      return true;
    });

    if (!moved) return errorResponse("wrong_phase");
    return Response.json(ok, { headers: NO_STORE });
  } catch (error) {
    return serverError("cooking-sessions/finish-cooking", error);
  }
}
