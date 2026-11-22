"use client";

import { useDataResponse } from "@/components/data/useDataResponse";
import type { ProgressResponse } from "@/lib/api/types";

/** GET /api/me/progress for the recipe-book screens. See useDataResponse for loading, errors and sign-out. */
export function useProgress() {
  return useDataResponse<ProgressResponse>("/api/me/progress");
}
