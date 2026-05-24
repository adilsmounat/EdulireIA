"use client";

import { computeTotal, progressionFor } from "@/lib/analysis";
import type { AppState, PostTestResult, StudentResult } from "@/types";

const STORAGE_KEY = "edulire-ia-state-v2";
export const emptyState: AppState = {
  students: [],
  posttests: [],
  activities: []
};

export function loadState(): AppState {
  if (typeof window === "undefined") return emptyState;
  const stored = window.sessionStorage.getItem(STORAGE_KEY);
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
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearState() {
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
