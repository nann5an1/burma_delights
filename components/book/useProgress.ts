"use client";

import { useDataResponse } from "@/components/data/useDataResponse";
import type { ProgressResponse } from "@/lib/api/types";

// Loads the player's progress for the recipe book screens.
export function useProgress() {
  return useDataResponse<ProgressResponse>("/api/me/progress");
}
