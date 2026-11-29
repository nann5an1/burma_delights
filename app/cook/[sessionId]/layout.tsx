import { Suspense } from "react";
import { CookSessionGate } from "@/components/cook/CookSessionGate";

// Every screen of one cooking session: the gate reads the session id and keeps the player on its current phase.
export default function CookLayout({ children }: LayoutProps<"/cook/[sessionId]">) {
  return (
    <Suspense fallback={null}>
      <CookSessionGate>{children}</CookSessionGate>
    </Suspense>
  );
}
