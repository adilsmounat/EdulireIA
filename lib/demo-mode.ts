"use client";

const DEMO_KEY = "edulire-ia-demo-mode";

export function enableDemoMode() {
  window.localStorage.setItem(DEMO_KEY, "true");
}

export function disableDemoMode() {
  window.localStorage.removeItem(DEMO_KEY);
  window.sessionStorage.removeItem(DEMO_KEY);
}

export function isDemoMode() {
  if (typeof window === "undefined") return false;
  // Keep accepting the former session key so an already-open deployment can
  // migrate smoothly to persistent demonstration mode.
  const enabled = window.localStorage.getItem(DEMO_KEY) === "true" || window.sessionStorage.getItem(DEMO_KEY) === "true";
  if (enabled) window.localStorage.setItem(DEMO_KEY, "true");
  return enabled;
}
