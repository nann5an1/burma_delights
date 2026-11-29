"use client";

import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { SIGNED_OUT_CODES, getJson, sessionApi, type ApiResult } from "@/lib/api/client";
import type { CookingSessionResponse } from "@/lib/api/types";
import { cookHref, phaseForStatus, type CookPhase } from "@/lib/routes";
import { CookMessage } from "./CookMessage";

const PHASES: readonly CookPhase[] = ["market", "kitchen", "serve"];

const CookSessionContext = createContext<string | null>(null);

// The session id of the /cook/[sessionId] screen this component is under.
export function useCookSessionId(): string {
  const sessionId = useContext(CookSessionContext);
  if (!sessionId) throw new Error("useCookSessionId is only available under /cook/[sessionId]");
  return sessionId;
}

type Checked = { key: string; result: ApiResult<CookingSessionResponse> };

// Renders the page hidden while it checks the session's phase, then shows it, notes that an earlier phase is done, or sends the player ahead to the right screen.
export function CookSessionGate({ children }: { children: ReactNode }) {
  const { sessionId } = useParams<{ sessionId: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const phase = PHASES.find((p) => pathname.endsWith(`/${p}`)) ?? null;
  const key = `${sessionId}:${phase ?? ""}`;
  const [checked, setChecked] = useState<Checked | null>(null);

  // Forget the last check when Next hides this screen, so coming Back re-checks the phase before showing anything.
  useLayoutEffect(() => () => setChecked(null), []);

  useEffect(() => {
    let cancelled = false;
    getJson<CookingSessionResponse>(sessionApi.statusPath(sessionId)).then((result) => {
      if (!cancelled) setChecked({ key, result });
    });
    return () => {
      cancelled = true;
    };
  }, [key, sessionId]);

  const result = checked?.key === key ? checked.result : null;
  const target = result?.ok ? phaseForStatus(result.data.status) : undefined;
  const signedOut = result !== null && !result.ok && SIGNED_OUT_CODES.has(result.error.code);
  const current = target !== undefined && target !== null ? target : null;
  const done = current !== null && phase !== null && PHASES.indexOf(phase) < PHASES.indexOf(current);
  const elsewhere = current !== null && current !== phase && !done;

  useEffect(() => {
    if (signedOut) router.replace("/login");
    else if (elsewhere && current) router.replace(cookHref(sessionId, current));
  }, [signedOut, elsewhere, current, sessionId, router]);

  if (result && !result.ok && !signedOut) return <CookMessage text={result.error.message} />;
  if (result?.ok && target === null) {
    const text = result.data.status === "served"
      ? `This ${result.data.dish.name} has already been served. Pick a dish to cook again!`
      : `This ${result.data.dish.name} was put aside. Pick a dish to start again.`;
    return <CookMessage text={text} />;
  }
  if (result?.ok && done && current) {
    const dish = result.data.dish.name;
    const text = phase === "market"
      ? `Your basket for the ${dish} is already packed and waiting in the kitchen.`
      : `The ${dish} is already cooked and waiting at the serve table.`;
    const action = (
      <Link href={cookHref(sessionId, current)} className="tag">
        {current === "kitchen" ? "Back to the kitchen" : "To the serve table"}
      </Link>
    );
    return <CookMessage text={text} action={action} />;
  }

  const confirmed = result?.ok === true && !elsewhere;
  return (
    <CookSessionContext value={sessionId}>
      <div hidden={!confirmed}>{children}</div>
    </CookSessionContext>
  );
}
