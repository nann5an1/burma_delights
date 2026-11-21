import type { Metadata } from "next";
import { SignUpFlow } from "@/components/auth/SignUpFlow";
import { PaperOverlay } from "@/components/paper/PaperFilters";
import { SignUpScene } from "@/components/scenes/SignUpScene";
import { Stage } from "@/components/stage/Stage";

export const metadata: Metadata = { title: "Create an account · Burma Delights" };

/** Design "0a · Create an account": email + password, then the 6-digit code, then the recipe book. */
export default function SignUpPage() {
  return (
    <Stage>
      <SignUpScene />
      <SignUpFlow />
      <PaperOverlay vignette="radial-gradient(ellipse at center, transparent 55%, rgba(90,58,34,.38) 100%)" />
    </Stage>
  );
}
