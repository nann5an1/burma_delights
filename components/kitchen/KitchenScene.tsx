"use client";

import { useEffect, useReducer, useState } from "react";
import { JourneyTrail } from "@/components/navigation/JourneyTrail";
import { useLeaveWarning } from "@/components/navigation/useLeaveWarning";
import { CharacterNote } from "@/components/paper/CharacterNote";
import type { KitchenResponse } from "@/lib/api/types";
import { formatTime } from "@/lib/format";
import { CHOP_MS, initialKitchen, kitchenReducer } from "@/lib/game/kitchen/reducer";
import { instructionFor, stationOf } from "@/lib/game/kitchen/rules";
import type { Station } from "@/lib/game/kitchen/types";
import { BasketPanel } from "./BasketPanel";
import { CuttingBoard } from "./CuttingBoard";
import { LeaveToast } from "./LeaveToast";
import { StepCard } from "./StepCard";
import { Stove } from "./Stove";
import { useIngredientDrag } from "./useIngredientDrag";

// Runs one kitchen play-through: placing ingredients on the board or in the pot, auto-chopping and the simmer timer.
export function KitchenScene({ kitchen }: { kitchen: KitchenResponse }) {
  const [state, dispatch] = useReducer(kitchenReducer, kitchen, initialKitchen);
  const [notice, setNotice] = useState<string | null>(null);

  const hasProgress = state.currentStartedAt !== null || Object.keys(state.records).length > 0;
  const leave = useLeaveWarning(hasProgress);

  const busy = Boolean(state.chopping || state.simmer);
  useEffect(() => {
    if (!busy) return;
    const timer = setInterval(() => dispatch({ type: "tick", at: Date.now() }), 200);
    return () => clearInterval(timer);
  }, [busy]);

  const { steps } = state.plan;
  const byId = new Map(kitchen.basket.map((i) => [i.id, i]));
  const step = steps[state.current] ?? null;
  const station = step ? stationOf(step.tool) : null;
  const simmerStep = state.simmer ? steps.find((s) => s.id === state.simmer?.stepId) ?? null : null;
  const focus = step ?? simmerStep;
  const allDone = !step && !state.simmer;
  const now = state.now ?? 0;
  const remainingMs = state.simmer ? Math.max(0, state.simmer.startedAt + state.simmer.durationMs - now) : 0;
  const chopProgress = state.chopping ? Math.min(1, (now - state.chopping.startedAt) / CHOP_MS) : 0;
  const stepsLeft = steps.filter((s) => !state.records[s.id]).length;
  const stoveLabel = state.simmer ? `stove · ${simmerStep?.action ?? "cooking"} ${formatTime(remainingMs)}` : "stove";

  function placeIngredient(id: string, target: Station, at: number) {
    const name = byId.get(id)?.name ?? id;
    if (target !== station) {
      setNotice(station === "board" ? `The ${name} goes on the cutting board for this step.` : `The ${name} goes in the pot for this step.`);
      return;
    }
    setNotice(null);
    dispatch({ type: "place", id, at });
  }

  const { drag, handlersFor } = useIngredientDrag(placeIngredient, (id, at) => {
    if (station) placeIngredient(id, station, at);
  });
  const validOver = drag?.over && drag.over === station ? drag.over : null;
  const marketHref = `/market?session=${encodeURIComponent(kitchen.sessionId)}`;

  return (
    <>
      <JourneyTrail
        current="kitchen"
        top={6}
        links={{
          book: { href: "/recipe/choice", onClick: leave.guardLink("/recipe/choice") },
          ...(kitchen.sessionId && { market: { href: marketHref, onClick: leave.guardLink(marketHref) } }),
        }}
      />
      <h1 className="sr-only">Kitchen: cooking {kitchen.dish.name}</h1>

      <StepCard
        steps={steps}
        state={state}
        focus={focus}
        allDone={allDone}
        remainingMs={remainingMs}
        instruction={notice ?? instructionFor(state, byId, kitchen.basket)}
      />
      <CharacterNote who="Auntie" style={{ position: "absolute", left: 820, top: 40, width: 320, transform: "rotate(1.5deg)", fontSize: 19 }}>
        {allDone ? "Smells just like home. Go and serve it while it's hot!" : focus?.tip ?? "Take your time, dear."}
      </CharacterNote>

      <p className="kitchen-zone" style={{ left: 72 }}>cutting board{state.chopping ? " · chopping" : ""}</p>
      <p className="kitchen-zone" style={{ left: 520, width: 240, textAlign: "center" }} aria-live="polite">{stoveLabel}</p>
      <p className="kitchen-zone" style={{ left: 858 }}>from your basket</p>

      <CuttingBoard
        item={state.chopping ? byId.get(state.chopping.id) ?? null : null}
        progress={chopProgress}
        boardStep={station === "board"}
        highlight={validOver === "board"}
        chopped={kitchen.basket.filter((i) => state.ingredients[i.id] === "prepped")}
      />
      <Stove
        inPot={kitchen.basket.filter((i) => state.ingredients[i.id] === "inPot")}
        simmer={state.simmer}
        remainingMs={remainingMs}
        highlight={validOver === "stove"}
      />
      <BasketPanel basket={kitchen.basket} state={state} station={station} drag={drag} handlersFor={handlersFor} />

      <div style={{ position: "absolute", left: 0, right: 0, top: 700, display: "flex", justifyContent: "center" }}>
        <button type="button" className={allDone ? "tag kitchen-btn" : "tag off kitchen-btn"} disabled aria-describedby="serve-note">
          {allDone ? "To the serve table" : `To the serve table (${stepsLeft} left)`}
        </button>
      </div>
      <p id="serve-note" className="sr-only">The serve table opens soon.</p>

      {leave.prompt && <LeaveToast onStay={leave.stayOnPage} onLeave={leave.confirmLeave} />}
    </>
  );
}
