"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SIGNED_OUT_CODES, sessionApi } from "@/lib/api/client";

// Starts the cooking session and walks to the market, or explains why not.
export function GoToMarket({ dishId, stepCount }: { dishId: string; stepCount: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function startSessionAndGoToMarket() {
    setBusy(true);
    setMessage(null);
    const res = await sessionApi.startSession(dishId);

    if (res.ok) {
      if (res.data.status === "shopping") {
        router.push(`/market?session=${encodeURIComponent(res.data.sessionId)}`);
        return;
      }
      setMessage("You've already done the shopping for this dish. The kitchen opens soon.");
    } else if (SIGNED_OUT_CODES.has(res.error.code)) {
      router.replace("/login");
      return;
    } else {
      setMessage(res.error.message);
    }
    setBusy(false);
  }

  return (
    <>
      <button
        type="button"
        className="tag"
        onClick={startSessionAndGoToMarket}
        disabled={busy}
        aria-describedby={message ? "market-message" : undefined}
        style={{ transform: "rotate(-1.5deg)" }}
      >
        {busy ? "Walking to the market…" : "Go to the market"}
      </button>
      <span style={{ fontSize: 17, color: "var(--bd-ink-soft)" }}>{stepCount} {stepCount === 1 ? "step" : "steps"}</span>
      {message && (
        <p id="market-message" role="alert" className="form-error" style={{ margin: 0, flexBasis: "100%", fontSize: 17 }}>
          {message}
        </p>
      )}
    </>
  );
}
