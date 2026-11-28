import type { PointerEvent as ReactPointerEvent } from "react";
import { STAGE_WIDTH } from "./Stage";

// Converts a pointer event's screen position into 1280x800 stage coordinates.
export function toStagePoint(e: ReactPointerEvent<HTMLElement>) {
  const stage = e.currentTarget.closest(".stage");
  const rect = (stage ?? e.currentTarget).getBoundingClientRect();
  const scale = stage ? rect.width / STAGE_WIDTH : 1;
  return { x: (e.clientX - rect.left) / scale, y: (e.clientY - rect.top) / scale };
}
