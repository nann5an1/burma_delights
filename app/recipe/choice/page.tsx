import type { Metadata } from "next";
import { SignOutCorner } from "@/components/auth/SignOutCorner";
import { DishChooser } from "@/components/book/DishChooser";
import { PaperOverlay } from "@/components/paper/PaperFilters";
import { BookSpread } from "@/components/scenes/BookSpread";
import { Stage } from "@/components/stage/Stage";

export const metadata: Metadata = { title: "Choose a dish · Burma Delights" };

// Choose a dish screen (the open recipe book).
export default function ChooseDishPage() {
  return (
    <Stage>
      <BookSpread />
      <DishChooser />
      <SignOutCorner />
      <PaperOverlay vignette="radial-gradient(ellipse at 55% 40%, rgba(251,227,176,0.28), rgba(90,58,34,0.3) 100%)" />
    </Stage>
  );
}
