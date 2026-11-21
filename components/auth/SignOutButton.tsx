"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authApi } from "@/lib/api/client";

/** POST /api/auth/signout, then back to the Start game screen. */
export function SignOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function signOut() {
    setPending(true);
    // The route always clears the cookies (it only fails the origin check), so leave either way.
    await authApi.signOut();
    router.replace("/");
    router.refresh();
  }

  return (
    <button type="button" className="tag" onClick={signOut} disabled={pending} style={{ alignSelf: "flex-start" }}>
      {pending ? "Signing out…" : "Sign out"}
    </button>
  );
}
