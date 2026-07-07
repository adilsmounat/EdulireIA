"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { groupAverage, groupLabels, weakSkillsByGroup } from "@/lib/analysis";
import { loadCurrentAppState } from "@/lib/state-loader";
import type { AppState } from "@/types";
import { Card, Page, PageHeader, buttonClass } from "@/components/ui";
import { StudentTable } from "@/components/StudentTable";

export default function GroupesPage() {
  const [state, setState] = useState<AppState | null>(null);
  const [warning, setWarning] = useState("");

  useEffect(() => {
    loadCurrentAppState().then(({ state: loadedState, warning: loadWarning }) => {
      setState(loadedState);
      if (loadWarning) setWarning(loadWarning);
    });
  }, []);

  if (!state) return null;

  return (
    <Page>
      <PageHeader
        title="Groupes de besoin"
        subtitle="Deuxième étape : consultez la répartition des élèves en G1, G2 et G3 établie à partir du diagnostic initial."
      />
      {warning && <p className="mb-4 rounded-lg bg-coral/10 p-3 text-sm text-coral">{warning}</p>}
      <div className="mb-5 rounded-lg border border-teal/20 bg-teal/5 p-4 text-sm leading-6 text-ink">
        Règles de constitution : G1 de 0 à 9/25, G2 de 10 à 17/25 et G3 de 18 à 25/25. La conception des supports intervient à l’étape suivante.
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {(["G1", "G2", "G3"] as const).map((group) => {
          const students = state.students.filter((student) => student.groupName === group);
          return (
            <Card key={group}>
              <h2 className="text-xl font-bold">{groupLabels[group]}</h2>
              <p className="mt-3 text-3xl font-bold text-teal">{students.length}</p>
              <p className="text-sm text-ink/60">élève(s)</p>
              <p className="mt-3 text-sm text-ink/70">Moyenne : {groupAverage(state.students, group)}/25</p>
              <p className="mt-2 text-sm text-ink/70">Besoins dominants : {weakSkillsByGroup(state.students, group)}</p>
            </Card>
          );
        })}
      </div>
      <Card className="mt-6">
        <h2 className="text-xl font-bold">Répartition issue du diagnostic</h2>
        <div className="mt-4">
          <StudentTable students={[...state.students].sort((a, b) => a.totalScore - b.totalScore)} />
        </div>
      </Card>
      <div className="mt-6 flex justify-end">
        <Link className={buttonClass} href="/generation">Étape suivante : concevoir les supports</Link>
      </div>
    </Page>
  );
}
