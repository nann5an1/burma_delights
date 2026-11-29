"use client";

import { useParams } from "next/navigation";
import { Suspense } from "react";
import { SignOutCorner } from "@/components/auth/SignOutCorner";
import { BackToBook } from "@/components/book/BackToBook";
import { DataResponse } from "@/components/data/DataResponse";
import { useDataResponse } from "@/components/data/useDataResponse";
import { JourneyTrail } from "@/components/navigation/JourneyTrail";
import { PaperOverlay } from "@/components/paper/PaperFilters";
import { RecipePages } from "@/components/recipe/RecipePages";
import { BookSpread } from "@/components/scenes/BookSpread";
import { Stage } from "@/components/stage/Stage";
import type { DishRecipeResponse } from "@/lib/api/types";

// Recipe page at /recipe/<dish slug>, listing the dish's ingredients and the way to the market.
export default function RecipePage() {
  return (
    <Stage>
      <BookSpread />
      <JourneyTrail current="book" tone="sun" />
      <Suspense fallback={null}>
        <RecipeForDish />
      </Suspense>
      <SignOutCorner />
      <PaperOverlay vignette="radial-gradient(ellipse at 55% 40%, rgba(251,227,176,0.28), rgba(90,58,34,0.3) 100%)" />
    </Stage>
  );
}

function RecipeForDish() {
  const { slug } = useParams<{ slug: string }>();
  const { state, retry } = useDataResponse<DishRecipeResponse>(`/api/dish-recipe?dish=${encodeURIComponent(slug)}`);

  return (
    <DataResponse
      state={state}
      retry={retry}
      style={{ position: "absolute", left: 170, top: 130, width: 420 }}
      loading={<p style={{ margin: 0, fontSize: 21 }}>Grandma is turning to the right page…</p>}
      errorActions={() => <BackToBook label="← choose another dish" />}
    >
      {(recipe) => <RecipePages recipe={recipe} />}
    </DataResponse>
  );
}
