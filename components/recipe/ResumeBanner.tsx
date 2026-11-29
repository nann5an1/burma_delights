import type { ActiveSessionStatus } from "@/lib/api/types";

const WHERE_YOU_LEFT_OFF: Record<ActiveSessionStatus, string> = {
  shopping: "at the market, with your basket",
  cooking: "in the kitchen, at the stove",
  serving: "at the serve table",
};

// Info note on the recipe page: this dish is already on the go, and the button carries on from where the player stopped.
export function ResumeBanner({ dishName, status }: { dishName: string; status: ActiveSessionStatus }) {
  return (
    <p
      role="status"
      style={{
        margin: "4px 0 0", padding: "8px 12px", fontSize: 17, lineHeight: 1.3,
        background: "rgba(251,227,176,0.55)", borderLeft: "4px solid var(--bd-chilli)",
      }}
    >
      <strong>You’re already making this {dishName.toLowerCase()}.</strong> We’ll pick up where you left off: {WHERE_YOU_LEFT_OFF[status]}.
    </p>
  );
}
