"use client";

import { useEffect, useReducer, useState } from "react";
import { SignOutCorner } from "@/components/auth/SignOutCorner";
import { JourneyTrail } from "@/components/navigation/JourneyTrail";
import { useLeaveWarning } from "@/components/navigation/useLeaveWarning";
import { CharacterNote } from "@/components/paper/CharacterNote";
import { KitchenBackdrop } from "@/components/scenes/KitchenBackdrop";
import type { KitchenResponse } from "@/lib/api/types";
import { formatTime } from "@/lib/format";
import { CHOP_MS, MIX_MS, initialKitchen, kitchenReducer } from "@/lib/game/kitchen/reducer";
import { blockReason, instructionFor, stationOf } from "@/lib/game/kitchen/rules";
import { BOWL_ID, type Station } from "@/lib/game/kitchen/types";
import { BasketPanel } from "./BasketPanel";
import { bowlResultArt } from "./bowlResults";
import { CuttingBoard } from "./CuttingBoard";
import { layoutFor, zoneAt } from "./layout";
import { LeaveToast } from "./LeaveToast";
import { MixingBowl } from "./MixingBowl";
import { StepCard } from "./StepCard";
import { Stove } from "./Stove";
import { useIngredientDrag } from "./useIngredientDrag";

const CENTRE_LABEL = { left: 520, width: 240, textAlign: "center" as const };
const GOES_TO: Record<Station, string> = { board: "on the cutting board", bowl: "in the mixing bowl", stove: "in the pot" };

// Runs one kitchen play-through: placing ingredients on the board, in the bowl or in the pot, with auto-chopping, mixing and the simmer timer.
export function KitchenScene({ kitchen }: { kitchen: KitchenResponse }) {
  const [state, dispatch] = useReducer(kitchenReducer, kitchen, initialKitchen);
  const [notice, setNotice] = useState<string | null>(null);

  const hasProgress = state.currentStartedAt !== null || Object.keys(state.records).length > 0;
  const leave = useLeaveWarning(hasProgress);

  const busy = Boolean(state.chopping || state.mixing || state.simmer);
  useEffect(() => {
    if (!busy) return;
    const timer = setInterval(() => dispatch({ type: "tick", at: Date.now() }), 200);
    return () => clearInterval(timer);
  }, [busy]);

  const { steps } = state.plan;
  const layout = layoutFor(steps);
  const byId = new Map(kitchen.basket.map((i) => [i.id, i]));
  const step = steps[state.current] ?? null;
  const station = step ? stationOf(step.tool) : null;
  const simmerStep = state.simmer ? steps.find((s) => s.id === state.simmer?.stepId) ?? null : null;
  const focus = step ?? simmerStep;
  const allDone = !step && !state.simmer;
  const now = state.now ?? 0;
  const remainingMs = state.simmer ? Math.max(0, state.simmer.startedAt + state.simmer.durationMs - now) : 0;
  const chopProgress = state.chopping ? Math.min(1, (now - state.chopping.startedAt) / CHOP_MS) : 0;
  const mixProgress = state.mixing ? Math.min(1, (now - state.mixing.startedAt) / MIX_MS) : 0;
  const canTipBowl = blockReason(state, BOWL_ID) === null;
  const inBowl = kitchen.basket.filter((i) => state.ingredients[i.id] === "inBowl");
  const stepsLeft = steps.filter((s) => !state.records[s.id]).length;
  const stoveLabel = state.simmer ? `stove · ${simmerStep?.action ?? "cooking"} ${formatTime(remainingMs)}` : "stove";

  function placeIngredient(id: string, target: Station, at: number) {
    if (id === BOWL_ID && target === "bowl") return;
    const name = id === BOWL_ID ? "mixing bowl" : byId.get(id)?.name ?? id;
    if (target !== station) {
      setNotice(station ? `The ${name} goes ${GOES_TO[station]} for this step.` : null);
      return;
    }
    setNotice(null);
    dispatch({ type: "place", id, at });
  }

  const { drag, handlersFor } = useIngredientDrag((p) => zoneAt(layout, p), placeIngredient, (id, at) => {
    if (station) placeIngredient(id, station, at);
  });
  const validOver = drag?.over && drag.over === station ? drag.over : null;
  const marketHref = `/market?session=${encodeURIComponent(kitchen.sessionId)}`;

  return (
    <>
      <KitchenBackdrop boardHeight={layout.board.height} stove={layout.stove} />
      <JourneyTrail
        current="kitchen"
        top={6}
        links={{
          book: { href: "/recipe/choice", onClick: leave.guardLink("/recipe/choice") },
          ...(kitchen.sessionId && { market: { href: marketHref, onClick: leave.guardLink(marketHref) } }),
        }}
      />
      <SignOutCorner guard={leave.guardAction} />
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
      {layout.bowl && (
        <p className="kitchen-zone" style={layout.bowlSpot === "side" ? { left: 72, top: 500 } : CENTRE_LABEL}>mixing bowl{state.mixing ? " · mixing" : ""}</p>
      )}
      {layout.stove && <p className="kitchen-zone" style={CENTRE_LABEL} aria-live="polite">{stoveLabel}</p>}
      <p className="kitchen-zone" style={{ left: 858 }}>from your basket</p>

      <CuttingBoard
        rect={layout.board}
        compact={layout.boardCompact}
        item={state.chopping ? byId.get(state.chopping.id) ?? null : null}
        progress={chopProgress}
        boardStep={station === "board"}
        highlight={validOver === "board"}
        chopped={kitchen.basket.filter((i) => state.ingredients[i.id] === "prepped")}
      />
      {layout.bowl && (
        <MixingBowl
          rect={layout.bowl}
          spot={layout.bowlSpot}
          mixedArt={bowlResultArt(kitchen.dish.id, steps, state, inBowl.map((i) => i.id))}
          contents={inBowl}
          bowlStep={station === "bowl"}
          mixing={state.mixing !== null}
          progress={mixProgress}
          highlight={validOver === "bowl"}
          canTip={canTipBowl}
          drag={drag}
          handlers={handlersFor(BOWL_ID)}
        />
      )}
      {layout.stove && (
        <Stove inPot={kitchen.basket.filter((i) => state.ingredients[i.id] === "inPot")} simmer={state.simmer} remainingMs={remainingMs} highlight={validOver === "stove"} />
      )}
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
