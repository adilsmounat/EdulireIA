"use client";

import { FormEvent, useEffect, useState } from "react";
import { Save, Sparkles } from "lucide-react";
import { groupAverage, groupLabels, skillLabels, weakSkillsByGroup } from "@/lib/analysis";
import { loadCurrentAppState } from "@/lib/state-loader";
import { saveState } from "@/lib/storage";
import type { AppState, GeneratedActivity, GenerationResult, GroupName, GroupPromptPayload } from "@/types";
import { Card, Page, PageHeader, buttonClass, inputClass, secondaryButtonClass } from "@/components/ui";

function generationToContent(result: GenerationResult) {
  if (result.groupVersions) {
    const groupContent = (["G1", "G2", "G3"] as const)
      .map((group) => {
        const version = result.groupVersions?.[group];
        if (!version) return "";
        return `${groupLabels[group]}

Chemin adapté au groupe

Texte :
${version.text}

Questions :
${version.questions.map((item, index) => `${index + 1}. ${item.question}`).join("\n")}

Réponses attendues :
${version.questions.map((item, index) => `${index + 1}. ${item.expectedAnswer}`).join("\n")}

Feedback pédagogique :
${version.feedbackPedagogique}`;
      })
      .filter(Boolean)
      .join("\n\n---\n\n");
    return `Thème commun : ${result.theme}\n\nObjectif commun : ${result.objectifCommun || "Comprendre le texte proposé."}\n\n${groupContent}`;
  }

  return `Texte généré :
${result.texte}

Questions de compréhension :
${result.questions.map((item, index) => `${index + 1}. ${item.question}`).join("\n")}

Réponses attendues :
${result.questions.map((item, index) => `${index + 1}. ${item.expectedAnswer}`).join("\n")}

Feedback pédagogique :
${result.feedbackPedagogique}

Activités différenciées :
${result.activitesDifferenciees
  .map((activity) => `${activity.group} - ${activity.objective}\n${activity.instructions.map((instruction) => `- ${instruction}`).join("\n")}`)
  .join("\n\n")}`;
}

function errorMessageFromCode(code?: string) {
  const messages: Record<string, string> = {
    missing_api_key: "La génération IA est momentanément indisponible. Une activité prédéfinie vous est proposée afin de poursuivre le travail.",
    insufficient_quota: "La génération IA est momentanément indisponible. Une activité prédéfinie vous est proposée afin de poursuivre le travail.",
    invalid_api_key: "La génération IA est momentanément indisponible. Une activité prédéfinie vous est proposée afin de poursuivre le travail.",
    rate_limited: "La génération IA est momentanément indisponible. Une activité prédéfinie vous est proposée afin de poursuivre le travail.",
    empty_response: "OpenAI a renvoyé une réponse vide. Réessayez avec un thème plus précis.",
    invalid_response: "La réponse IA n'a pas pu être lue correctement. Réessayez.",
    missing_fields: "Le thème et le groupe cible sont obligatoires.",
    openai_request_failed: "La génération IA est momentanément indisponible. Une activité prédéfinie vous est proposée afin de poursuivre le travail."
  };

  return messages[code || ""] || "La génération de l'activité a échoué. Vérifiez la configuration OpenAI ou réessayez.";
}

function buildGroupPayload(state: AppState): GroupPromptPayload[] {
  return (["G1", "G2", "G3"] as const).map((group) => {
    const students = state.students.filter((student) => student.groupName === group);
    return {
      group,
      count: students.length,
      averageScore: groupAverage(state.students, group),
      weakSkills: weakSkillsByGroup(state.students, group),
      students: students.map((student) => ({
        name: student.name,
        totalScore: student.totalScore
      }))
    };
  });
}

function firstWords(value: string, maxLength = 70) {
  const compact = value.replace(/\s+/g, " ").trim();
  return compact.length > maxLength ? `${compact.slice(0, maxLength - 1)}...` : compact;
}

function GroupResultCard({ activity, group }: { activity: GeneratedActivity; group: GroupName }) {
  const version = activity.result?.groupVersions?.[group];
  if (!version) return null;

  return (
    <section className="rounded-lg border border-black/10 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-bold text-ink">{groupLabels[group]}</h3>
        <span className="rounded-full bg-teal/10 px-3 py-1 text-xs font-semibold text-teal">{activity.difficulty}</span>
      </div>
      <p className="mt-3 rounded-lg bg-gold/10 p-3 text-sm font-semibold text-ink">Chemin adapté au groupe</p>
      <div className="mt-4 grid gap-4 text-sm leading-6 text-ink/80">
        <div>
          <p className="font-bold text-ink">Texte</p>
          <p className="mt-1 whitespace-pre-wrap">{version.text}</p>
        </div>
        <div>
          <p className="font-bold text-ink">Questions</p>
          <ol className="mt-2 grid list-decimal gap-2 pl-5">
            {version.questions.map((item, index) => (
              <li key={`${activity.id}-${group}-question-${index}`}>{item.question}</li>
            ))}
          </ol>
        </div>
        <div>
          <p className="font-bold text-ink">Réponses attendues</p>
          <ol className="mt-2 grid list-decimal gap-2 pl-5">
            {version.questions.map((item, index) => (
              <li key={`${activity.id}-${group}-answer-${index}`}>{item.expectedAnswer}</li>
            ))}
          </ol>
        </div>
        <div>
          <p className="font-bold text-ink">Feedback pédagogique</p>
          <p className="mt-1 whitespace-pre-wrap">{version.feedbackPedagogique}</p>
        </div>
      </div>
    </section>
  );
}

function ActivityResult({ activity }: { activity: GeneratedActivity }) {
  if (!activity.result) {
    return <pre className="mt-3 whitespace-pre-wrap font-sans text-sm leading-6 text-ink/80">{activity.content}</pre>;
  }

  if (activity.result.groupVersions) {
    return (
      <div className="mt-4 grid gap-4">
        {(["G1", "G2", "G3"] as const).map((group) => (
          <GroupResultCard key={`${activity.id}-${group}`} activity={activity} group={group} />
        ))}
        <button type="button" className={secondaryButtonClass} disabled title="Sauvegarde Supabase prévue dans une prochaine étape">
          <Save className="h-4 w-4" />
          Sauvegarder dans Supabase bientôt
        </button>
      </div>
    );
  }

  return (
    <div className="mt-4 grid gap-4 text-sm leading-6 text-ink/80">
      <section>
        <h3 className="font-bold text-ink">Texte généré</h3>
        <p className="mt-1 whitespace-pre-wrap">{activity.result.texte}</p>
      </section>
      <section>
        <h3 className="font-bold text-ink">Questions de compréhension</h3>
        <ol className="mt-2 grid list-decimal gap-2 pl-5">
          {activity.result.questions.map((item, index) => (
            <li key={`${activity.id}-question-${index}`}>{item.question}</li>
          ))}
        </ol>
      </section>
      <section>
        <h3 className="font-bold text-ink">Réponses attendues</h3>
        <ol className="mt-2 grid list-decimal gap-2 pl-5">
          {activity.result.questions.map((item, index) => (
            <li key={`${activity.id}-answer-${index}`}>{item.expectedAnswer}</li>
          ))}
        </ol>
      </section>
      <section>
        <h3 className="font-bold text-ink">Feedback pédagogique</h3>
        <p className="mt-1 whitespace-pre-wrap">{activity.result.feedbackPedagogique}</p>
      </section>
      <section>
        <h3 className="font-bold text-ink">Activités différenciées</h3>
        <div className="mt-2 grid gap-3">
          {activity.result.activitesDifferenciees.map((item) => (
            <div key={`${activity.id}-${item.group}`} className="rounded-lg border border-black/10 bg-white p-3">
              <p className="font-semibold text-teal">{groupLabels[item.group]} - {item.objective}</p>
              <ul className="mt-2 list-disc pl-5">
                {item.instructions.map((instruction, index) => (
                  <li key={`${activity.id}-${item.group}-${index}`}>{instruction}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function GenerationPage() {
  const [state, setState] = useState<AppState | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [commonTheme, setCommonTheme] = useState("La protection de l’environnement");
  const [commonObjective, setCommonObjective] = useState("Comprendre un texte et construire le sens à partir d’indices.");
  const [teacherPrompt, setTeacherPrompt] = useState("Prépare trois chemins pédagogiques adaptés aux besoins observés dans le diagnostic.");

  useEffect(() => {
    loadCurrentAppState().then(({ state: loadedState, warning }) => {
      setState(loadedState);
      if (warning) setError(warning);
    });
  }, []);
  if (!state) return null;

  const groupPayload = buildGroupPayload(state);
  const hasDiagnosticGroups = groupPayload.some((group) => group.count > 0);

  async function generateFromTeacherPrompt(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    let data: { result?: GenerationResult; error?: string; message?: string; fallback?: boolean };
    try {
      const response = await fetch("/api/generation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          consignePedagogique: teacherPrompt,
          theme: commonTheme,
          objectifCommun: commonObjective,
          groupes: groupPayload,
          niveau: "6e année primaire",
          contexte: "compréhension écrite"
        })
      });
      data = await response.json();

      if (!response.ok) {
        setError(data.message || errorMessageFromCode(data.error));
        setLoading(false);
        return;
      }
    } catch {
      setError("Problème réseau pendant la génération. Vérifiez la connexion puis réessayez.");
      setLoading(false);
      return;
    }

    if (!data.result) {
      setError(errorMessageFromCode("empty_response"));
      setLoading(false);
      return;
    }

    const activity: GeneratedActivity = {
      id: crypto.randomUUID(),
      groupName: "G1",
      theme: data.result.theme || commonTheme || firstWords(teacherPrompt),
      skill: "explicite",
      difficulty: "Différenciée G1-G2-G3",
      questionCount: data.result.questions.length,
      content: generationToContent(data.result),
      result: data.result,
      teacherPrompt,
      createdAt: new Date().toISOString()
    };
    const next = { ...state!, activities: [activity, ...state!.activities] };
    setState(next);
    saveState(next);
    setMessage(data.fallback ? data.message || errorMessageFromCode("openai_request_failed") : "Génération différenciée créée localement. La sauvegarde Supabase est prévue pour une prochaine étape.");
    setLoading(false);
  }

  return (
    <Page>
      <PageHeader title="Conception des supports" subtitle="Troisième étape : créez des textes, des questions et des activités différenciés selon chaque groupe de besoin." />
      {message && <p className="mb-4 rounded-lg bg-teal/10 p-3 text-sm text-teal">{message}</p>}
      {error && <p className="mb-4 rounded-lg bg-coral/10 p-3 text-sm text-coral">{error}</p>}
      <div className="grid gap-5">
        <Card>
          <form onSubmit={generateFromTeacherPrompt} className="grid gap-4">
            <div>
              <h2 className="text-xl font-bold">Cadre commun de la différenciation</h2>
              <p className="mt-3 rounded-lg bg-teal/10 p-3 font-semibold text-teal">
                Même objectif d’apprentissage, chemins différenciés selon les groupes de besoin.
              </p>
              <p className="mt-2 text-sm leading-6 text-ink/70">
                Les trois groupes travaillent sur le même thème et poursuivent le même objectif d’apprentissage. Seul le chemin pédagogique est adapté aux besoins de G1, G2 et G3.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="grid gap-1 text-sm font-medium">Thème commun aux trois groupes
                <input className={inputClass} value={commonTheme} onChange={(event) => setCommonTheme(event.target.value)} required />
              </label>
              <label className="grid gap-1 text-sm font-medium">Objectif commun
                <textarea className={`${inputClass} min-h-24 resize-y leading-6`} value={commonObjective} onChange={(event) => setCommonObjective(event.target.value)} required />
              </label>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {groupPayload.map((group) => (
                <div key={group.group} className="rounded-lg border border-black/10 bg-paper p-3 text-sm">
                  <p className="font-bold text-ink">{groupLabels[group.group]}</p>
                  <p className="mt-1 text-ink/70">{group.count} élève(s), moyenne {group.averageScore}/25</p>
                  <p className="mt-1 text-ink/70">Besoins : {group.weakSkills}</p>
                </div>
              ))}
            </div>
            {!hasDiagnosticGroups && (
              <p className="rounded-lg bg-gold/10 p-3 text-sm leading-6 text-ink/75">
                Aucun groupe n'est encore renseigné. Lancez le diagnostic pour envoyer les groupes réels à l'IA.
              </p>
            )}
            <label className="grid gap-1 text-sm font-medium">Consigne pédagogique de l'enseignant
              <textarea
                className={`${inputClass} min-h-32 resize-y leading-6`}
                value={teacherPrompt}
                onChange={(event) => setTeacherPrompt(event.target.value)}
                placeholder="Ajoutez ici des contraintes complémentaires communes à la classe."
              />
            </label>
            <div className="grid gap-3 md:grid-cols-3">
              <p className="rounded-lg bg-paper p-3 text-sm"><strong>G1 — Chemin adapté au groupe :</strong><br />texte court, vocabulaire simple, consigne guidée, questions explicites.</p>
              <p className="rounded-lg bg-paper p-3 text-sm"><strong>G2 — Chemin adapté au groupe :</strong><br />difficulté moyenne, indices progressifs, justification par le texte.</p>
              <p className="rounded-lg bg-paper p-3 text-sm"><strong>G3 — Chemin adapté au groupe :</strong><br />texte riche, inférence, reformulation, synthèse ou proposition personnelle.</p>
            </div>
            <button className={buttonClass} disabled={loading || !commonTheme.trim() || !commonObjective.trim()}>
              <Sparkles className="h-4 w-4" />
              {loading ? "Génération..." : "Générer avec l'IA"}
            </button>
          </form>
        </Card>

        <Card>
          <h2 className="text-xl font-bold">Activités générées</h2>
          <div className="mt-4 grid gap-4">
            {state.activities.map((activity) => (
              <article key={activity.id} className="rounded-lg border border-black/10 bg-paper p-4">
                <div className="flex flex-wrap gap-2 text-xs font-semibold text-teal">
                  <span>{activity.result?.groupVersions ? "G1-G2-G3" : groupLabels[activity.groupName]}</span><span>{activity.theme}</span><span>{skillLabels[activity.skill]}</span><span>{activity.difficulty}</span>
                </div>
                {activity.result?.objectifCommun && <p className="mt-3 rounded-lg bg-teal/10 p-3 text-sm text-ink"><strong>Objectif commun :</strong> {activity.result.objectifCommun}</p>}
                {activity.teacherPrompt && <p className="mt-2 text-sm leading-6 text-ink/70">Consigne : {activity.teacherPrompt}</p>}
                <ActivityResult activity={activity} />
              </article>
            ))}
          </div>
          <p className="mt-4 rounded-lg bg-gold/10 p-3 text-sm leading-6 text-ink/75">Le contenu généré par l’IA doit être vérifié, adapté et validé par l’enseignant avant utilisation en classe.</p>
        </Card>
      </div>
    </Page>
  );
}
