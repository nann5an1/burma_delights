"use client";

/**
 * Design "1 · Recipe book": the chosen dish's page, reached by tapping an open dish in /recipe/choice.
 * URL: /recipe/ingredient-list?dish=<slug>
 *
 * Left page:  the shopping list (the dish's required DISH_INGREDIENTS) and which stall sells each.
 * Right page: the dish picture, name, description, step count and Grandma's line.
 * All data comes from GET /api/dish-recipe; <DataResponse> handles loading and errors.
 * Viewing the page writes nothing. "Go to the market" is where the game starts: it POSTs
 * /api/cooking-sessions, which creates the cooking session (or continues the running one).
 */

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type CSSProperties } from "react";
import { DataResponse } from "@/components/data/DataResponse";
import { useDataResponse } from "@/components/data/useDataResponse";
import { DishPicture, dishArt } from "@/components/dishes/dishArt";
import { PaperOverlay } from "@/components/paper/PaperFilters";
import { BookSpread } from "@/components/scenes/BookSpread";
import { Stage } from "@/components/stage/Stage";
import { SIGNED_OUT_CODES, sessionApi } from "@/lib/api/client";
import type { DishRecipeResponse, MarketStall, RecipeIngredient } from "@/lib/api/types";

const STALL_LABEL: Record<MarketStall, string> = {
  fish: "fish stall",
  meat: "meat stall",
  produce: "produce stall",
  dry_goods: "dry goods",
};

export default function IngredientListPage() {
  return (
    <Stage>
      <BookSpread />
      <div style={{ position: "absolute", left: 36, top: 8, fontSize: 18, color: "var(--bd-sun)" }}>
        recipe book <span style={{ opacity: 0.6 }}>→ market → kitchen → serve → medal</span>
      </div>
      {/* useSearchParams reads the URL in the browser, so it must sit inside <Suspense>. */}
      <Suspense fallback={null}>
        <RecipeForDish />
      </Suspense>
      <PaperOverlay vignette="radial-gradient(ellipse at 55% 40%, rgba(251,227,176,0.28), rgba(90,58,34,0.3) 100%)" />
    </Stage>
  );
}

function RecipeForDish() {
  const slug = useSearchParams().get("dish") ?? "";
  // A missing or odd slug is still sent: the BFF validates it and answers `invalid_input`.
  const { state, retry } = useDataResponse<DishRecipeResponse>(`/api/dish-recipe?dish=${encodeURIComponent(slug)}`);

  return (
    <DataResponse
      state={state}
      retry={retry}
      // Loading and error messages sit on the left page, where the list will appear.
      style={{ position: "absolute", left: 170, top: 130, width: 420 }}
      loading={<p style={{ margin: 0, fontSize: 21 }}>Grandma is turning to the right page…</p>}
      errorActions={() => <BackToDishList />}
    >
      {(recipe) => <RecipePages recipe={recipe} />}
    </DataResponse>
  );
}

function RecipePages({ recipe }: { recipe: DishRecipeResponse }) {
  const { dish, ingredients, stepCount, hasLookalikes } = recipe;
  const festival = dish.festivalName !== null;
  const my = dishArt(dish.id).my;

  return (
    <>
      {/* Left page: the shopping list */}
      <section aria-labelledby="need-title" style={{ position: "absolute", left: 170, top: 116, width: 430 }}>
        <h2 id="need-title" style={{ margin: 0, fontSize: 38, fontWeight: 700, lineHeight: 1 }}>What we’ll need</h2>
        <div style={{ fontSize: 17, color: "var(--bd-ink-soft)", margin: "4px 0 8px" }}>
          for {dish.name.toLowerCase()} · {ingredients.length} {ingredients.length === 1 ? "ingredient" : "ingredients"} · where to find them at the market
        </div>
        <IngredientList ingredients={ingredients} />
        {hasLookalikes && (
          <div style={{ marginTop: 12, fontSize: 17, lineHeight: 1.3, color: "var(--bd-chilli)" }}>
            Watch out: the market has look-alikes. Check each one before it goes in your basket!
          </div>
        )}
      </section>

      {/* Right page: the dish */}
      <div style={{ position: "absolute", left: 720, top: 116 }}>
        <DishPicture slug={dish.id} festival={festival} width={280} />
      </div>

      <section aria-labelledby="dish-title" style={{ position: "absolute", left: 690, top: 370, width: 430, display: "flex", flexDirection: "column", gap: 8 }}>
        {festival && <span style={{ fontSize: 15, letterSpacing: "0.1em", color: "#8B1E16" }}>festival dish · {dish.festivalName}</span>}
        <div style={{ display: "flex", alignItems: "baseline", gap: 14, flexWrap: "wrap" }}>
          <h1 id="dish-title" style={{ margin: 0, fontSize: 46, fontWeight: 700, color: "var(--bd-chilli)" }}>{dish.name}</h1>
          {my && <span className="my" lang="my" style={{ fontSize: 22 }}>{my}</span>}
        </div>
        {dish.description && <p style={{ margin: 0, fontSize: 20, lineHeight: 1.3 }}>{dish.description}</p>}
        <div style={{ display: "flex", gap: 16, alignItems: "center", marginTop: 10, flexWrap: "wrap" }}>
          <GoToMarket dishId={dish.id} stepCount={stepCount} />
        </div>
        <BackToDishList />
      </section>

      {dish.grandmaLine && (
        <aside
          aria-label="Grandma"
          style={{ position: "absolute", left: 1000, top: 96, width: 200, transform: "rotate(3deg)", fontSize: 18, lineHeight: 1.25, isolation: "isolate", padding: "14px 16px", boxSizing: "border-box" }}
        >
          <span aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: -1, background: "var(--bd-sun)", borderRadius: 4, filter: "url(#rough)", boxShadow: "3px 4px 0 rgba(90,58,34,0.25)" }} />
          “{dish.grandmaLine}” <span style={{ display: "block", color: "var(--bd-chilli)", fontWeight: 700 }}>— Grandma</span>
        </aside>
      )}
    </>
  );
}

/** The shopping list. Long lists use tighter rows so they still fit on the page. */
function IngredientList({ ingredients }: { ingredients: RecipeIngredient[] }) {
  const compact = ingredients.length > 10;
  const row: CSSProperties = {
    display: "flex", alignItems: "baseline", gap: 10, padding: compact ? "2px 0" : "5px 0", borderBottom: "2px dashed var(--bd-sand)",
  };

  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
      {ingredients.map((ing) => (
        <li key={ing.id} style={row}>
          <span
            aria-hidden="true"
            style={{ width: 14, height: 14, borderRadius: "50%", background: ing.swatch ?? "var(--bd-sand)", border: "2px solid var(--bd-ink-soft)", flexShrink: 0, alignSelf: "center" }}
          />
          <span style={{ fontSize: compact ? 19 : 22, fontWeight: 700 }}>{ing.name}</span>
          <span style={{ marginLeft: "auto", fontSize: 15, color: "var(--bd-ink-soft)" }}>{STALL_LABEL[ing.stall]}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * "Go to the market": POST /api/cooking-sessions, then open /market?session=<id>.
 * Tapping it again (or after Back) is safe: the server returns the running session for this dish.
 */
function GoToMarket({ dishId, stepCount }: { dishId: string; stepCount: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function go() {
    setBusy(true);
    setMessage(null);
    const res = await sessionApi.start(dishId);

    if (res.ok) {
      if (res.data.status === "shopping") {
        router.push(`/market?session=${encodeURIComponent(res.data.sessionId)}`);
        return; // keep the button disabled while the market loads
      }
      // This dish's game is already past the market. Those screens aren't built yet.
      setMessage("You've already done the shopping for this dish. The kitchen opens soon.");
    } else if (SIGNED_OUT_CODES.has(res.error.code)) {
      router.replace("/login");
      return;
    } else {
      // e.g. session_active: "You're already cooking another dish. Finish it or give it up first."
      setMessage(res.error.message);
    }
    setBusy(false);
  }

  return (
    <>
      <button
        type="button"
        className="tag"
        onClick={go}
        disabled={busy}
        aria-describedby={message ? "market-message" : undefined}
        style={{ transform: "rotate(-1.5deg)" }}
      >
        {busy ? "Walking to the market…" : "Go to the market"}
      </button>
      <span style={{ fontSize: 17, color: "var(--bd-ink-soft)" }}>{stepCount} {stepCount === 1 ? "step" : "steps"}</span>
      {message && (
        <p id="market-message" role="alert" className="form-error" style={{ margin: 0, flexBasis: "100%", fontSize: 17 }}>
          {message}
        </p>
      )}
    </>
  );
}

function BackToDishList() {
  return (
    <Link href="/recipe/choice" style={{ fontSize: 19, minHeight: 44, display: "flex", alignItems: "center" }}>
      ← choose another dish
    </Link>
  );
}
