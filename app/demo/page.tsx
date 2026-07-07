"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { PlayCircle } from "lucide-react";
import { DemoButton } from "@/components/DemoButton";
import { Card, Page, PageHeader, buttonClass } from "@/components/ui";
import { demoState } from "@/lib/demo-data";
import { enableDemoMode } from "@/lib/demo-mode";
import { average } from "@/lib/analysis";

export default function DemoPage() {
  const router = useRouter();
  const preAverage = average(demoState.students.map((student) => student.totalScore));
  const postAverage = average(demoState.posttests.map((student) => student.totalScore));

  function startDemo() {
    enableDemoMode();
    router.push("/dashboard");
  }

  return (
    <Page>
      <PageHeader
        title="Mode démonstration"
        subtitle="Explorez EduLire IA avec une classe fictive anonymisée, des groupes G1/G2/G3, des activités différenciées et une comparaison pré-test / post-test."
      />
      <div className="mb-5 rounded-lg border border-gold/30 bg-gold/10 p-4 text-sm leading-6 text-ink">
        Ce mode démonstration utilise des données fictives afin d'illustrer le fonctionnement pédagogique du dispositif EduLire IA. Il ne nécessite pas d'appel à l'API OpenAI.
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        <Card><p className="text-sm text-ink/60">Élèves fictifs</p><p className="mt-2 text-3xl font-bold">{demoState.students.length}</p></Card>
        <Card><p className="text-sm text-ink/60">Moyenne pré-test</p><p className="mt-2 text-3xl font-bold">{preAverage}/25</p></Card>
        <Card><p className="text-sm text-ink/60">Moyenne post-test</p><p className="mt-2 text-3xl font-bold">{postAverage}/25</p></Card>
        <Card><p className="text-sm text-ink/60">Activités G1-G3</p><p className="mt-2 text-3xl font-bold">{demoState.activities.length}</p></Card>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <button className={buttonClass} type="button" onClick={startDemo}>
          <PlayCircle className="h-4 w-4" />
          Lancer la démonstration
        </button>
        <DemoButton />
        <Link className={buttonClass} href="/groupes">Voir les groupes et activités</Link>
      </div>
    </Page>
  );
}
