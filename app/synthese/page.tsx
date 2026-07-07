"use client";

import { useEffect, useMemo, useState } from "react";
import { Clipboard, Printer } from "lucide-react";
import { average, groupAverage, groupLabels, weakSkillsByGroup } from "@/lib/analysis";
import { loadCurrentAppState } from "@/lib/state-loader";
import type { AppState } from "@/types";
import { Card, Page, PageHeader, buttonClass, secondaryButtonClass } from "@/components/ui";

export default function SynthesePage() {
  const [state, setState] = useState<AppState | null>(null);
  const [message, setMessage] = useState("");
  const [warning, setWarning] = useState("");

  useEffect(() => {
    loadCurrentAppState().then(({ state: loadedState, warning: loadWarning }) => {
      setState(loadedState);
      if (loadWarning) setWarning("Les données Supabase ne sont pas disponibles pour le moment. La synthèse utilise les données locales affichées.");
    });
  }, []);

  const synthesis = useMemo(() => {
    if (!state) return "";
    const preAverage = average(state.students.map((student) => student.totalScore));
    const postAverage = average(state.posttests.map((posttest) => posttest.totalScore));
    const gain = Math.round((postAverage - preAverage) * 10) / 10;
    const groups = (["G1", "G2", "G3"] as const)
      .map((group) => {
        const count = state.students.filter((student) => student.groupName === group).length;
        return `${groupLabels[group]} : ${count} élève(s), moyenne pré-test ${groupAverage(state.students, group)}/25, besoins dominants : ${weakSkillsByGroup(state.students, group)}.`;
      })
      .join("\n");

    return `1. Contexte de l'expérimentation
L'expérimentation EduLire IA porte sur la personnalisation des activités de compréhension écrite en sixième année primaire. Les élèves sont identifiés uniquement par des codes anonymes afin de protéger leurs données personnelles.

2. Diagnostic initial
Le pré-test a concerné ${state.students.length} élève(s). La moyenne initiale est de ${preAverage}/25. Les résultats permettent d'observer des besoins différenciés en compréhension explicite, inférence, lexique, reformulation et application.

3. Constitution des groupes
${groups}

4. Activités différenciées mises en œuvre
${state.activities.length} activité(s) différenciée(s) sont disponibles. Les supports sont adaptés aux profils G1, G2 et G3 : guidage renforcé pour G1, consolidation pour G2, approfondissement et justification pour G3.

5. Résultats observés
La moyenne du post-test est de ${postAverage}/25. Le gain moyen observé est de ${gain >= 0 ? "+" : ""}${gain} point(s).

6. Comparaison pré-test / post-test
La comparaison met en évidence les progressions individuelles et collectives. Les groupes ayant les besoins les plus marqués doivent être analysés avec attention afin de distinguer les progrès réels, les stagnations et les besoins de remédiation.

7. Conclusion pédagogique
Le dispositif aide l'enseignant à diagnostiquer, différencier, suivre et ajuster les activités. L'IA reste un assistant de préparation et d'analyse : la décision pédagogique appartient toujours à l'enseignant.

8. Limites et perspectives
Les résultats doivent être interprétés avec prudence selon la durée de l'expérimentation, le contexte de classe et les conditions de passation. Une perspective utile consiste à enrichir les traces qualitatives et à répéter l'évaluation après une nouvelle séquence.`;
  }, [state]);

  async function copySynthesis() {
    await navigator.clipboard.writeText(synthesis);
    setMessage("Synthèse copiée dans le presse-papiers.");
  }

  if (!state) return null;

  return (
    <Page>
      <div className="no-print">
        <PageHeader title="Synthèse pédagogique" subtitle="Générez une synthèse structurée à partir des données existantes, sans appel à OpenAI." />
        {warning && <p className="mb-4 rounded-lg bg-coral/10 p-3 text-sm text-coral">{warning}</p>}
        {message && <p className="mb-4 rounded-lg bg-teal/10 p-3 text-sm text-teal">{message}</p>}
        <div className="mb-5 flex flex-wrap gap-3">
          <button className={buttonClass} type="button" onClick={copySynthesis}><Clipboard className="h-4 w-4" />Copier la synthèse</button>
          <button className={secondaryButtonClass} type="button" onClick={() => window.print()}><Printer className="h-4 w-4" />Exporter / imprimer</button>
        </div>
      </div>
      <Card className="print:shadow-none">
        <pre className="whitespace-pre-wrap font-sans text-base leading-8 text-ink">{synthesis}</pre>
      </Card>
    </Page>
  );
}
