// The footer button to carry the cooked dish to the serve table; disabled with a count until every step is done.
export function ServeTableButton({ allDone, stepsLeft, moving, onGo }: { allDone: boolean; stepsLeft: number; moving: boolean; onGo: () => void }) {
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 700, display: "flex", justifyContent: "center" }}>
      {allDone ? (
        <button type="button" className="tag kitchen-btn" onClick={onGo} disabled={moving}>
          {moving ? "Carrying it out…" : "To the serve table"}
        </button>
      ) : (
        <button type="button" className="tag off kitchen-btn" disabled>{`To the serve table (${stepsLeft} left)`}</button>
      )}
    </div>
  );
}
