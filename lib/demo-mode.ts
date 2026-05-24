"use client";

const DEMO_KEY = "edulire-ia-demo-mode";

export function enableDemoMode() {
  window.sessionStorage.setItem(DEMO_KEY, "true");
}

export function disableDemoMode() {
  window.sessionStorage.removeItem(DEMO_KEY);
}

export function isDemoMode() {
  if (typeof window === "undefined") return false;
  return window.sessionStorage.getItem(DEMO_KEY) === "true";
}
