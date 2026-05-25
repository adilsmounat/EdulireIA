"use client";

import { useEffect, useState } from "react";
import { average, groupAverage, groupLabels, weakSkillsByGroup } from "@/lib/analysis";
import { loadCurrentAppState } from "@/lib/state-loader";
import type { AppState } from "@/types";
import { Card, Page, PageHeader, StatCard } from "@/components/ui";
import { StudentTable } from "@/components/StudentTable";

export default function AnalysePage() {
  const [state, setState] = useState<AppState | null>(null);
  const [warning, setWarning] = useState("");

  useEffect(() => {
    loadCurrentAppState().then(({ state: loadedState, warning: loadWarning }) => {
      setState(loadedState);
      if (loadWarning) setWarning(loadWarning);
    });
  }, []);
  if (!state) return null;

  const ranked = [...state.students].sort((a, b) => a.totalScore - b.totalScore);

  return (
    <Page>
      <PageHeader title="Analyse des groupes" subtitle="Les élèves sont classés par score total, puis répartis automatiquement en trois tiers : G1, G2 et G3." />
      {warning && <p className="mb-4 rounded-lg bg-coral/10 p-3 text-sm text-coral">{warning}</p>}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Moyenne générale" value={`${average(state.students.map((student) => student.totalScore))}/25`} />
        {(["G1", "G2", "G3"] as const).map((group) => (
          <StatCard key={group} label={`Moyenne ${group}`} value={`${groupAverage(state.students, group)}/25`} tone={group === "G1" ? "coral" : group === "G2" ? "gold" : "teal"} />
        ))}
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        {(["G1", "G2", "G3"] as const).map((group) => (
          <Card key={group}>
            <h2 className="text-xl font-bold">{groupLabels[group]}</h2>
            <p className="mt-2 text-sm text-ink/65">Compétences faibles : {weakSkillsByGroup(state.students, group)}</p>
          </Card>
        ))}
      </div>
      <Card className="mt-6">
        <h2 className="text-xl font-bold">Classement et attribution</h2>
        <div className="mt-4">
          <StudentTable students={ranked} />
        </div>
      </Card>
    </Page>
  );
}
