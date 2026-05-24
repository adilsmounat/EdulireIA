"use client";

import { useRouter } from "next/navigation";
import { enableDemoMode } from "@/lib/demo-mode";
import { secondaryButtonClass } from "@/components/ui";

export function DemoButton() {
  const router = useRouter();

  function startDemo() {
    enableDemoMode();
    router.push("/dashboard");
  }

  return (
    <button className={secondaryButtonClass} type="button" onClick={startDemo}>
      Essayer en mode démonstration
    </button>
  );
}
