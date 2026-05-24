import Link from "next/link";
import { ArrowRight, CheckCircle2, HandHeart } from "lucide-react";
import { DemoButton } from "@/components/DemoButton";
import { Card, Page } from "@/components/ui";

const addie = [
  "Analyse diagnostique",
  "Conception",
  "Développement",
  "Mise en œuvre",
  "Évaluation"
];

export default function Home() {
  return (
    <Page>
      <section className="grid items-center gap-10 py-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.08em] text-teal">Prototype PFE</p>
          <h1 className="mt-4 text-5xl font-bold leading-tight text-ink md:text-6xl">EduLire IA</h1>
          <p className="mt-4 text-2xl font-semibold text-sage">Personnaliser la compréhension écrite grâce à l'IA</p>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-ink/70">
            Un prototype pédagogique pour aider les enseignants de sixième année primaire à diagnostiquer les besoins,
            constituer des groupes, générer des activités différenciées et suivre les progrès.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/login" className="inline-flex items-center gap-2 rounded-lg bg-teal px-5 py-3 font-semibold text-white shadow-soft transition hover:bg-teal/90">
              Commencer
              <ArrowRight className="h-5 w-5" />
            </Link>
            <DemoButton />
          </div>
        </div>
        <div className="rounded-lg border border-black/10 bg-white p-5 shadow-soft">
          <div className="grid gap-3">
            {addie.map((step, index) => (
              <div key={step} className="flex items-center gap-4 rounded-lg border border-black/10 bg-paper p-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-ink font-bold text-white">{index + 1}</span>
                <span className="font-semibold text-ink">{step}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <CheckCircle2 className="h-8 w-8 text-teal" />
          <h2 className="mt-4 text-xl font-bold">Analyser</h2>
          <p className="mt-2 text-ink/70">Transformer les résultats du pré-test en indicateurs exploitables.</p>
        </Card>
        <Card>
          <CheckCircle2 className="h-8 w-8 text-coral" />
          <h2 className="mt-4 text-xl font-bold">Différencier</h2>
          <p className="mt-2 text-ink/70">Proposer des activités adaptées aux groupes G1, G2 et G3.</p>
        </Card>
        <Card>
          <CheckCircle2 className="h-8 w-8 text-gold" />
          <h2 className="mt-4 text-xl font-bold">Évaluer</h2>
          <p className="mt-2 text-ink/70">Comparer pré-test et post-test pour visualiser les progrès.</p>
        </Card>
      </section>

      <section className="mt-8 rounded-lg bg-ink p-6 text-white">
        <HandHeart className="h-8 w-8 text-gold" />
        <h2 className="mt-4 text-2xl font-bold">L'IA assiste l'enseignant, elle ne le remplace pas</h2>
        <p className="mt-3 max-w-4xl leading-7 text-white/75">
          EduLire IA fournit des analyses, des pistes d'activités et des synthèses. Le choix final, l'adaptation au contexte
          de classe et la validation pédagogique restent toujours sous la responsabilité professionnelle de l'enseignant.
        </p>
      </section>
    </Page>
  );
}
