import type { Metadata } from "next";
import { DishChooser } from "@/components/book/DishChooser";
import { PaperOverlay } from "@/components/paper/PaperFilters";
import { BookSpread } from "@/components/scenes/BookSpread";
import { Stage } from "@/components/stage/Stage";

export const metadata: Metadata = { title: "Choose a dish · Burma Delights" };

/**
 * Design "0c · Choose a dish", reached from the cover's "Open the book".
 * The book art is static; <DishChooser> fills it from GET /api/me/progress
 * (and sends a signed-out player to /login).
 */
export default function ChooseDishPage() {
  return (
    <Stage>
      <BookSpread />
      <DishChooser />
      <PaperOverlay vignette="radial-gradient(ellipse at 55% 40%, rgba(251,227,176,0.28), rgba(90,58,34,0.3) 100%)" />
    </Stage>
  );
}
