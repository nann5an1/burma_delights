import { getJson, type ApiResult } from "@/lib/api/client";

type Entry = { at: number; request: Promise<ApiResult<unknown>>; data?: unknown };

const entries = new Map<string, Entry>();

// The data from a successful response still fresh enough to show without refetching, if any.
export function readFreshData<T>(path: string, maxAgeMs: number): T | undefined {
  const entry = entries.get(path);
  return entry && "data" in entry && Date.now() - entry.at <= maxAgeMs ? (entry.data as T) : undefined;
}

// Shares one GET per path between screens for maxAgeMs; failed responses are never kept.
export function getJsonShared<T>(path: string, maxAgeMs: number): Promise<ApiResult<T>> {
  const cached = entries.get(path);
  if (cached && Date.now() - cached.at <= maxAgeMs) return cached.request as Promise<ApiResult<T>>;

  const entry: Entry = { at: Date.now(), request: getJson<T>(path) };
  entries.set(path, entry);
  entry.request.then((res) => {
    if (res.ok) entry.data = res.data;
    else if (entries.get(path) === entry) entries.delete(path);
  });
  return entry.request as Promise<ApiResult<T>>;
}

export function forgetResponse(path: string) {
  entries.delete(path);
}
