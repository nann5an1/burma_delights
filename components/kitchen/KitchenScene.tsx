"use client";

import { useEffect, useReducer, useState } from "react";
import { SignOutCorner } from "@/components/auth/SignOutCorner";
import { JourneyTrail } from "@/components/navigation/JourneyTrail";
import { useAdvanceSession } from "@/components/navigation/useAdvanceSession";
import { useLeaveWarning } from "@/components/navigation/useLeaveWarning";
import { CharacterNote } from "@/components/paper/CharacterNote";
import { KitchenBackdrop } from "@/components/scenes/KitchenBackdrop";
import { sessionApi } from "@/lib/api/client";
import type { KitchenResponse } from "@/lib/api/types";
import { cookHref } from "@/lib/routes";
import { heatOf } from "@/lib/game/kitchen/heat";
import { CHOP_MS, MIX_MS, initialKitchen, kitchenReducer } from "@/lib/game/kitchen/reducer";
import { stepResultsFor } from "@/lib/game/kitchen/results";
import { blockReason, chopFirstRemark, instructionFor, stationOf } from "@/lib/game/kitchen/rules";
import { BOWL_ID, type Station } from "@/lib/game/kitchen/types";
import { auntieLineFor, stoveLabelFor, timerTextFor, type AuntieRemark } from "./auntieLines";
import { BasketPanel } from "./BasketPanel";
import { bowlResultArt } from "./bowlResults";
import { CuttingBoard } from "./CuttingBoard";
import { layoutFor, zoneAt } from "./layout";
import { LeaveToast } from "./LeaveToast";
import { MixingBowl } from "./MixingBowl";
import { ServeTableButton } from "./ServeTableButton";
import { StepCard } from "./StepCard";
import { StirButton, type PotButtonAction } from "./StirButton";
import { Stove } from "./Stove";
import { useIngredientDrag } from "./useIngredientDrag";

const CENTRE_LABEL = { left: 520, width: 240, textAlign: "center" as const };
const GOES_TO: Record<Station, string> = { board: "on the cutting board", bowl: "in the mixing bowl", stove: "in the pot" };

// Runs one kitchen play-through: placing ingredients on the board, in the bowl or in the pot, with auto-chopping, mixing, and Stir starting the simmer timer.
export function KitchenScene({ kitchen }: { kitchen: KitchenResponse }) {
  const [state, dispatch] = useReducer(kitchenReducer, kitchen, initialKitchen);
  const [notice, setNotice] = useState<string | null>(null);
  const [auntieRemark, setAuntieRemark] = useState<AuntieRemark | null>(null);

  const hasProgress = state.currentStartedAt !== null || Object.keys(state.records).length > 0;
  const allDone = !state.plan.steps[state.current] && !state.simmer;
  const leave = useLeaveWarning(hasProgress && !allDone);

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
  const now = state.now ?? 0;
  const heat = state.simmer ? heatOf(state.simmer, now) : null;
  const { scorched } = state;
  const chopProgress = state.chopping ? Math.min(1, (now - state.chopping.startedAt) / CHOP_MS) : 0;
  const mixProgress = state.mixing ? Math.min(1, (now - state.mixing.startedAt) / MIX_MS) : 0;
  const canTipBowl = blockReason(state, BOWL_ID) === null;
  const inBowl = kitchen.basket.filter((i) => state.ingredients[i.id] === "inBowl");
  const stepsLeft = steps.filter((s) => !state.records[s.id]).length;

  function placeIngredient(id: string, target: Station, at: number) {
    if (id === BOWL_ID && target === "bowl") return;
    const name = id === BOWL_ID ? "mixing bowl" : byId.get(id)?.name ?? id;
    const chopRemark = chopFirstRemark(state, id, target, name);
    if (chopRemark) {
      setAuntieRemark({ text: chopRemark, at });
      return;
    }
    if (target !== station) {
      setNotice(station ? `The ${name} goes ${GOES_TO[station]} for this step.` : null);
      return;
    }
    setNotice(null);
    setAuntieRemark({ text: null, at });
    dispatch({ type: "place", id, at });
  }

  function pressPotButton(type: PotButtonAction, at: number, remark: string | null) {
    setNotice(null);
    setAuntieRemark({ text: remark, at });
    dispatch({ type, at });
  }

  const { drag, handlersFor } = useIngredientDrag((p) => zoneAt(layout, p), placeIngredient, (id, at) => {
    if (station) placeIngredient(id, station, at);
  });
  const validOver = drag?.over && drag.over === station ? drag.over : null;
  const serveHref = cookHref(kitchen.sessionId, "serve");
  const finishing = useAdvanceSession(() => sessionApi.finishCooking(kitchen.sessionId, stepResultsFor(state)), serveHref);
  const marketHref = cookHref(kitchen.sessionId, "market");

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
        timerText={heat && timerTextFor(heat)}
        instruction={finishing.error ?? notice ?? instructionFor(state, byId, kitchen.basket)}
      />
      <CharacterNote who="Auntie" style={{ position: "absolute", left: 820, top: 40, width: 320, transform: "rotate(1.5deg)", fontSize: 19 }}>
        {auntieLineFor({ allDone, heat, scorched, burnt: Object.keys(state.burns).length > 0, scorchedStep: steps.find((s) => s.id === scorched?.stepId), remark: auntieRemark, tip: focus?.tip })}
      </CharacterNote>

      <p className="kitchen-zone" style={{ left: 72 }}>cutting board{state.chopping ? " · chopping" : ""}</p>
      {layout.bowl && (
        <p className="kitchen-zone" style={layout.bowlSpot === "side" ? { left: 72, top: 500 } : CENTRE_LABEL}>mixing bowl{state.mixing ? " · mixing" : ""}</p>
      )}
      {layout.stove && <p className="kitchen-zone" style={CENTRE_LABEL} aria-live="polite">{stoveLabelFor(heat, simmerStep, scorched !== null)}</p>}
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
        <Stove inPot={kitchen.basket.filter((i) => state.ingredients[i.id] === "inPot")} heat={heat} scorched={scorched !== null} highlight={validOver === "stove"} />
      )}
      <StirButton state={state} byId={byId} onPress={pressPotButton} />
      <BasketPanel basket={kitchen.basket} state={state} station={station} drag={drag} handlersFor={handlersFor} />
      <ServeTableButton allDone={allDone} stepsLeft={stepsLeft} moving={finishing.moving} onGo={() => finishing.advanceToNextPhase()} />

      {leave.prompt && <LeaveToast onStay={leave.stayOnPage} onLeave={leave.confirmLeave} />}
    </>
  );
}
