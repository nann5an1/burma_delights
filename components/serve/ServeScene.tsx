"use client";

import { SignOutCorner } from "@/components/auth/SignOutCorner";
import { DishPicture } from "@/components/dishes/dishArt";
import { JourneyTrail } from "@/components/navigation/JourneyTrail";
import { CharacterNote } from "@/components/paper/CharacterNote";
import { PAPER_CARD } from "@/components/paper/paperCard";
import type { ServeResponse } from "@/lib/api/types";
import { listNames } from "@/lib/format";
import { MedalResult } from "./MedalResult";
import { useServeDish } from "./useServeDish";
import { useToppingChoice } from "./useToppingChoice";

function customerLineFor(chosen: number, total: number) {
  if (chosen === 0) return "Smells just like the stall near my office! What toppings are going on?";
  if (chosen < total) return "Ooh, that looks good. Anything else on top?";
  return "Everything on it? Perfect, just how I like it!";
}

// Serve table: the player chooses the toppings for the finished dish before handing it to Ko Aung.
export function ServeScene({ serve }: { serve: ServeResponse }) {
  const toppings = useToppingChoice(serve.sessionId, serve.garnishes);
  const chosenNames = toppings.chosen.map((g) => g.name.toLowerCase());
  const serving = useServeDish(serve.sessionId);
  const served = serving.result !== null;

  return (
    <>
      <JourneyTrail current={served ? "medal" : "serve"} links={{ book: { href: "/recipe/choice" } }} />
      <SignOutCorner />
      <h1 className="sr-only">Serve table: finishing {serve.dish.name}</h1>

      <section
        aria-labelledby="toppings-title"
        style={{ position: "absolute", left: 60, top: 90, width: 280, padding: "22px 22px 20px", boxSizing: "border-box", transform: "rotate(-1.5deg)", isolation: "isolate" }}
      >
        <span aria-hidden="true" style={{ ...PAPER_CARD, boxShadow: "4px 6px 0 rgba(90,58,34,0.22)" }} />
        <h2 id="toppings-title" style={{ margin: 0, fontSize: 30, fontWeight: 700, lineHeight: 1 }}>Finish the bowl</h2>
        <p style={{ margin: "4px 0 12px", fontSize: 16, color: "var(--bd-ink-soft)" }}>Tap the toppings to add them.</p>
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
          {serve.garnishes.map((g) => (
            <li key={g.id}>
              <button type="button" className="topping" aria-pressed={toppings.isChosen(g.id)} onClick={() => toppings.toggleTopping(g.id)}>
                <span className="tick" aria-hidden="true">{toppings.isChosen(g.id) ? "✓" : ""}</span>
                {g.name}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <CharacterNote who="Ko Aung" live style={{ position: "absolute", left: 830, top: 70, width: 320, transform: "rotate(1.5deg)", fontSize: 21 }}>
        {customerLineFor(toppings.chosen.length, serve.garnishes.length)}
      </CharacterNote>

      <div style={{ position: "absolute", left: 440, top: 352 }}>
        <DishPicture slug={serve.dish.id} width={400} />
      </div>
      <p aria-live="polite" style={{ position: "absolute", left: 360, top: 660, width: 560, margin: 0, textAlign: "center", fontSize: 18, color: "var(--bd-rice)" }}>
        {chosenNames.length > 0 ? `topped with ${listNames(chosenNames)}` : "no toppings yet"}
      </p>

      <div style={{ position: "absolute", left: 0, right: 0, top: 700, display: "flex", justifyContent: "center" }}>
        <button
          type="button"
          className="tag"
          disabled={serving.sending || served}
          onClick={() => serving.serveTheBowl(toppings.chosenIds, toppings.forgetToppings)}
          style={{ fontSize: 24, padding: "0 30px", transform: "rotate(-1.5deg)" }}
        >
          {serving.sending ? "Carrying it over…" : "Serve the bowl"}
        </button>
      </div>
      {serving.error && <p role="alert" className="form-error" style={{ position: "absolute", left: 360, top: 760, width: 560, margin: 0, textAlign: "center" }}>{serving.error}</p>}
      {serving.result && <MedalResult result={serving.result} dishName={serve.dish.name} />}
    </>
  );
}
