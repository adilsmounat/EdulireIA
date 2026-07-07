"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { skills } from "@/lib/analysis";
import { loadCurrentAppState } from "@/lib/state-loader";
import { normalizePosttest, saveState } from "@/lib/storage";
import { savePosttestForCurrentTeacher } from "@/lib/teacher-data";
import type { AppState, Skill } from "@/types";
import { Card, Page, PageHeader, buttonClass, inputClass } from "@/components/ui";
import { PrePostBar } from "@/components/Charts";

export default function EvaluationPage() {
  const [state, setState] = useState<AppState | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadCurrentAppState().then(({ state: loadedState, warning }) => {
      setState(loadedState);
      if (warning) setError(warning);
    });
  }, []);
  if (!state) return null;
  const currentState = state;

  async function updateScore(studentId: string, skill: Skill, value: number) {
    const pretest = currentState.students.find((student) => student.id === studentId);
    if (!pretest) return;
    const current = currentState.posttests.find((posttest) => posttest.id === studentId) || { ...pretest, progression: 0 };
    const posttest = normalizePosttest(pretest, { ...current, [skill]: value });
    const next = {
      ...currentState,
      posttests: [...currentState.posttests.filter((item) => item.id !== studentId), posttest]
    };
    setState(next);
    saveState(next);
    try {
      await savePosttestForCurrentTeacher(posttest);
      setMessage("Post-test enregistré avec Supabase.");
      setError("");
    } catch (exception) {
      setMessage("");
      setError(exception instanceof Error ? exception.message : "La sauvegarde du post-test a échoué. Les données restent disponibles localement pour cette session.");
    }
  }

  return (
    <Page>
      <PageHeader title="Évaluation" subtitle="Cinquième étape : saisissez les résultats du post-test après la mise en œuvre des supports différenciés." />
      {message && <p className="mb-4 rounded-lg bg-teal/10 p-3 text-sm text-teal">{message}</p>}
      {error && <p className="mb-4 rounded-lg bg-coral/10 p-3 text-sm text-coral">{error}</p>}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-sm">
            <thead>
              <tr className="border-b border-black/10 text-left text-ink/60">
                <th className="py-3 pr-3">Élève</th>
                {skills.map((skill) => <th key={skill} className="px-2 py-3">{skill}</th>)}
                <th className="px-2 py-3">Pré-test</th>
                <th className="px-2 py-3">Post-test</th>
                <th className="px-2 py-3">Progression</th>
              </tr>
            </thead>
            <tbody>
              {currentState.students.map((student) => {
                const posttest = currentState.posttests.find((item) => item.id === student.id) || { ...student, progression: 0 };
                return (
                  <tr key={student.id} className="border-b border-black/5">
                    <td className="py-3 pr-3 font-semibold">{student.name}</td>
                    {skills.map((skill) => (
                      <td key={skill} className="px-2 py-3">
                        <input className={`${inputClass} w-20`} type="number" min="0" max="5" value={posttest[skill]} onChange={(event) => updateScore(student.id, skill, Number(event.target.value))} />
                      </td>
                    ))}
                    <td className="px-2 py-3">{student.totalScore}/25</td>
                    <td className="px-2 py-3 font-bold">{posttest.totalScore}/25</td>
                    <td className="px-2 py-3 text-teal">{posttest.progression >= 0 ? "+" : ""}{posttest.progression}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <button className={`${buttonClass} mt-4`} type="button"><Save className="h-4 w-4" />Résultats enregistrés localement</button>
      </Card>
      <Card className="mt-6">
        <h2 className="text-xl font-bold">Visualisation comparative</h2>
        <PrePostBar students={currentState.students} posttests={currentState.posttests} />
      </Card>
    </Page>
  );
}
