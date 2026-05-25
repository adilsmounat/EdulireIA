"use client";

import { isDemoMode } from "@/lib/demo-mode";
import { loadState, saveState } from "@/lib/storage";
import { loadTeacherState } from "@/lib/teacher-data";
import type { AppState } from "@/types";

export type LoadedAppState = {
  state: AppState;
  warning?: string;
};

export async function loadCurrentAppState(): Promise<LoadedAppState> {
  if (isDemoMode()) {
    return { state: loadState() };
  }

  try {
    const state = await loadTeacherState();
    saveState(state);
    return { state };
  } catch (error) {
    const detail = error instanceof Error ? error.message : "La requête Supabase a échoué.";
    return {
      state: loadState(),
      warning: `${detail} Les données locales de cette session restent affichées si elles existent.`
    };
  }
}
