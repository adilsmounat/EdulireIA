import Link from "next/link";
import { ArrowRight, CheckCircle2, HandHeart } from "lucide-react";
import { DemoButton } from "@/components/DemoButton";
import { Card, Page } from "@/components/ui";

const methodology = [
  ["Diagnostic initial", "Saisir ou importer les résultats du pré-test afin d’identifier les besoins des élèves."],
  ["Groupes de besoin", "Répartir les élèves en G1, G2 et G3 selon les résultats du diagnostic."],
  ["Conception des supports", "Créer des textes, des questions et des activités adaptés à chaque groupe."],
  ["Expérimentation", "Mettre en œuvre les supports différenciés avec les élèves."],
  ["Évaluation", "Saisir les résultats du post-test après l’expérimentation."],
  ["Analyse de l’évolution", "Comparer de façon descriptive les résultats du pré-test et du post-test."],
  ["Rapport", "Produire la synthèse finale de la démarche et des résultats."]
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
            Du pré-test au post-test, EduLire IA aide l'enseignant à diagnostiquer les besoins, constituer les groupes G1,
            G2 et G3, proposer des activités différenciées et suivre les progrès des élèves.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/login" className="inline-flex items-center gap-2 rounded-lg bg-teal px-5 py-3 font-semibold text-white shadow-soft transition hover:bg-teal/90">
              Se connecter / Créer un compte enseignant
              <ArrowRight className="h-5 w-5" />
            </Link>
            <DemoButton />
          </div>
        </div>
        <div className="rounded-lg border border-black/10 bg-white p-5 shadow-soft">
          <div className="grid gap-3">
            {methodology.map(([step, description], index) => (
              <div key={step} className="flex items-start gap-4 rounded-lg border border-black/10 bg-paper p-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-ink font-bold text-white">{index + 1}</span>
                <span>
                  <span className="font-semibold text-ink">{step}</span>
                  <span className="mt-1 block text-sm leading-5 text-ink/65">{description}</span>
                </span>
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
          <h2 className="mt-4 text-2xl font-bold">L'IA assiste l'enseignant dans la préparation et l'analyse</h2>
          <p className="mt-3 max-w-4xl leading-7 text-white/75">
          L'IA assiste l'enseignant dans la préparation et l'analyse, mais ne le remplace pas dans la décision pédagogique.
          Le choix final, l'adaptation au contexte de classe et la validation restent sous la responsabilité professionnelle de l'enseignant.
        </p>
      </section>
    </Page>
  );
}
