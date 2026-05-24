"use client";

import { useEffect, useState } from "react";
import { average } from "@/lib/analysis";
import { loadState } from "@/lib/storage";
import type { AppState } from "@/types";
import { Card, Page, PageHeader, StatCard } from "@/components/ui";
import { GroupPie, GroupProgressChart, PrePostBar } from "@/components/Charts";

export default function DashboardPage() {
  const [state, setState] = useState<AppState | null>(null);

  useEffect(() => setState(loadState()), []);
  if (!state) return null;

  const preAverage = average(state.students.map((student) => student.totalScore));
  const postAverage = average(state.posttests.map((posttest) => posttest.totalScore));
  const progression = Math.round((postAverage - preAverage) * 10) / 10;

  return (
    <Page>
      <PageHeader title="Tableau de bord enseignant" subtitle="Une vue synthétique des résultats, des groupes de besoin et des progrès observés." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Nombre total d'élèves" value={state.students.length} />
        <StatCard label="Moyenne du pré-test" value={`${preAverage}/25`} tone="coral" />
        <StatCard label="Moyenne du post-test" value={`${postAverage}/25`} tone="sage" />
        <StatCard label="Progression moyenne" value={`+${progression}`} tone="gold" />
        <StatCard label="Élèves dans G1" value={state.students.filter((s) => s.groupName === "G1").length} tone="coral" />
        <StatCard label="Élèves dans G2" value={state.students.filter((s) => s.groupName === "G2").length} tone="gold" />
        <StatCard label="Élèves dans G3" value={state.students.filter((s) => s.groupName === "G3").length} tone="teal" />
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="text-xl font-bold">Répartition par groupe</h2>
          <GroupPie students={state.students} />
        </Card>
        <Card>
          <h2 className="text-xl font-bold">Évolution moyenne par groupe</h2>
          <GroupProgressChart students={state.students} posttests={state.posttests} />
        </Card>
        <Card className="lg:col-span-2">
          <h2 className="text-xl font-bold">Comparaison pré-test / post-test</h2>
          <PrePostBar students={state.students} posttests={state.posttests} />
        </Card>
      </div>
    </Page>
  );
}
