"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, type CSSProperties } from "react";
import { SignOutCorner } from "@/components/auth/SignOutCorner";
import { BackToBook } from "@/components/book/BackToBook";
import { DataResponse } from "@/components/data/DataResponse";
import { useDataResponse } from "@/components/data/useDataResponse";
import { MARKET_CSS } from "@/components/market/marketCss";
import { MarketScene } from "@/components/market/MarketScene";
import { PaperOverlay } from "@/components/paper/PaperFilters";
import { MarketBackdrop } from "@/components/scenes/MarketBackdrop";
import { Stage } from "@/components/stage/Stage";
import { sessionApi } from "@/lib/api/client";
import type { MarketResponse } from "@/lib/api/types";

const MESSAGE_SPOT: CSSProperties = { position: "absolute", left: 60, top: 230, width: 760, isolation: "isolate" };

// Market screen where the player shops for the dish's ingredients.
export default function MarketPage() {
  return (
    <Stage>
      <style>{MARKET_CSS}</style>
      <MarketBackdrop />
      <Suspense fallback={null}>
        <MarketForSession />
      </Suspense>
      <SignOutCorner />
      <PaperOverlay vignette="radial-gradient(ellipse at 30% 20%, rgba(251,227,176,0.35), rgba(122,62,37,0.22) 100%)" />
    </Stage>
  );
}

function MarketForSession() {
  const sessionId = useSearchParams().get("session");
  const { state, retry } = useDataResponse<MarketResponse>(sessionId ? sessionApi.marketPath(sessionId) : null);

  if (!sessionId) {
    return (
      <div role="alert" style={{ ...MESSAGE_SPOT, display: "flex", flexDirection: "column", gap: 14, alignItems: "flex-start" }}>
        <p className="form-error" style={{ fontSize: 21 }}>We couldn&apos;t find that cooking game. Please start again from the recipe book.</p>
        <BackToBook />
      </div>
    );
  }

  return (
    <DataResponse
      state={state}
      retry={retry}
      style={MESSAGE_SPOT}
      loading={<p style={{ margin: 0, fontSize: 21 }}>Daw Hla is setting out her stall…</p>}
      errorActions={() => <BackToBook />}
    >
      {(market) => <MarketScene key={market.sessionId} market={market} />}
    </DataResponse>
  );
}
