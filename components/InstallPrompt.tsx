"use client";

import { CheckCircle2, MonitorDown } from "lucide-react";
import { useEffect, useState } from "react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

type InstallPWAButtonProps = {
  compact?: boolean;
};

function isStandaloneDisplay() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    ("standalone" in window.navigator && window.navigator.standalone === true)
  );
}

export function InstallPWAButton({ compact = false }: InstallPWAButtonProps) {
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    if (isStandaloneDisplay()) {
      setInstalled(true);
      return;
    }

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
    };

    const handleDisplayModeChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setInstalled(true);
        setInstallEvent(null);
      }
    };

    const handleAppInstalled = () => {
      setInstalled(true);
      setInstallEvent(null);
    };

    const standaloneQuery = window.matchMedia("(display-mode: standalone)");
    const fullscreenQuery = window.matchMedia("(display-mode: fullscreen)");
    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    standaloneQuery.addEventListener("change", handleDisplayModeChange);
    fullscreenQuery.addEventListener("change", handleDisplayModeChange);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
      standaloneQuery.removeEventListener("change", handleDisplayModeChange);
      fullscreenQuery.removeEventListener("change", handleDisplayModeChange);
    };
  }, []);

  async function installApp() {
    if (!installEvent) return;
    try {
      await installEvent.prompt();
      await installEvent.userChoice;
      setInstallEvent(null);
    } catch {
      setInstallEvent(null);
    }
  }

  if (installed) {
    return (
      <span
        className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-sage/20 bg-white px-3 py-2 text-sm font-semibold text-sage shadow-soft"
        aria-live="polite"
      >
        <CheckCircle2 className="h-4 w-4 shrink-0" />
        <span className="whitespace-nowrap">{compact ? "Déjà installée" : "EduLire IA est déjà installée sur cet appareil."}</span>
      </span>
    );
  }

  if (!installEvent) return null;

  return (
    <button
      type="button"
      onClick={installApp}
      className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-teal/20 bg-white px-3 py-2 text-sm font-semibold text-teal shadow-soft transition hover:border-teal/40 hover:bg-teal/5"
      aria-label="Installer EduLire IA sur cet ordinateur"
    >
      <MonitorDown className="h-4 w-4 shrink-0" />
      <span className="whitespace-nowrap">Installer EduLire IA</span>
      {!compact && (
        <span className="hidden max-w-48 text-left text-xs font-medium leading-tight text-ink/55 xl:inline">
          Installez EduLire IA sur votre ordinateur pour y accéder plus rapidement.
        </span>
      )}
    </button>
  );
}

export const InstallPrompt = InstallPWAButton;
