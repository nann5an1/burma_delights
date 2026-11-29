"use client";

import type { CSSProperties } from "react";
import { SignOutCorner } from "@/components/auth/SignOutCorner";
import { BackToBook } from "@/components/book/BackToBook";
import { useCookSessionId } from "@/components/cook/CookSessionGate";
import { DataResponse } from "@/components/data/DataResponse";
import { useDataResponse } from "@/components/data/useDataResponse";
import { KitchenScene } from "@/components/kitchen/KitchenScene";
import { KITCHEN_CSS } from "@/components/kitchen/kitchenCss";
import { PaperOverlay } from "@/components/paper/PaperFilters";
import { KitchenBackdrop } from "@/components/scenes/KitchenBackdrop";
import { Stage } from "@/components/stage/Stage";
import { sessionApi } from "@/lib/api/client";
import type { KitchenResponse } from "@/lib/api/types";

const MESSAGE_SPOT: CSSProperties = { position: "absolute", left: 60, top: 270, width: 560, padding: "18px 22px", boxSizing: "border-box", isolation: "isolate" };

// Kitchen screen where the player chops and cooks the dish step by step, from this session's basket and the dish's steps.
export default function KitchenPage() {
  return (
    <Stage>
      <style>{KITCHEN_CSS}</style>
      <KitchenForSession />
      <PaperOverlay vignette="radial-gradient(ellipse at 50% 45%, rgba(251,227,176,0.3), rgba(60,36,20,0.32) 100%)" />
    </Stage>
  );
}

function KitchenForSession() {
  const sessionId = useCookSessionId();
  const { state, retry } = useDataResponse<KitchenResponse>(sessionApi.kitchenPath(sessionId));

  if (state.kind !== "ready") {
    return (
      <>
        <KitchenBackdrop />
        <DataResponse
          state={state}
          retry={retry}
          style={MESSAGE_SPOT}
          loading={<p style={{ margin: 0, fontSize: 21 }}>Auntie is laying out your basket…</p>}
          errorActions={() => <BackToBook />}
        >
          {() => null}
        </DataResponse>
        <SignOutCorner />
      </>
    );
  }

  return <KitchenScene key={state.data.sessionId} kitchen={state.data} />;
}
