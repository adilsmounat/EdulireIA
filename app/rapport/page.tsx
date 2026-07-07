"use client";

import { useEffect, useState } from "react";
import { Printer } from "lucide-react";
import { average, groupLabels, weakSkillsByGroup } from "@/lib/analysis";
import { loadCurrentAppState } from "@/lib/state-loader";
import type { AppState } from "@/types";
import { Card, Page, PageHeader, buttonClass } from "@/components/ui";

export default function RapportPage() {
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

  return (
    <Page>
      <div className="no-print">
        <PageHeader title="Rapport" subtitle="Septième et dernière étape : produisez la synthèse finale de la démarche, des résultats et des recommandations." />
        {warning && <p className="mb-4 rounded-lg bg-coral/10 p-3 text-sm text-coral">{warning}</p>}
        <button className={buttonClass} onClick={() => window.print()}><Printer className="h-4 w-4" />Exporter le rapport</button>
      </div>
      <Card className="mt-6 print:shadow-none">
        <h1 className="text-3xl font-bold">Synthèse pédagogique - EduLire IA</h1>
        <p className="mt-3 leading-7 text-ink/70">
          Ce rapport présente une expérimentation de personnalisation des activités de compréhension écrite avec l'appui d'une IA générative et analytique.
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <section>
            <h2 className="text-xl font-bold">Résultats globaux</h2>
            <p className="mt-2">Nombre d'élèves : {state.students.length}</p>
            <p>Moyenne du pré-test : {preAverage}/25</p>
            <p>Moyenne du post-test : {postAverage}/25</p>
            <p>Progression observée : {Math.round((postAverage - preAverage) * 10) / 10}</p>
          </section>
          <section>
            <h2 className="text-xl font-bold">Groupes constitués</h2>
            {(["G1", "G2", "G3"] as const).map((group) => (
              <p key={group} className="mt-2">
                {groupLabels[group]} : {state.students.filter((student) => student.groupName === group).length} élèves. Besoins prioritaires : {weakSkillsByGroup(state.students, group)}.
              </p>
            ))}
          </section>
          <section>
            <h2 className="text-xl font-bold">Activités générées</h2>
            <p className="mt-2">{state.activities.length} activité(s) générée(s), à vérifier et adapter avant usage en classe.</p>
          </section>
          <section>
            <h2 className="text-xl font-bold">Recommandations</h2>
            <p className="mt-2 leading-7">
              Renforcer les compétences faibles par groupe, maintenir des tâches graduées, alterner guidage et autonomie,
              et utiliser l'IA comme assistant de préparation tout en conservant la validation pédagogique de l'enseignant.
            </p>
          </section>
        </div>
      </Card>
    </Page>
  );
}
