import Link from "next/link";
import type { LeaveWarning } from "@/components/navigation/useLeaveWarning";

// Breadcrumb from the recipe book to the kitchen, with links guarded against losing progress.
export function KitchenNav({ sessionId, leave }: { sessionId: string; leave: LeaveWarning }) {
  const marketHref = `/market?session=${encodeURIComponent(sessionId)}`;

  return (
    <nav aria-label="Where you are" style={{ position: "absolute", left: 36, top: 6, fontSize: 18, color: "var(--bd-ink-soft)" }}>
      <Link href="/recipe/choice" onClick={leave.guardLink("/recipe/choice")} style={{ opacity: 0.75, color: "inherit" }}>recipe book</Link>
      <span style={{ opacity: 0.6 }}> → </span>
      {sessionId ? (
        <Link href={marketHref} onClick={leave.guardLink(marketHref)} style={{ opacity: 0.75, color: "inherit" }}>
          market
        </Link>
      ) : (
        <span style={{ opacity: 0.6 }}>market</span>
      )}
      <span style={{ opacity: 0.6 }}> →</span> kitchen <span style={{ opacity: 0.6 }}>→ serve → medal</span>
    </nav>
  );
}
