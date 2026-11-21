"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react";
import { BowlAndChopsticks, PageCorner } from "@/components/scenes/BookSpread";
import type { ProgressDish, ProgressResponse } from "@/lib/api/types";
import { DishCard, type CardSlot } from "./DishCard";
import { useProgress } from "./useProgress";

const CARDS_PER_PAGE = 4;

// Where the four cards sit, copied from the design boards.
// Page 1: the left page has the welcome text, so all four cards go on the right page.
const FIRST_PAGE_SLOTS: CardSlot[] = [
  { left: 676, top: 126, rotate: -1.5 },
  { left: 930, top: 120, rotate: 1.5 },
  { left: 684, top: 440, rotate: 1 },
  { left: 936, top: 446, rotate: -1.5 },
];
// Later pages: two cards on the left page, two on the right.
const LATER_PAGE_SLOTS: CardSlot[] = [
  { left: 160, top: 236, rotate: -1.5 },
  { left: 398, top: 244, rotate: 1.5 },
  { left: 680, top: 132, rotate: -1 },
  { left: 922, top: 140, rotate: 1.5 },
];

// Grandma's line when a festival dish is on the page (from the design). Keyed by dish slug.
const FESTIVAL_LINES: Record<string, string> = {
  htamane: "At Tabodwe the whole street makes htamane together — someone always gets stuck stirring the big pan!",
};

/**
 * Design "0c · Choose a dish": the open recipe book, filled from GET /api/me/progress.
 * The API decides every dish's status; this screen only lays the cards out, 4 per spread,
 * and turns pages. Tapping an open dish goes to its recipe page.
 */
export function DishChooser() {
  const { state, retry } = useProgress();
  const [page, setPage] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const turned = useRef(false);

  // After a page turn, move keyboard / screen-reader focus to the new page's heading.
  useEffect(() => {
    if (turned.current) headingRef.current?.focus();
  }, [page]);

  const progress = state.kind === "ready" ? state.progress : null;
  const pages = useMemo(() => (progress ? chunk(progress.dishes, CARDS_PER_PAGE) : []), [progress]);
  const nameOf = useMemo(() => {
    const names = new Map(progress?.dishes.map((d) => [d.id, d.name]));
    return (slug: string) => names.get(slug) ?? "the dish before";
  }, [progress]);

  function turnTo(next: number) {
    turned.current = true;
    setPage(next);
  }

  const breadcrumb = (
    <div style={{ position: "absolute", left: 36, top: 8, fontSize: 18, color: "var(--bd-sun)" }}>
      recipe book <span style={{ opacity: 0.6 }}>→ market → kitchen → serve → medal</span>
    </div>
  );

  if (!progress) {
    return (
      <>
        {breadcrumb}
        <BowlAndChopsticks />
        <section aria-live="polite" style={{ position: "absolute", left: 170, top: 130, width: 420 }}>
          <h1 style={{ margin: 0, fontSize: 48, fontWeight: 700, lineHeight: 1, color: "var(--bd-chilli)" }}>What shall we cook today?</h1>
          {state.kind === "error" ? (
            <>
              <p role="alert" className="form-error" style={{ marginTop: 16, fontSize: 21 }}>{state.error.message}</p>
              <button type="button" className="tag" onClick={retry} style={{ marginTop: 16 }}>Try again</button>
            </>
          ) : (
            <p style={{ margin: "14px 0 0", fontSize: 21 }}>Grandma is finding the right page…</p>
          )}
        </section>
      </>
    );
  }

  const current = pages[page] ?? [];
  const isFirst = page === 0;
  const hasNext = page < pages.length - 1;
  const slots = isFirst ? FIRST_PAGE_SLOTS : LATER_PAGE_SLOTS;

  return (
    <>
      {breadcrumb}
      {isFirst ? <BowlAndChopsticks /> : <PageCorner side="left" />}
      {hasNext && <PageCorner side="right" />}

      {isFirst ? (
        <FirstPageText progress={progress} headingRef={headingRef} />
      ) : (
        <div style={{ position: "absolute", left: 170, top: 120, width: 440 }}>
          <h1 ref={headingRef} tabIndex={-1} style={{ margin: 0, fontSize: 40, fontWeight: 700, lineHeight: 1, color: "var(--bd-chilli)", outline: "none" }}>
            More from Grandma’s kitchen
          </h1>
          <div style={{ fontSize: 18, color: "var(--bd-ink-soft)", marginTop: 6 }}>page {page + 1} of {pages.length}</div>
        </div>
      )}

      <ul aria-label={`Dishes on page ${page + 1}`} style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {current.map((dish, i) => (
          <li key={dish.id}>
            <DishCard dish={dish} slot={slots[i]} nameOf={nameOf} />
          </li>
        ))}
      </ul>

      {!isFirst && <LaterPageNote dishes={current} isLast={!hasNext} />}

      {/* Page navigation */}
      {isFirst ? (
        <div style={{ position: "absolute", left: 176, top: 690, fontSize: 18, color: "var(--bd-ink-soft)" }}>
          page 1 of {pages.length}
        </div>
      ) : (
        <button type="button" className="link-button" onClick={() => turnTo(page - 1)} style={{ ...navStyle, left: 176, top: 572, color: "var(--bd-clay)" }}>
          ← back to page {page}
        </button>
      )}
      {hasNext && (
        <button type="button" className="link-button" onClick={() => turnTo(page + 1)} style={{ ...navStyle, left: 968, top: 744, color: "var(--bd-sun)" }}>
          turn the page →
        </button>
      )}
    </>
  );
}

const navStyle: CSSProperties = {
  position: "absolute", fontSize: 22, fontWeight: 700, minHeight: 44, display: "flex", alignItems: "center", textDecoration: "none",
};

function FirstPageText({ progress, headingRef }: { progress: ProgressResponse; headingRef: Ref<HTMLHeadingElement> }) {
  const festival = progress.dishes.filter((d) => d.festivalName !== null).length;
  const { medals, open, dishes } = progress.totals;
  const first = progress.dishes[0]?.name.toLowerCase() ?? "the first dish";

  return (
    <section aria-labelledby="choose-title" style={{ position: "absolute", left: 170, top: 130, width: 420 }}>
      <h1 id="choose-title" ref={headingRef} tabIndex={-1} style={{ margin: 0, fontSize: 48, fontWeight: 700, lineHeight: 1, color: "var(--bd-chilli)", outline: "none" }}>
        What shall we cook today?
      </h1>
      <p style={{ margin: "14px 0 0", fontSize: 21, lineHeight: 1.35 }}>
        Each dish you master unlocks the next page. Festival dishes open on their special days.
      </p>
      <div style={{ marginTop: 18, fontSize: 19, color: "var(--bd-ink-soft)" }}>
        medals earned: {medals} · dishes open: {open} of {dishes}
        {festival > 0 && <> · {festival} festival {festival === 1 ? "dish" : "dishes"}</>}
      </div>
      <GrandmaNote style={{ marginTop: 26, width: 300, transform: "rotate(-2deg)" }}>
        {medals === 0
          ? `“Start with ${first}, little one. Every cook in our family learned it first.”`
          : `“${medals} ${medals === 1 ? "medal" : "medals"} already! Which one shall we try next?”`}
      </GrandmaNote>
    </section>
  );
}

function LaterPageNote({ dishes, isLast }: { dishes: ProgressDish[]; isLast: boolean }) {
  const festivalLine = dishes.map((d) => FESTIVAL_LINES[d.id]).find(Boolean);
  return (
    <>
      {festivalLine && (
        <GrandmaNote style={{ position: "absolute", left: 690, top: 478, width: 420, transform: "rotate(-1.5deg)" }}>
          “{festivalLine}”
        </GrandmaNote>
      )}
      {isLast && (
        <div style={{ position: "absolute", left: 176, top: 620, width: 420, fontSize: 18, color: "var(--bd-ink-soft)" }}>
          Every medal you earn opens the next dish.
        </div>
      )}
    </>
  );
}

function GrandmaNote({ children, style }: { children: ReactNode; style: CSSProperties }) {
  return (
    <div style={{ position: "relative", padding: "14px 16px", boxSizing: "border-box", isolation: "isolate", fontSize: 19, lineHeight: 1.3, ...style }}>
      <span
        aria-hidden="true"
        style={{ position: "absolute", inset: 0, zIndex: -1, background: "var(--bd-sun)", borderRadius: 4, filter: "url(#rough)", boxShadow: "3px 4px 0 rgba(90,58,34,0.25)" }}
      />
      {children} <span style={{ display: "block", color: "var(--bd-chilli)", fontWeight: 700 }}>— Grandma</span>
    </div>
  );
}

function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out.length ? out : [[]];
}
