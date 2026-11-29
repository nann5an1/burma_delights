import { PAPER_CARD } from "@/components/paper/paperCard";

// Asks the player to confirm leaving the kitchen, since cooking progress isn't saved yet.
export function LeaveToast({ onStay, onLeave }: { onStay: () => void; onLeave: () => void }) {
  return (
    <div role="status" className="kitchen-toast">
      <span aria-hidden="true" style={{ ...PAPER_CARD, background: "var(--bd-sun)" }} />
      <p style={{ margin: 0, fontSize: 19, lineHeight: 1.25, flex: 1 }}>
        <strong>Your cooking isn&apos;t saved yet.</strong> If you leave the kitchen now, you&apos;ll start this dish&apos;s steps again.
      </p>
      <button type="button" className="tag kitchen-btn" onClick={onStay}>Keep cooking</button>
      <button type="button" className="tag off kitchen-btn" onClick={onLeave}>Leave</button>
    </div>
  );
}
