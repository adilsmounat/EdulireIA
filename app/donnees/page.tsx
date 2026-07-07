"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { Save, Upload, UserPlus } from "lucide-react";
import { assignGroups, progressionFor } from "@/lib/analysis";
import { loadCurrentAppState } from "@/lib/state-loader";
import { normalizeStudent, saveState } from "@/lib/storage";
import { saveExperimentalAssessmentsForCurrentTeacher } from "@/lib/teacher-data";
import type { AppState, GroupName, PostTestResult, StudentResult } from "@/types";
import { Card, Page, PageHeader, buttonClass, inputClass, secondaryButtonClass } from "@/components/ui";

const csvHeader = "student_code,pretest_score,posttest_score,max_score,group_label";

function scoreToSkills(score: number, maxScore: number) {
  const scaled = Math.max(0, Math.min(25, Math.round((score / maxScore) * 25)));
  const base = Math.floor(scaled / 5);
  const rest = scaled % 5;
  return {
    explicite: Math.min(5, base + (rest > 0 ? 1 : 0)),
    inference: Math.min(5, base + (rest > 1 ? 1 : 0)),
    lexique: Math.min(5, base + (rest > 2 ? 1 : 0)),
    reformulation: Math.min(5, base + (rest > 3 ? 1 : 0)),
    application: Math.min(5, base)
  };
}

function classify(score: number, maxScore: number): GroupName {
  const value = (score / maxScore) * 20;
  if (value < 10) return "G1";
  if (value < 15) return "G2";
  return "G3";
}

export default function DonneesPage() {
  const [state, setState] = useState<AppState | null>(null);
  const [form, setForm] = useState({ studentCode: "", classLevel: "Sixième année primaire", notes: "", pretestScore: 0, posttestScore: 0, maxScore: 20, groupLabel: "" as GroupName | "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadCurrentAppState().then(({ state: loadedState, warning }) => {
      setState(loadedState);
      if (warning) setError("Les données Supabase ne sont pas disponibles pour le moment. Les données locales de session restent utilisables.");
    });
  }, []);
  if (!state) return null;
  const currentState = state;

  async function saveRows(students: StudentResult[], posttests: PostTestResult[], successMessage: string, classLevel = form.classLevel, notes = form.notes, maxScore = form.maxScore) {
    const grouped = assignGroups(students).map((student) => {
      const manual = students.find((item) => item.id === student.id)?.groupName;
      return { ...student, groupName: manual || student.groupName };
    });
    const next: AppState = { ...currentState, students: grouped, posttests };
    setState(next);
    saveState(next);
    setMessage(successMessage);
    setError("");
    try {
      await saveExperimentalAssessmentsForCurrentTeacher(grouped.map((student) => {
        const posttest = posttests.find((item) => item.id === student.id);
        return {
          studentCode: student.name,
          classLevel,
          notes,
          pretestScore: Math.round((student.totalScore / 25) * maxScore * 10) / 10,
          posttestScore: posttest ? Math.round((posttest.totalScore / 25) * maxScore * 10) / 10 : 0,
          maxScore,
          groupLabel: student.groupName || "G1"
        };
      }));
    } catch {
      setError("La sauvegarde Supabase n'a pas pu être finalisée. Les données restent disponibles localement pour cette session.");
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = form.studentCode.trim().toUpperCase();
    if (!/^E\d{2,3}$/.test(code)) {
      setError("Utilisez un code anonymisé au format E01, E02, etc.");
      return;
    }
    const preSkills = scoreToSkills(form.pretestScore, form.maxScore);
    const postSkills = scoreToSkills(form.posttestScore, form.maxScore);
    const student = normalizeStudent({ id: code, name: code, ...preSkills });
    student.groupName = form.groupLabel || classify(form.pretestScore, form.maxScore);
    const posttest: PostTestResult = {
      ...student,
      ...postSkills,
      totalScore: Object.values(postSkills).reduce((sum, value) => sum + value, 0),
      progression: progressionFor(student, Object.values(postSkills).reduce((sum, value) => sum + value, 0))
    };
    await saveRows([...currentState.students.filter((item) => item.id !== code), student], [...currentState.posttests.filter((item) => item.id !== code), posttest], "Donnée expérimentale anonymisée enregistrée.", form.classLevel, form.notes, form.maxScore);
    setForm({ studentCode: "", classLevel: form.classLevel, notes: "", pretestScore: 0, posttestScore: 0, maxScore: 20, groupLabel: "" });
  }

  function importCsv(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    file.text().then(async (text) => {
      try {
        const lines = text.trim().split(/\r?\n/).filter(Boolean);
        if (lines[0]?.trim().toLowerCase() !== csvHeader) throw new Error("En-tête CSV incorrect.");
        const importedStudents: StudentResult[] = [];
        const importedPosttests: PostTestResult[] = [];
        lines.slice(1).forEach((line, index) => {
          const [studentCode, pretestScore, posttestScore, maxScore, groupLabel] = line.split(",").map((value) => value.trim());
          const max = Number(maxScore || 20);
          const pre = Number(pretestScore);
          const post = Number(posttestScore);
          if (!/^E\d{2,3}$/i.test(studentCode) || !Number.isFinite(pre) || !Number.isFinite(post) || !Number.isFinite(max)) {
            throw new Error(`Ligne ${index + 2} incorrecte.`);
          }
          const group = groupLabel === "G1" || groupLabel === "G2" || groupLabel === "G3" ? groupLabel : classify(pre, max);
          const preSkills = scoreToSkills(pre, max);
          const postSkills = scoreToSkills(post, max);
          const student = normalizeStudent({ id: studentCode.toUpperCase(), name: studentCode.toUpperCase(), ...preSkills });
          student.groupName = group;
          const postTotal = Object.values(postSkills).reduce((sum, value) => sum + value, 0);
          importedStudents.push(student);
          importedPosttests.push({ ...student, ...postSkills, totalScore: postTotal, progression: progressionFor(student, postTotal) });
        });
        await saveRows(importedStudents, importedPosttests, `${importedStudents.length} ligne(s) CSV importée(s).`);
      } catch {
        setError(`Import impossible. Colonnes attendues : ${csvHeader}.`);
      } finally {
        event.target.value = "";
      }
    });
  }

  return (
    <Page>
      <PageHeader title="Données expérimentales" subtitle="Ajoutez les élèves anonymisés et les résultats pré-test / post-test utilisés dans votre expérimentation." />
      <div className="mb-5 rounded-lg border border-gold/30 bg-gold/10 p-4 text-sm leading-6 text-ink">
        Les données affichées sont anonymisées. Les noms réels des élèves ne sont pas stockés dans l'application.
      </div>
      {message && <p className="mb-4 rounded-lg bg-teal/10 p-3 text-sm text-teal">{message}</p>}
      {error && <p className="mb-4 rounded-lg bg-coral/10 p-3 text-sm text-coral">{error}</p>}
      <div className="grid gap-5 lg:grid-cols-[380px_1fr]">
        <Card>
          <h2 className="flex items-center gap-2 text-xl font-bold"><UserPlus className="h-5 w-5 text-teal" />Ajouter un élève anonymisé</h2>
          <form className="mt-4 grid gap-3" onSubmit={submit}>
            <input className={inputClass} placeholder="Code élève, ex. E01" value={form.studentCode} onChange={(event) => setForm({ ...form, studentCode: event.target.value })} required />
            <input className={inputClass} placeholder="Classe / niveau" value={form.classLevel} onChange={(event) => setForm({ ...form, classLevel: event.target.value })} />
            <textarea className={inputClass} placeholder="Remarque facultative" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
            <input className={inputClass} type="number" min="0" max={form.maxScore} value={form.pretestScore} onChange={(event) => setForm({ ...form, pretestScore: Number(event.target.value) })} aria-label="Pré-test" />
            <input className={inputClass} type="number" min="0" max={form.maxScore} value={form.posttestScore} onChange={(event) => setForm({ ...form, posttestScore: Number(event.target.value) })} aria-label="Post-test" />
            <input className={inputClass} type="number" min="1" value={form.maxScore} onChange={(event) => setForm({ ...form, maxScore: Number(event.target.value) || 20 })} aria-label="Score maximum" />
            <select className={inputClass} value={form.groupLabel} onChange={(event) => setForm({ ...form, groupLabel: event.target.value as GroupName | "" })}>
              <option value="">Groupe automatique</option>
              <option value="G1">G1 - grande difficulté</option>
              <option value="G2">G2 - acquis partiels</option>
              <option value="G3">G3 - autonome ou avancé</option>
            </select>
            <button className={buttonClass} type="submit"><Save className="h-4 w-4" />Enregistrer</button>
          </form>
          <label className={`${secondaryButtonClass} mt-3 w-full cursor-pointer`}>
            <Upload className="h-4 w-4" />
            Import CSV
            <input className="hidden" type="file" accept=".csv" onChange={importCsv} />
          </label>
          <p className="mt-3 text-xs leading-5 text-ink/60">Colonnes attendues : {csvHeader}</p>
        </Card>
        <Card>
          <h2 className="text-xl font-bold">Tableau des résultats</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead><tr className="border-b border-black/10 text-left text-ink/60"><th className="py-3">Code élève</th><th>Pré-test</th><th>Groupe</th><th>Post-test</th><th>Progression</th></tr></thead>
              <tbody>
                {!currentState.students.length && <tr><td colSpan={5} className="py-8 text-center text-ink/60">Aucune donnée expérimentale saisie.</td></tr>}
                {currentState.students.map((student) => {
                  const posttest = currentState.posttests.find((item) => item.id === student.id);
                  return (
                    <tr key={student.id} className="border-b border-black/5">
                      <td className="py-3 font-semibold">{student.name}</td>
                      <td>{student.totalScore}/25</td>
                      <td>{student.groupName || "Non attribué"}</td>
                      <td>{posttest ? `${posttest.totalScore}/25` : "Non saisi"}</td>
                      <td className="font-semibold text-teal">{posttest ? `${posttest.progression >= 0 ? "+" : ""}${posttest.progression}` : "-"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </Page>
  );
}
