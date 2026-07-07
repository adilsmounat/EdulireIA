"use client";

import { useEffect, useState } from "react";
import { average } from "@/lib/analysis";
import { loadCurrentAppState } from "@/lib/state-loader";
import type { AppState } from "@/types";
import { Card, Page, PageHeader, StatCard } from "@/components/ui";
import { GroupProgressChart, PrePostBar } from "@/components/Charts";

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

  const preAverage = average(state.students.map((student) => student.totalScore));
  const postAverage = average(state.posttests.map((posttest) => posttest.totalScore));
  const evolution = Math.round((postAverage - preAverage) * 10) / 10;
  const improvedCount = state.posttests.filter((posttest) => posttest.progression > 0).length;
  const stableCount = state.posttests.filter((posttest) => posttest.progression === 0).length;

  return (
    <Page>
      <PageHeader
        title="Analyse de l’évolution"
        subtitle="Sixième étape : comparez de façon descriptive les résultats du pré-test et du post-test, individuellement et par groupe."
      />
      {warning && <p className="mb-4 rounded-lg bg-coral/10 p-3 text-sm text-coral">{warning}</p>}
      {!state.posttests.length && (
        <p className="mb-4 rounded-lg border border-gold/30 bg-gold/10 p-3 text-sm text-ink">
          Aucun résultat de post-test n’est encore disponible. Complétez d’abord l’étape Évaluation pour analyser l’évolution.
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Moyenne pré-test" value={`${preAverage}/25`} tone="coral" />
        <StatCard label="Moyenne post-test" value={`${postAverage}/25`} tone="teal" />
        <StatCard label="Évolution moyenne" value={`${evolution >= 0 ? "+" : ""}${evolution}`} tone="gold" />
        <StatCard label="Élèves en progression" value={improvedCount} tone="sage" />
        <StatCard label="Élèves stables" value={stableCount} />
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="text-xl font-bold">Évolution moyenne par groupe</h2>
          <p className="mt-2 text-sm text-ink/65">Comparaison descriptive des moyennes de G1, G2 et G3.</p>
          <GroupProgressChart students={state.students} posttests={state.posttests} />
        </Card>
        <Card>
          <h2 className="text-xl font-bold">Évolution individuelle</h2>
          <p className="mt-2 text-sm text-ink/65">Comparaison des scores de chaque élève avant et après l’expérimentation.</p>
          <PrePostBar students={state.students} posttests={state.posttests} />
        </Card>
      </div>
    </Page>
  );
}
