"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { SIGNED_OUT_CODES, getJson, type ApiError } from "@/lib/api/client";
import { forgetResponse, getJsonShared, readFreshData } from "./responseCache";

export type DataState<T> =
  | { kind: "loading" }
  | { kind: "ready"; data: T }
  | { kind: "error"; error: ApiError };

// Fetches a signed-in BFF GET route, redirecting to /login when signed out; shareForMs reuses a recent response across screens.
export function useDataResponse<T>(path: string | null, { shareForMs = 0 }: { shareForMs?: number } = {}) {
  const router = useRouter();
  const [state, setState] = useState<DataState<T>>(() => {
    const fresh = path !== null && shareForMs > 0 ? readFreshData<T>(path, shareForMs) : undefined;
    return fresh === undefined ? { kind: "loading" } : { kind: "ready", data: fresh };
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (path === null) return;
    let cancelled = false;
    const request = shareForMs > 0 ? getJsonShared<T>(path, shareForMs) : getJson<T>(path);
    request.then((res) => {
      if (cancelled) return;
      if (res.ok) setState({ kind: "ready", data: res.data });
      else if (SIGNED_OUT_CODES.has(res.error.code)) router.replace("/login");
      else setState({ kind: "error", error: res.error });
    });
    return () => {
      cancelled = true;
    };
  }, [path, attempt, router, shareForMs]);

  const retry = useCallback(() => {
    if (path !== null) forgetResponse(path);
    setState({ kind: "loading" });
    setAttempt((n) => n + 1);
  }, [path]);

  return { state, retry };
}
