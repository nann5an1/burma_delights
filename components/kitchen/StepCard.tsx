import { PAPER_CARD } from "@/components/paper/paperCard";
import type { KitchenStep } from "@/lib/api/types";
import type { KitchenState } from "@/lib/game/kitchen/types";

type StepMark = "done" | "burnt" | "cooking" | "now" | "todo";

const STEP_MARK_LABEL: Record<StepMark, string> = { done: "done", burnt: "done, but it burnt once", cooking: "cooking on the stove", now: "do this now", todo: "still to do" };

function stepMark(state: KitchenState, step: KitchenStep, index: number): StepMark {
  const record = state.records[step.id];
  if (record) return state.burns[step.id] ? "burnt" : "done";
  if (state.simmer?.stepId === step.id) return "cooking";
  return index === state.current ? "now" : "todo";
}

// Current step card: title, instruction, simmer timer and the row of step marks.
export function StepCard({ steps, state, focus, allDone, timerText, instruction }: {
  steps: readonly KitchenStep[]; state: KitchenState; focus: KitchenStep | null; allDone: boolean; timerText: string | null; instruction: string;
}) {
  const doneCount = steps.filter((s) => state.records[s.id]).length;
  const position = focus ? steps.indexOf(focus) + 1 : steps.length;
  const simmerPosition = steps.findIndex((s) => s.id === state.simmer?.stepId) + 1;

  return (
    <section aria-label="Current step" style={{ position: "absolute", left: 36, top: 36, width: 470, padding: "16px 22px 14px", boxSizing: "border-box", transform: "rotate(-1deg)", isolation: "isolate" }}>
      <span aria-hidden="true" style={PAPER_CARD} />
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, color: "var(--bd-ink-soft)" }}>
        <span>{allDone ? `all ${steps.length} steps done` : `step ${position} of ${steps.length}`}</span>
        {timerText && <span>step {simmerPosition} on the stove · {timerText}</span>}
      </div>
      <h2 style={{ margin: 0, fontSize: 26, fontWeight: 400, lineHeight: 1.05 }}>{allDone ? <strong className="step-keyword">Ready to serve</strong> : focus && <StepTitle title={focus.title} />}</h2>
      <p aria-live="polite" style={{ margin: "4px 0 0", fontSize: 18, lineHeight: 1.2 }}>{instruction}</p>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 8 }}>
        <ol aria-label={`Steps: ${doneCount} of ${steps.length} done`} style={{ listStyle: "none", display: "flex", gap: 6, margin: 0, padding: 0 }}>
          {steps.map((s, i) => {
            const mark = stepMark(state, s, i);
            return (
              <li key={s.id} className={`step-mark ${mark}`} title={`Step ${i + 1}: ${STEP_MARK_LABEL[mark]}`}>
                <span aria-hidden="true">{mark === "done" ? "✓" : mark === "burnt" ? "✕" : mark === "cooking" ? <PotIcon /> : i + 1}</span>
                <span className="sr-only">Step {i + 1}, {STEP_MARK_LABEL[mark]}</span>
              </li>
            );
          })}
        </ol>
        <div aria-hidden="true" style={{ display: "flex", gap: 10, fontSize: 14, color: "var(--bd-ink-soft)" }}>
          <span className="legend-item"><span className="step-mark done mini">✓</span>done</span>
          <span className="legend-item"><span className="step-mark cooking mini"><PotIcon size={10} /></span>on the stove</span>
          <span className="legend-item"><span className="step-mark now mini" />now</span>
        </div>
      </div>
    </section>
  );
}

function StepTitle({ title }: { title: string }) {
  const [keyword, ...rest] = title.split(" ");
  return (
    <>
      <strong className="step-keyword">{keyword}</strong>{rest.length > 0 ? ` ${rest.join(" ")}` : ""}
    </>
  );
}

function PotIcon({ size = 14 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 16 16" style={{ display: "block" }}>
      <path d="M2 7 h12 v4 q0 3 -3 3 h-6 q-3 0 -3 -3 Z M1 7 h14 M6 2 q-1 1.5 0 3 M10 2 q-1 1.5 0 3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
