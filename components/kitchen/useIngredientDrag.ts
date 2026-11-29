"use client";

import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { toStagePoint } from "@/components/stage/toStagePoint";
import type { Station } from "@/lib/game/kitchen/types";

const DRAG_THRESHOLD = 6;

export type Drag = { id: string; x: number; y: number; over: Station | null };

export type DragHandlers = {
  onPointerDown: (e: ReactPointerEvent<HTMLButtonElement>) => void;
  onPointerMove: (e: ReactPointerEvent<HTMLButtonElement>) => void;
  onPointerUp: (e: ReactPointerEvent<HTMLButtonElement>) => void;
  onPointerCancel: () => void;
  onClick: () => void;
};

// Drag-or-tap handling for basket ingredients: a drag drops on a station, a plain tap calls onTap.
export function useIngredientDrag(
  findZone: (p: { x: number; y: number }) => Station | null,
  onDrop: (id: string, zone: Station, at: number) => void,
  onTap: (id: string, at: number) => void,
) {
  const [drag, setDrag] = useState<Drag | null>(null);
  const press = useRef<{ id: string; pointerId: number; x: number; y: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  function handlersFor(id: string): DragHandlers {
    return {
      onPointerDown(e) {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        const p = toStagePoint(e);
        press.current = { id, pointerId: e.pointerId, x: p.x, y: p.y, moved: false };
      },
      onPointerMove(e) {
        const pressed = press.current;
        if (!pressed || pressed.pointerId !== e.pointerId) return;
        const p = toStagePoint(e);
        if (!pressed.moved && Math.hypot(p.x - pressed.x, p.y - pressed.y) < DRAG_THRESHOLD) return;
        pressed.moved = true;
        setDrag({ id: pressed.id, x: p.x, y: p.y, over: findZone(p) });
      },
      onPointerUp(e) {
        const pressed = press.current;
        press.current = null;
        if (!pressed || pressed.pointerId !== e.pointerId || !pressed.moved) return;
        suppressClick.current = true;
        setDrag(null);
        const zone = findZone(toStagePoint(e));
        if (zone) onDrop(pressed.id, zone, Date.now());
      },
      onPointerCancel() {
        press.current = null;
        setDrag(null);
      },
      onClick() {
        if (suppressClick.current) {
          suppressClick.current = false;
          return;
        }
        onTap(id, Date.now());
      },
    };
  }

  return { drag, handlersFor };
}
