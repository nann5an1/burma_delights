import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { PaperOverlay } from "@/components/paper/PaperFilters";
import { Stage } from "@/components/stage/Stage";
import { getSessionSub } from "@/lib/auth";

export const metadata: Metadata = { title: "Grandma’s recipe book · Burma Delights" };

/**
 * Design "0b · Recipe book cover". PLACEHOLDER: the real cover (lacquer + gold, opening animation)
 * comes in the screens phase. For now it proves the session works: signed-out visitors go back to "/".
 */
export default function CoverPage() {
  return (
    <Stage>
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, background: "var(--bd-teak)" }} />
      {/* Reading the session cookie must happen inside <Suspense> when cacheComponents is on. */}
      <Suspense fallback={null}>
        <SignedInCover />
      </Suspense>
      <PaperOverlay vignette="radial-gradient(ellipse at 50% 40%, rgba(251,227,176,0.25), rgba(28,18,16,0.45) 100%)" />
    </Stage>
  );
}

async function SignedInCover() {
  // Note: this only checks the 1-hour access cookie. When it has expired the player is sent to
  // sign in again; the refresh-and-retry gate is part of the frontend-shell phase.
  const sub = await getSessionSub();
  if (!sub) redirect("/");

  return (
    <section
      className="paper"
      aria-labelledby="cover-title"
      style={{
        position: "absolute", left: 390, top: 200, width: 500, padding: "40px 44px", boxSizing: "border-box",
        transform: "rotate(-1deg)", display: "flex", flexDirection: "column", gap: 16, zIndex: 1,
      }}
    >
      <h1 id="cover-title" style={{ margin: 0, fontSize: 44, color: "var(--bd-chilli)", lineHeight: 1 }}>
        Grandma’s recipe book
      </h1>
      <p style={{ margin: 0, fontSize: 22, lineHeight: 1.3 }}>
        You’re signed in. The book cover and dish list are still being cooked up.
      </p>
      <SignOutButton />
    </section>
  );
}
