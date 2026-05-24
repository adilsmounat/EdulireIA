"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { skills } from "@/lib/analysis";
import { loadState, normalizePosttest, saveState } from "@/lib/storage";
import { savePosttestForCurrentTeacher } from "@/lib/teacher-data";
import type { AppState, Skill } from "@/types";
import { Card, Page, PageHeader, buttonClass, inputClass } from "@/components/ui";
import { PrePostBar } from "@/components/Charts";

export default function EvaluationPage() {
  const [state, setState] = useState<AppState | null>(null);
  useEffect(() => setState(loadState()), []);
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
    } catch {
      // Les données restent disponibles localement pour la session de démonstration.
    }
  }

  return (
    <Page>
      <PageHeader title="Évaluation" subtitle="Saisissez les résultats du post-test pour comparer les performances et mesurer les progrès individuels." />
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
