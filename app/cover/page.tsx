import type { Metadata } from "next";
import { RecipeBookCover } from "@/components/book/RecipeBookCover";
import { PaperOverlay } from "@/components/paper/PaperFilters";
import { CoverScene } from "@/components/scenes/CoverScene";
import { Stage } from "@/components/stage/Stage";

export const metadata: Metadata = { title: "Grandma’s recipe book · Burma Delights" };

// Recipe book cover screen, shown after sign-in.
export default function CoverPage() {
  return (
    <Stage>
      <CoverScene />
      <RecipeBookCover />
      <PaperOverlay vignette="radial-gradient(ellipse at 50% 40%, rgba(251,227,176,0.3), rgba(122,62,37,0.25) 100%)" />
    </Stage>
  );
}
