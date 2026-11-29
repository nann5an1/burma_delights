import { CharacterNote } from "@/components/paper/CharacterNote";
import type { ProgressDish } from "@/lib/api/types";

const FESTIVAL_LINES: Record<string, string> = {
  htamane: "At Tabodwe the whole street makes htamane together — someone always gets stuck stirring the big pan!",
};

// Notes on later book pages: Grandma's festival story for a festival dish, and a hint on the last page.
export function LaterPageNote({ dishes, isLast }: { dishes: ProgressDish[]; isLast: boolean }) {
  const festivalLine = dishes.map((d) => FESTIVAL_LINES[d.id]).find(Boolean);
  return (
    <>
      {festivalLine && (
        <CharacterNote who="Grandma" variant="signs" style={{ position: "absolute", left: 690, top: 478, width: 420, transform: "rotate(-1.5deg)", fontSize: 19 }}>
          {festivalLine}
        </CharacterNote>
      )}
      {isLast && (
        <div style={{ position: "absolute", left: 176, top: 620, width: 420, fontSize: 18, color: "var(--bd-ink-soft)" }}>
          Every medal you earn opens the next dish.
        </div>
      )}
    </>
  );
}
