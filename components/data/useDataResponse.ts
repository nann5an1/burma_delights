"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { SIGNED_OUT_CODES, getJson, type ApiError } from "@/lib/api/client";

export type DataState<T> =
  | { kind: "loading" }
  | { kind: "ready"; data: T }
  | { kind: "error"; error: ApiError };

/**
 * Calls a signed-in BFF GET route (through getJson, so an expired access cookie is refreshed once).
 * - signed out (`not_signed_in` / `session_expired`) -> sends the player to /login
 * - anything else -> `{ kind: "error" }`, and `retry()` asks again
 * Pass `null` as the path to wait (e.g. until a URL parameter is known).
 */
export function useDataResponse<T>(path: string | null) {
  const router = useRouter();
  const [state, setState] = useState<DataState<T>>({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (path === null) return;
    let cancelled = false;
    getJson<T>(path).then((res) => {
      if (cancelled) return;
      if (res.ok) setState({ kind: "ready", data: res.data });
      else if (SIGNED_OUT_CODES.has(res.error.code)) router.replace("/login");
      else setState({ kind: "error", error: res.error });
    });
    return () => {
      cancelled = true;
    };
  }, [path, attempt, router]);

  const retry = useCallback(() => {
    setState({ kind: "loading" });
    setAttempt((n) => n + 1);
  }, []);

  return { state, retry };
}
