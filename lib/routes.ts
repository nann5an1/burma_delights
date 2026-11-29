import type { CookingSessionStatus } from "@/lib/api/types";

export type CookPhase = "market" | "kitchen" | "serve";

export const DISH_LIST_HREF = "/recipe/choice";

export const recipeHref = (dishSlug: string) => `/recipe/${encodeURIComponent(dishSlug)}`;

// The screen for one phase of a cooking session; with no phase, /cook/<id> forwards to wherever the session is.
export const cookHref = (sessionId: string, phase?: CookPhase) =>
  `/cook/${encodeURIComponent(sessionId)}${phase ? `/${phase}` : ""}`;

const PHASE_FOR_STATUS: Partial<Record<CookingSessionStatus, CookPhase>> = { shopping: "market", cooking: "kitchen", serving: "serve" };

// The phase screen a session belongs on, or null once it is served or abandoned.
export function phaseForStatus(status: CookingSessionStatus): CookPhase | null {
  return PHASE_FOR_STATUS[status] ?? null;
}
