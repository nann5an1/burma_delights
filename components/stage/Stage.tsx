"use client";

import { useLayoutEffect, useState, type ReactNode } from "react";
import { PaperFilters } from "@/components/paper/PaperFilters";

export const STAGE_WIDTH = 1280;
export const STAGE_HEIGHT = 800;

/**
 * Every screen is drawn on a fixed 1280x800 stage, then scaled as a whole to fit the window.
 * Nothing reflows per screen size; the scene just gets bigger or smaller (with letterboxing).
 *
 * Pointer note for later game screens: pointer events report SCREEN pixels. To turn them into
 * stage pixels, subtract the stage's screen position and divide by `scale`.
 */
export function Stage({ children }: { children: ReactNode }) {
  // null until measured, so the scene never flashes at the wrong size.
  const [scale, setScale] = useState<number | null>(null);

  useLayoutEffect(() => {
    const fit = () =>
      setScale(Math.min(window.innerWidth / STAGE_WIDTH, window.innerHeight / STAGE_HEIGHT));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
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
