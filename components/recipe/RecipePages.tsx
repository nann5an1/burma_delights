import { BackToBook } from "@/components/book/BackToBook";
import { DishPicture, dishArt } from "@/components/dishes/dishArt";
import { CharacterNote } from "@/components/paper/CharacterNote";
import type { DishRecipeResponse } from "@/lib/api/types";
import { GoToMarket } from "./GoToMarket";
import { IngredientList } from "./IngredientList";
import { ResumeBanner } from "./ResumeBanner";

// The open recipe: what to buy on the left page, the dish and the way to the market on the right.
export function RecipePages({ recipe }: { recipe: DishRecipeResponse }) {
  const { dish, ingredients, stepCount, hasLookalikes, resume } = recipe;
  const festival = dish.festivalName !== null;
  const my = dishArt(dish.id).my;

  return (
    <>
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
        {resume && <ResumeBanner dishName={dish.name} status={resume.status} />}
        <div style={{ display: "flex", gap: 16, alignItems: "center", marginTop: 10, flexWrap: "wrap" }}>
          <GoToMarket dishId={dish.id} dishName={dish.name} stepCount={stepCount} resumeSessionId={resume?.sessionId ?? null} />
        </div>
        <BackToBook label="← choose another dish" />
      </section>

      {dish.grandmaLine && (
        <CharacterNote
          who="Grandma"
          variant="signs"
          landmark
          style={{ position: "absolute", left: 1000, top: 96, width: 200, transform: "rotate(3deg)", fontSize: 18, lineHeight: 1.25 }}
        >
          {dish.grandmaLine}
        </CharacterNote>
      )}
    </>
  );
}
