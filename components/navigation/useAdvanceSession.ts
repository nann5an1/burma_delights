"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SIGNED_OUT_CODES, type ApiResult } from "@/lib/api/client";

// Moves a cooking session to its next phase on the server, then walks to that phase's screen (Back returns to the previous phase).
export function useAdvanceSession(moveOnServer: () => Promise<ApiResult<unknown>>, nextHref: string) {
  const router = useRouter();
  const [moving, setMoving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function advanceToNextPhase(afterMove?: () => void) {
    if (moving) return;
    setMoving(true);
    setError(null);
    const res = await moveOnServer();

    if (res.ok) {
      afterMove?.();
      router.push(nextHref);
      return;
    }
    if (SIGNED_OUT_CODES.has(res.error.code)) {
      router.replace("/login");
      return;
    }
    setError(res.error.message);
    setMoving(false);
  }

  return { moving, error, advanceToNextPhase };
}
