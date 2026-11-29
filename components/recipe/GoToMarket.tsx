"use client";

import { useRouter } from "next/navigation";
import { useCallback, useLayoutEffect, useState } from "react";
import { SIGNED_OUT_CODES, sessionApi } from "@/lib/api/client";
import { cookHref } from "@/lib/routes";
import { SwitchDishToast } from "./SwitchDishToast";

// Starts (or resumes) the cooking session and walks to its current phase, or explains why not.
export function GoToMarket({ dishId, dishName, stepCount, resumeSessionId }: {
  dishId: string;
  dishName: string;
  stepCount: number;
  resumeSessionId: string | null;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [askToSwitch, setAskToSwitch] = useState(false);

  // Next keeps this page alive but hidden after leaving it; clear the pressed button and the switch toast so Back shows a fresh page.
  useLayoutEffect(() => () => {
    setBusy(false);
    setMessage(null);
    setAskToSwitch(false);
  }, []);

  async function startSessionAndGoToMarket(restart: boolean) {
    setBusy(true);
    if (resumeSessionId && !restart) {
      router.push(cookHref(resumeSessionId));
      return;
    }
    setMessage(null);
    const res = await sessionApi.startSession(dishId, restart);

    if (res.ok) {
      router.push(cookHref(res.data.sessionId));
      return;
    } else if (SIGNED_OUT_CODES.has(res.error.code)) {
      router.replace("/login");
      return;
    } else if (res.error.code === "session_active" && !restart) {
      setAskToSwitch(true);
      setBusy(false);
      return;
    } else {
      setMessage(res.error.message);
    }
    setAskToSwitch(false);
    setBusy(false);
  }

  const keepOtherDish = useCallback(() => setAskToSwitch(false), []);

  return (
    <>
      <button
        type="button"
        className="tag"
        onClick={() => startSessionAndGoToMarket(false)}
        disabled={busy || askToSwitch}
        aria-describedby={message ? "market-message" : undefined}
        style={{ transform: "rotate(-1.5deg)" }}
      >
        {resumeSessionId
          ? (busy ? "Heading back…" : "Continue cooking")
          : (busy && !askToSwitch ? "Walking to the market…" : "Go to the market")}
      </button>
      <span style={{ fontSize: 17, color: "var(--bd-ink-soft)" }}>{stepCount} {stepCount === 1 ? "step" : "steps"}</span>
      {message && (
        <p id="market-message" role="alert" className="form-error" style={{ margin: 0, flexBasis: "100%", fontSize: 17 }}>
          {message}
        </p>
      )}
      {askToSwitch && (
        <SwitchDishToast
          dishName={dishName}
          busy={busy}
          onRestart={() => startSessionAndGoToMarket(true)}
          onKeep={keepOtherDish}
        />
      )}
    </>
  );
}
