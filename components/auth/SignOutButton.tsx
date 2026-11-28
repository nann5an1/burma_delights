"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authApi } from "@/lib/api/client";

// Signs out and returns to the start game screen.
export function SignOutButton({ variant = "tag" }: { variant?: "tag" | "link" }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function signOut() {
    setPending(true);
    await authApi.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      className={variant === "tag" ? "tag" : "link-button"}
      onClick={signOut}
      disabled={pending}
      style={variant === "tag" ? { alignSelf: "flex-start" } : { color: "inherit" }}
    >
      {pending ? "Signing out…" : "Sign out"}
    </button>
  );
}
