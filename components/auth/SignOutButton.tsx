"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authApi } from "@/lib/api/client";

/**
 * POST /api/auth/signout, then back to the Start game screen (/login).
 * `variant="tag"` is the big red paper button; `variant="link"` is a small text link for corners.
 */
export function SignOutButton({ variant = "tag" }: { variant?: "tag" | "link" }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function signOut() {
    setPending(true);
    // The route always clears the cookies (it only fails the origin check), so leave either way.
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
