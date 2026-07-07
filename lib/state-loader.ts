"use client";

import { isDemoMode } from "@/lib/demo-mode";
import { demoState } from "@/lib/demo-data";
import { loadState, saveState } from "@/lib/storage";
import { loadTeacherState } from "@/lib/teacher-data";
import type { AppState } from "@/types";

export type LoadedAppState = {
  state: AppState;
  warning?: string;
};

export async function loadCurrentAppState(): Promise<LoadedAppState> {
  if (isDemoMode()) {
    const localDemoState = loadState();
    if (localDemoState.students.length) return { state: localDemoState };

    // The embedded dataset is the source of truth and requires no network.
    saveState(demoState);
    return { state: demoState };
  }

  try {
    const state = await loadTeacherState();
    if (!state.students.length && !state.activities.length) {
      return {
        state: demoState,
        warning: "Aucune donnée Supabase n'est encore disponible. Des données fictives anonymisées sont affichées pour illustrer le fonctionnement."
      };
    }
    saveState(state);
    return { state };
  } catch (error) {
    const detail = error instanceof Error ? error.message : "La requête Supabase a échoué.";
    const localState = loadState();
    return {
      state: localState.students.length || localState.activities.length ? localState : demoState,
      warning: `${detail} Des données locales ou fictives restent affichées afin que l'application demeure utilisable.`
    };
  }
}
