"use client";

import type { CSSProperties, ReactNode } from "react";
import type { ApiError } from "@/lib/api/client";
import type { DataState } from "./useDataResponse";

const RETRYABLE = new Set(["server_error", "service_unavailable", "rate_limited", "network_error"]);

type Props<T> = {
  state: DataState<T>;
  retry: () => void;
  children: (data: T) => ReactNode;
  loading?: ReactNode;
  errorActions?: (error: ApiError) => ReactNode;
  style?: CSSProperties;
};

// Renders loading, friendly error, or data for a BFF response.
export function DataResponse<T>({ state, retry, children, loading, errorActions, style }: Props<T>) {
  if (state.kind === "ready") return <>{children(state.data)}</>;

  if (state.kind === "loading") {
    return <div aria-live="polite" style={style}>{loading ?? <p style={{ margin: 0, fontSize: 21 }}>Just a moment…</p>}</div>;
  }

  const { error } = state;
  return (
    <div role="alert" style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 14, ...style }}>
      <p className="form-error" style={{ fontSize: 21 }}>{error.message}</p>
      {RETRYABLE.has(error.code) && (
        <button type="button" className="tag" onClick={retry}>Try again</button>
      )}
      {errorActions?.(error)}
    </div>
  );
}
