"use client";

import { computeTotal, progressionFor } from "@/lib/analysis";
import { isDemoMode } from "@/lib/demo-mode";
import type { AppState, PostTestResult, StudentResult } from "@/types";

const STORAGE_KEY = "edulire-ia-state-v2";
// Incremented when the embedded demonstration dataset changes materially, so
// browsers do not keep displaying obsolete activities from a previous deploy.
const DEMO_STORAGE_KEY = "edulire-ia-demo-state-v2";
export const emptyState: AppState = {
  students: [],
  posttests: [],
  activities: []
};

export function loadState(): AppState {
  if (typeof window === "undefined") return emptyState;
  const stored = isDemoMode()
    ? window.localStorage.getItem(DEMO_STORAGE_KEY)
    : window.sessionStorage.getItem(STORAGE_KEY);
  if (!stored) return emptyState;

  try {
    const parsed = JSON.parse(stored) as AppState;
    return {
      students: parsed.students || [],
      posttests: parsed.posttests || [],
      activities: parsed.activities || []
    };
  } catch {
    return emptyState;
  }
}

export function saveState(state: AppState) {
  const serializedState = JSON.stringify(state);
  if (isDemoMode()) {
    window.localStorage.setItem(DEMO_STORAGE_KEY, serializedState);
    return;
  }
  window.sessionStorage.setItem(STORAGE_KEY, serializedState);
}

export function clearState() {
  if (isDemoMode()) {
    window.localStorage.removeItem(DEMO_STORAGE_KEY);
    return;
  }
  window.sessionStorage.removeItem(STORAGE_KEY);
}

export function normalizeStudent(student: Omit<StudentResult, "totalScore" | "groupName">): StudentResult {
  const totalScore = computeTotal(student);
  return { ...student, totalScore };
}

export function normalizePosttest(pretest: StudentResult, scores: Omit<PostTestResult, "totalScore" | "groupName" | "progression">): PostTestResult {
  const totalScore = computeTotal(scores);
  return {
    ...pretest,
    ...scores,
    totalScore,
    progression: progressionFor(pretest, totalScore)
  };
}
