"use client";

import { useLayoutEffect, useState, type ReactNode } from "react";
import { PaperFilters } from "@/components/paper/PaperFilters";

export const STAGE_WIDTH = 1280;
export const STAGE_HEIGHT = 800;

// Fixed 1280x800 stage scaled to fit the window.
export function Stage({ children }: { children: ReactNode }) {
  const [scale, setScale] = useState<number | null>(null);

  useLayoutEffect(() => {
    const fitStageToWindow = () =>
      setScale(Math.min(window.innerWidth / STAGE_WIDTH, window.innerHeight / STAGE_HEIGHT));
    fitStageToWindow();
    window.addEventListener("resize", fitStageToWindow);
    return () => window.removeEventListener("resize", fitStageToWindow);
  }, []);

  return (
    <div className="stage-viewport">
      <div
        className="stage"
        style={{ transform: `scale(${scale ?? 1})`, visibility: scale === null ? "hidden" : "visible" }}
      >
        <PaperFilters />
        {children}
      </div>
    </div>
  );
}
