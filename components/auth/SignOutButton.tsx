"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authApi } from "@/lib/api/client";

// Signs out and returns to the start game screen; guard can ask the player to confirm first.
export function SignOutButton({ variant = "tag", guard }: { variant?: "tag" | "link"; guard?: (signOut: () => void) => void }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function signOutAndGoToLogin() {
    setPending(true);
    await authApi.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      className={variant === "tag" ? "tag" : "link-button"}
      onClick={() => (guard ? guard(signOutAndGoToLogin) : signOutAndGoToLogin())}
      disabled={pending}
      style={variant === "tag" ? { alignSelf: "flex-start" } : { color: "inherit" }}
    >
      {pending ? "Signing out…" : "Sign out"}
    </button>
  );
}
