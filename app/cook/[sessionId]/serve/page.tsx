"use client";

import type { CSSProperties } from "react";
import { BackToBook } from "@/components/book/BackToBook";
import { useCookSessionId } from "@/components/cook/CookSessionGate";
import { DataResponse } from "@/components/data/DataResponse";
import { useDataResponse } from "@/components/data/useDataResponse";
import { PaperOverlay } from "@/components/paper/PaperFilters";
import { ServeBackdrop } from "@/components/scenes/ServeBackdrop";
import { SERVE_CSS } from "@/components/serve/serveCss";
import { ServeScene } from "@/components/serve/ServeScene";
import { Stage } from "@/components/stage/Stage";
import { sessionApi } from "@/lib/api/client";
import type { ServeResponse } from "@/lib/api/types";

const MESSAGE_SPOT: CSSProperties = { position: "absolute", left: 60, top: 230, width: 620, isolation: "isolate" };

// Serve table screen where the player tops the finished dish and hands it over.
export default function ServePage() {
  return (
    <Stage>
      <style>{SERVE_CSS}</style>
      <ServeBackdrop />
      <ServeForSession />
      <PaperOverlay vignette="radial-gradient(ellipse at 55% 35%, rgba(251,227,176,0.35), rgba(90,58,34,0.25) 100%)" />
    </Stage>
  );
}

function ServeForSession() {
  const sessionId = useCookSessionId();
  const { state, retry } = useDataResponse<ServeResponse>(sessionApi.servePath(sessionId));

  return (
    <DataResponse
      state={state}
      retry={retry}
      style={MESSAGE_SPOT}
      loading={<p style={{ margin: 0, fontSize: 21 }}>Ko Aung is pulling up a stool…</p>}
      errorActions={() => <BackToBook />}
    >
      {(serve) => <ServeScene key={serve.sessionId} serve={serve} />}
    </DataResponse>
  );
}
