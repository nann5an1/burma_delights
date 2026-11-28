"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { SignOutCorner } from "@/components/auth/SignOutCorner";
import { BackToBook } from "@/components/book/BackToBook";
import { KitchenScene } from "@/components/kitchen/KitchenScene";
import { KITCHEN_CSS } from "@/components/kitchen/kitchenCss";
import { PaperOverlay } from "@/components/paper/PaperFilters";
import { PAPER_CARD } from "@/components/paper/paperCard";
import { KitchenBackdrop } from "@/components/scenes/KitchenBackdrop";
import { Stage } from "@/components/stage/Stage";
import type { KitchenResponse } from "@/lib/api/types";
import { MOCK_KITCHENS } from "@/lib/game/kitchen/mock";

// Kitchen screen where the player chops and cooks the dish step by step (mock data until the kitchen API exists).
export default function KitchenPage() {
  return (
    <Stage>
      <style>{KITCHEN_CSS}</style>
      <Suspense fallback={<KitchenBackdrop />}>
        <KitchenForDish />
      </Suspense>
      <PaperOverlay vignette="radial-gradient(ellipse at 50% 45%, rgba(251,227,176,0.3), rgba(60,36,20,0.32) 100%)" />
    </Stage>
  );
}

function KitchenForDish() {
  const params = useSearchParams();
  const sessionId = params.get("session") ?? "";
  const mock = MOCK_KITCHENS.get(params.get("dish") ?? "");

  if (!mock) {
    return (
      <>
        <KitchenBackdrop />
        <div role="alert" style={{ position: "absolute", left: 60, top: 270, width: 560, padding: "18px 22px", boxSizing: "border-box", isolation: "isolate" }}>
          <span aria-hidden="true" style={PAPER_CARD} />
          <p style={{ margin: "0 0 10px", fontSize: 22 }}>The kitchen steps for this dish are coming soon.</p>
          <BackToBook />
        </div>
        <SignOutCorner />
      </>
    );
  }

  const kitchen: KitchenResponse = { ...mock, sessionId };
  return <KitchenScene key={`${sessionId}:${kitchen.dish.id}`} kitchen={kitchen} />;
}
