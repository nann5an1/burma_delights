import { PAPER_CARD } from "@/components/paper/paperCard";
import { SignOutButton } from "./SignOutButton";

// Sign-out link pinned to the stage's top-right corner on every signed-in screen.
export function SignOutCorner({ guard }: { guard?: (signOut: () => void) => void }) {
  return (
    <div style={{ position: "absolute", right: 24, top: 10, zIndex: 15, padding: "2px 14px", fontSize: 18, isolation: "isolate" }}>
      <span aria-hidden="true" style={{ ...PAPER_CARD, boxShadow: "2px 3px 0 rgba(90,58,34,0.22)" }} />
      <SignOutButton variant="link" guard={guard} />
    </div>
  );
}
