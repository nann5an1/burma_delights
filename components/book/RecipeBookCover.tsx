"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SignOutButton } from "@/components/auth/SignOutButton";
import type { ProgressResponse } from "@/lib/api/types";
import { useProgress } from "./useProgress";

const DISH_LIST = "/recipe/choice";
const OPEN_MS = 900;

/**
 * Design "0b · Recipe book cover": the lacquer + gold book on Grandma's table.
 * "Open the book" swings the cover open (a CSS 3D rotateY around the spine), then turns to the dish list.
 * The cover's "N dishes · N festival" line comes from GET /api/me/progress, which also acts as the
 * sign-in check: a signed-out player is sent to /login.
 */
export function RecipeBookCover() {
  const router = useRouter();
  const { state } = useProgress();
  const [opening, setOpening] = useState(false);
  const done = useRef(false);

  // Start loading the dish list's code now, so the page turn is instant.
  useEffect(() => {
    router.prefetch(DISH_LIST);
  }, [router]);

  function goToDishList() {
    if (done.current) return;
    done.current = true;
    router.push(DISH_LIST);
  }

  function openBook() {
    if (opening) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return goToDishList();
    setOpening(true);
    // Fallback in case `transitionend` never fires (e.g. the tab is in the background).
    window.setTimeout(goToDishList, OPEN_MS + 150);
  }

  return (
    <>
      {/* The book. Same spot and tilt as the design; `perspective` gives the cover depth as it swings. */}
      <div
        style={{
          position: "absolute", left: 390, top: 120, width: 454, height: 574,
          transform: "rotate(-4deg)", perspective: 1800,
        }}
      >
        {/* shadow on the table */}
        <div aria-hidden="true" style={{ position: "absolute", left: 14, top: 14, width: 440, height: 560, borderRadius: 14, background: "rgba(28,18,16,0.35)" }} />
        {/* first page, revealed as the cover opens */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute", left: 0, top: 0, width: 440, height: 560, borderRadius: 14,
            background: "repeating-linear-gradient(#FFF8EC 0 39px, #EAD9BC 39px 41px)", border: "4px solid #D9B48F", boxSizing: "border-box",
          }}
        />
        {/* the lacquer cover */}
        <div
          role="img"
          aria-label="Grandma's recipe book"
          onTransitionEnd={(e) => {
            if (e.propertyName === "transform" && opening) goToDishList();
          }}
          style={{
            position: "absolute", left: 0, top: 0, width: 440, height: 560,
            transformOrigin: "left center",
            transform: opening ? "rotateY(-165deg)" : "rotateY(0deg)",
            transition: `transform ${OPEN_MS}ms cubic-bezier(.45,.05,.3,1)`,
            backfaceVisibility: "hidden",
          }}
        >
          <svg aria-hidden="true" width="440" height="560" viewBox="0 0 440 560" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <g filter="url(#rough)">
              <rect x="0" y="0" width="440" height="560" rx="14" fill="#8B1E16" stroke="#5A1510" strokeWidth="4" />
              <rect x="0" y="0" width="30" height="560" rx="10" fill="#6E1610" />
              <rect x="58" y="44" width="350" height="472" rx="8" fill="none" stroke="#D4A94E" strokeWidth="5" />
              <rect x="72" y="58" width="322" height="444" rx="6" fill="none" stroke="#D4A94E" strokeWidth="2" />
              <path
                d="M233 196 c-36 -8 -50 -38 -50 -62 c20 8 38 26 50 62 c12 -36 30 -54 50 -62 c0 24 -14 54 -50 62 Z M233 196 v-58"
                fill="none" stroke="#E8C77A" strokeWidth="4" strokeLinecap="round"
              />
              <path d="M120 470 q113 -26 226 0" fill="none" stroke="#D4A94E" strokeWidth="3" />
              <g fill="#D4A94E">
                <circle cx="100" cy="86" r="6" /><circle cx="366" cy="86" r="6" /><circle cx="100" cy="474" r="6" /><circle cx="366" cy="474" r="6" />
              </g>
            </g>
          </svg>
          <div style={{ position: "absolute", left: 10, top: 222, width: 420, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <div style={{ fontSize: 52, fontWeight: 700, lineHeight: 0.95, color: "#F2C14E" }}>Grandma’s<br />Recipe Book</div>
            <div className="my" lang="my" style={{ fontSize: 22, color: "#E8C77A", marginTop: 8 }}>အဖွား၏ ချက်ပြုတ်နည်းစာအုပ်</div>
            <div style={{ fontSize: 17, letterSpacing: "0.12em", color: "#E8C77A", marginTop: 60, minHeight: 24 }}>
              {state.kind === "ready" ? bookCount(state.progress) : ""}
            </div>
          </div>
        </div>
      </div>

      {/* Grandma's note with the button */}
      <aside
        className="paper"
        aria-label="Grandma"
        style={{ position: "absolute", left: 900, top: 120, width: 300, padding: "22px 24px", boxSizing: "border-box", transform: "rotate(2deg)" }}
      >
        <div style={{ fontSize: 16, color: "var(--bd-chilli)", fontWeight: 700 }}>Grandma</div>
        <p style={{ margin: "4px 0 16px", fontSize: 22, lineHeight: 1.3 }}>
          “This book has been in our family for three generations. Open it — let’s choose something to cook.”
        </p>
        <button type="button" className="tag" onClick={openBook} disabled={opening} style={{ transform: "rotate(-2deg)" }}>
          Open the book
        </button>
        {state.kind === "error" && (
          <p role="alert" className="form-error" style={{ marginTop: 12, fontSize: 16 }}>{state.error.message}</p>
        )}
      </aside>

      <div style={{ position: "absolute", right: 36, top: 14, fontSize: 18 }}>
        <SignOutButton variant="link" />
      </div>
    </>
  );
}

/** "6 dishes · 2 festival", as printed on the cover. */
function bookCount({ dishes }: ProgressResponse): string {
  const festival = dishes.filter((d) => d.festivalName !== null).length;
  const everyday = dishes.length - festival;
  const parts = [`${everyday} ${everyday === 1 ? "dish" : "dishes"}`];
  if (festival > 0) parts.push(`${festival} festival`);
  return parts.join(" · ");
}
