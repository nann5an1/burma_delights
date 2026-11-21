import type { Metadata } from "next";
import { RecipeBookCover } from "@/components/book/RecipeBookCover";
import { PaperOverlay } from "@/components/paper/PaperFilters";
import { CoverScene } from "@/components/scenes/CoverScene";
import { Stage } from "@/components/stage/Stage";

export const metadata: Metadata = { title: "Grandma’s recipe book · Burma Delights" };

/**
 * Design "0b · Recipe book cover", shown after sign-in. "Open the book" goes to /recipe/choice.
 *
 * The sign-in check happens in the browser through GET /api/me/progress (see useProgress), not with
 * a server redirect: when the 1-hour access cookie has expired, the client can still swap the
 * refresh cookie for a new one, so a returning player isn't bounced to /login for no reason.
 */
export default function CoverPage() {
  return (
    <Stage>
      <CoverScene />
      <RecipeBookCover />
      <PaperOverlay vignette="radial-gradient(ellipse at 50% 40%, rgba(251,227,176,0.3), rgba(122,62,37,0.25) 100%)" />
    </Stage>
  );
}
