"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { SIGNED_OUT_CODES, meApi, type ApiError } from "@/lib/api/client";
import type { ProgressResponse } from "@/lib/api/types";

type State =
  | { kind: "loading" }
  | { kind: "ready"; progress: ProgressResponse }
  | { kind: "error"; error: ApiError };

/**
 * Loads GET /api/me/progress for a recipe-book screen.
 * Signed out (even after a silent refresh) -> goes to /login. Other errors -> `error` + `retry()`.
 */
export function useProgress() {
  const router = useRouter();
  const [state, setState] = useState<State>({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    meApi.progress().then((res) => {
      if (cancelled) return;
      if (res.ok) setState({ kind: "ready", progress: res.data });
      else if (SIGNED_OUT_CODES.has(res.error.code)) router.replace("/login");
      else setState({ kind: "error", error: res.error });
    });
    return () => {
      cancelled = true;
    };
  }, [attempt, router]);

  const retry = useCallback(() => {
    setState({ kind: "loading" });
    setAttempt((n) => n + 1);
  }, []);

  return { state, retry };
}
