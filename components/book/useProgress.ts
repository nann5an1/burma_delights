"use client";

import { useBffGet } from "@/components/data/useDataResponse";
import type { ProgressResponse } from "@/lib/api/types";

/** GET /api/me/progress for the recipe-book screens. See useBffGet for loading, errors and sign-out. */
export function useProgress() {
  return useBffGet<ProgressResponse>("/api/me/progress");
}
