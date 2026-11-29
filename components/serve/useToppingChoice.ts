"use client";

import { useEffect, useState } from "react";
import type { ServeGarnish } from "@/lib/api/types";

const storageKeyFor = (sessionId: string) => `bd:serve-toppings:${sessionId}`;

function readSavedToppings(sessionId: string): string[] {
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(storageKeyFor(sessionId)) ?? "[]");
    return Array.isArray(saved) ? saved.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

// Topping choices for the serve table: only garnishes from the GET count, kept in its order and remembered across a refresh.
export function useToppingChoice(sessionId: string, garnishes: readonly ServeGarnish[]) {
  const [picked, setPicked] = useState<ReadonlySet<string>>(() => new Set(readSavedToppings(sessionId)));

  const chosen = garnishes.filter((g) => picked.has(g.id));
  const chosenIds = chosen.map((g) => g.id);
  const savedJson = JSON.stringify(chosenIds);

  useEffect(() => {
    window.sessionStorage.setItem(storageKeyFor(sessionId), savedJson);
  }, [sessionId, savedJson]);

  function toggleTopping(id: string) {
    if (!garnishes.some((g) => g.id === id)) return;
    setPicked((ids) => {
      const next = new Set(ids);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function forgetToppings() {
    window.sessionStorage.removeItem(storageKeyFor(sessionId));
  }

  return { chosen, chosenIds, isChosen: (id: string) => chosenIds.includes(id), toggleTopping, forgetToppings };
}

export type ToppingChoice = ReturnType<typeof useToppingChoice>;
