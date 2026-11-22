"use client";

import type { CSSProperties, ReactNode } from "react";
import type { ApiError } from "@/lib/api/client";
import type { DataState } from "./useDataResponse";

// Errors that might go away if the player simply asks again. Others (bad input, locked, not found)
// won't, so "Try again" isn't offered for them.
const RETRYABLE = new Set(["server_error", "service_unavailable", "rate_limited", "network_error"]);

type Props<T> = {
  state: DataState<T>;
  retry: () => void;
  /** What to show for a successful response. */
  children: (data: T) => ReactNode;
  /** What to show while waiting. */
  loading?: ReactNode;
  /** Extra things under an error message, e.g. a link back. Gets the error so it can depend on the code. */
  errorActions?: (error: ApiError) => ReactNode;
  /** Where the loading and error states sit (e.g. an absolute spot on the stage). Data renders as-is. */
  style?: CSSProperties;
};

/**
 * Renders any BFF response the same way: loading text, the server's friendly error message
 * (with "Try again" when trying again could help), or the data.
 * Only `code` is used for decisions; the player only ever sees `message`.
 */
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
