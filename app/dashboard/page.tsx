"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { average } from "@/lib/analysis";
import { loadCurrentAppState } from "@/lib/state-loader";
import type { AppState } from "@/types";
import { Card, Page, PageHeader, StatCard } from "@/components/ui";
import { GroupPie, GroupProgressChart, PrePostBar } from "@/components/Charts";

export default function DashboardPage() {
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
  const progression = Math.round((postAverage - preAverage) * 10) / 10;

  return (
    <Page>
      <PageHeader title="Tableau de bord" subtitle="Suivez la démarche méthodologique, du diagnostic initial jusqu’au rapport final." />
      {warning && <p className="mb-4 rounded-lg bg-coral/10 p-3 text-sm text-coral">{warning}</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Nombre total d'élèves" value={state.students.length} />
        <StatCard label="Moyenne du pré-test" value={`${preAverage}/25`} tone="coral" />
        <StatCard label="Moyenne du post-test" value={`${postAverage}/25`} tone="sage" />
        <StatCard label="Progression moyenne" value={`+${progression}`} tone="gold" />
        <StatCard label="Élèves dans G1" value={state.students.filter((s) => s.groupName === "G1").length} tone="coral" />
        <StatCard label="Élèves dans G2" value={state.students.filter((s) => s.groupName === "G2").length} tone="gold" />
        <StatCard label="Élèves dans G3" value={state.students.filter((s) => s.groupName === "G3").length} tone="teal" />
      </div>
      <Card className="mt-6">
        <h2 className="text-xl font-bold">Démarche méthodologique</h2>
        <p className="mt-2 text-sm text-ink/65">Suivez les étapes dans l’ordre pour passer du diagnostic à l’analyse descriptive de l’évolution des élèves.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { href: "/diagnostic", label: "Diagnostic initial" },
            { href: "/groupes", label: "Groupes de besoin" },
            { href: "/generation", label: "Conception des supports" },
            { href: "/experimentation", label: "Expérimentation" },
            { href: "/evaluation", label: "Évaluation" },
            { href: "/analyse", label: "Analyse de l’évolution" },
            { href: "/rapport", label: "Rapport" }
          ].map((link, index) => (
            <Link key={link.href} href={link.href} className="rounded-lg border border-black/10 bg-paper px-4 py-3 font-semibold text-ink transition hover:border-teal hover:bg-teal/10">
              <span className="mr-2 text-teal">{index + 1}.</span>{link.label}
            </Link>
          ))}
        </div>
      </Card>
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
