"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { DataResponse } from "@/components/data/DataResponse";
import { JourneyTrail } from "@/components/navigation/JourneyTrail";
import { BowlAndChopsticks, PageCorner } from "@/components/scenes/BookSpread";
import { chunkIntoPages } from "@/lib/collections";
import { CARDS_PER_PAGE, FIRST_PAGE_SLOTS, LATER_PAGE_SLOTS } from "./bookLayout";
import { DishCard } from "./DishCard";
import { FirstPageText } from "./FirstPageText";
import { LaterPageNote } from "./LaterPageNote";
import { useProgress } from "./useProgress";

// Open recipe book with paged dish cards from the progress API.
export function DishChooser() {
  const { state, retry } = useProgress();
  const [page, setPage] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const turned = useRef(false);

  useEffect(() => {
    if (turned.current) headingRef.current?.focus();
  }, [page]);

  const progress = state.kind === "ready" ? state.data : null;
  const pages = useMemo(() => (progress ? chunkIntoPages(progress.dishes, CARDS_PER_PAGE) : []), [progress]);
  const nameOf = useMemo(() => {
    const names = new Map(progress?.dishes.map((d) => [d.id, d.name]));
    return (slug: string) => names.get(slug) ?? "the dish before";
  }, [progress]);

  function turnTo(next: number) {
    turned.current = true;
    setPage(next);
  }

  const breadcrumb = <JourneyTrail current="book" tone="sun" />;

  if (!progress) {
    return (
      <>
        {breadcrumb}
        <BowlAndChopsticks />
        <section aria-live="polite" style={{ position: "absolute", left: 170, top: 130, width: 420 }}>
          <h1 style={{ margin: 0, fontSize: 48, fontWeight: 700, lineHeight: 1, color: "var(--bd-chilli)" }}>What shall we cook today?</h1>
          <div style={{ marginTop: 16 }}>
            <DataResponse state={state} retry={retry} loading={<p style={{ margin: 0, fontSize: 21 }}>Grandma is finding the right page…</p>}>
              {() => null}
            </DataResponse>
          </div>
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
