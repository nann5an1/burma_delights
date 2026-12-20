"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { forgetResponse } from "@/components/data/responseCache";
import { SIGNED_OUT_CODES, sessionApi } from "@/lib/api/client";
import type { ServeResultResponse } from "@/lib/api/types";

// Serves the bowl with the chosen toppings and holds the medal result; the book's cached progress is dropped so the new medal shows there.
export function useServeDish(sessionId: string) {
  const router = useRouter();
  const [result, setResult] = useState<ServeResultResponse | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function serveTheBowl(garnishIds: string[], afterServe: () => void) {
    if (sending || result) return;
    setSending(true);
    setError(null);
    const res = await sessionApi.serveDish(sessionId, garnishIds);
    setSending(false);
    if (res.ok) {
      forgetResponse("/api/me/progress");
      afterServe();
      setResult(res.data);
    } else if (SIGNED_OUT_CODES.has(res.error.code)) {
      router.replace("/login");
    } else {
      setError(res.error.message);
    }
  }

  return { result, sending, error, serveTheBowl };
}
