"use client";

import { useDataResponse } from "@/components/data/useDataResponse";
import type { ProgressResponse } from "@/lib/api/types";

const SHARE_PROGRESS_MS = 30_000;

// Loads the player's progress for the recipe book screens, reusing the cover's fetch when the book opens.
export function useProgress() {
  return useDataResponse<ProgressResponse>("/api/me/progress", { shareForMs: SHARE_PROGRESS_MS });
}
