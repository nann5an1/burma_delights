import { PAPER_CARD } from "@/components/paper/paperCard";

// Auntie's tip card for the current step.
export function AuntieTip({ tip }: { tip: string }) {
  return (
    <div style={{ position: "absolute", left: 820, top: 40, width: 320, padding: "14px 18px", boxSizing: "border-box", transform: "rotate(1.5deg)", isolation: "isolate", fontSize: 19, lineHeight: 1.3 }}>
      <span aria-hidden="true" style={{ ...PAPER_CARD, borderRadius: 6, boxShadow: "3px 5px 0 rgba(90,58,34,0.2)" }} />
      <span style={{ fontSize: 15, fontWeight: 700, color: "var(--bd-chilli)" }}>Auntie</span>
      <br />“{tip}”
    </div>
  );
}
