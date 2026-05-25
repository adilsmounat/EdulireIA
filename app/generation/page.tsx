"use client";

import { FormEvent, useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { groupLabels, skillLabels, skills } from "@/lib/analysis";
import { loadCurrentAppState } from "@/lib/state-loader";
import { saveGeneratedActivityForCurrentTeacher } from "@/lib/teacher-data";
import { saveState } from "@/lib/storage";
import type { AppState, GeneratedActivity, GroupName, Skill } from "@/types";
import { Card, Page, PageHeader, buttonClass, inputClass } from "@/components/ui";

export default function GenerationPage() {
  const [state, setState] = useState<AppState | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({ groupName: "G1" as GroupName, theme: "La protection de l'environnement", skill: "explicite" as Skill, difficulty: "Guidée", questionCount: 5 });

  useEffect(() => {
    loadCurrentAppState().then(({ state: loadedState, warning }) => {
      setState(loadedState);
      if (warning) setError(warning);
    });
  }, []);
  if (!state) return null;

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");
    const response = await fetch("/api/generate-activity", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    if (!response.ok) {
      setError("La génération de l'activité a échoué. Vérifiez la configuration OpenAI ou réessayez.");
      setLoading(false);
      return;
    }
    const data = await response.json();
    const activity: GeneratedActivity = {
      id: crypto.randomUUID(),
      ...form,
      content: data.content,
      createdAt: new Date().toISOString()
    };
    const next = { ...state!, activities: [activity, ...state!.activities] };
    setState(next);
    saveState(next);
    try {
      await saveGeneratedActivityForCurrentTeacher(activity);
      setMessage("Activité générée et enregistrée avec Supabase.");
    } catch (exception) {
      setError(exception instanceof Error ? exception.message : "L'enregistrement Supabase de l'activité a échoué. Elle reste disponible localement pour cette session.");
    }
    setLoading(false);
  }

  return (
    <Page>
      <PageHeader title="Génération d'activités avec IA" subtitle="Créez une proposition de texte et de questions différenciés selon le groupe et la compétence ciblée." />
      {message && <p className="mb-4 rounded-lg bg-teal/10 p-3 text-sm text-teal">{message}</p>}
      {error && <p className="mb-4 rounded-lg bg-coral/10 p-3 text-sm text-coral">{error}</p>}
      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <form onSubmit={generate} className="grid gap-4">
            <label className="grid gap-1 text-sm font-medium">Groupe cible
              <select className={inputClass} value={form.groupName} onChange={(event) => setForm({ ...form, groupName: event.target.value as GroupName })}>
                {(["G1", "G2", "G3"] as const).map((group) => <option key={group} value={group}>{groupLabels[group]}</option>)}
              </select>
            </label>
            <label className="grid gap-1 text-sm font-medium">Thème du texte
              <input className={inputClass} value={form.theme} onChange={(event) => setForm({ ...form, theme: event.target.value })} />
            </label>
            <label className="grid gap-1 text-sm font-medium">Compétence ciblée
              <select className={inputClass} value={form.skill} onChange={(event) => setForm({ ...form, skill: event.target.value as Skill })}>
                {skills.map((skill) => <option key={skill} value={skill}>{skillLabels[skill]}</option>)}
              </select>
            </label>
            <label className="grid gap-1 text-sm font-medium">Niveau de difficulté
              <select className={inputClass} value={form.difficulty} onChange={(event) => setForm({ ...form, difficulty: event.target.value })}>
                <option>Guidée</option>
                <option>Intermédiaire</option>
                <option>Avancée</option>
              </select>
            </label>
            <label className="grid gap-1 text-sm font-medium">Nombre de questions
              <input className={inputClass} type="number" min="3" max="10" value={form.questionCount} onChange={(event) => setForm({ ...form, questionCount: Number(event.target.value) })} />
            </label>
            <button className={buttonClass} disabled={loading}>
              <Sparkles className="h-4 w-4" />
              {loading ? "Génération..." : "Générer une activité"}
            </button>
          </form>
          <p className="mt-4 rounded-lg bg-gold/10 p-3 text-sm leading-6 text-ink/75">
            Le contenu généré par l'IA doit être vérifié, adapté et validé par l'enseignant avant utilisation en classe.
          </p>
        </Card>
        <Card>
          <h2 className="text-xl font-bold">Activités générées</h2>
          <div className="mt-4 grid gap-4">
            {state.activities.map((activity) => (
              <article key={activity.id} className="rounded-lg border border-black/10 bg-paper p-4">
                <div className="flex flex-wrap gap-2 text-xs font-semibold text-teal">
                  <span>{activity.groupName}</span><span>{activity.theme}</span><span>{skillLabels[activity.skill]}</span>
                </div>
                <pre className="mt-3 whitespace-pre-wrap font-sans text-sm leading-6 text-ink/80">{activity.content}</pre>
              </article>
            ))}
          </div>
        </Card>
      </div>
    </Page>
  );
}
