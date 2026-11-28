import type { Ref } from "react";
import { CharacterNote } from "@/components/paper/CharacterNote";
import type { ProgressResponse } from "@/lib/api/types";

// The recipe book's first page: the welcome, the player's medal totals and Grandma's advice.
export function FirstPageText({ progress, headingRef }: { progress: ProgressResponse; headingRef: Ref<HTMLHeadingElement> }) {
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
      <CharacterNote who="Grandma" variant="signs" style={{ marginTop: 26, width: 300, transform: "rotate(-2deg)", fontSize: 19 }}>
        {medals === 0
          ? `Start with ${first}, little one. Every cook in our family learned it first.`
          : `${medals} ${medals === 1 ? "medal" : "medals"} already! Which one shall we try next?`}
      </CharacterNote>
    </section>
  );
}
