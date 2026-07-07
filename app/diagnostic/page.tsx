"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { Download, RefreshCcw, Upload, UserPlus, Wand2 } from "lucide-react";
import { assignGroups, computeTotal, skillLabels, skills } from "@/lib/analysis";
import { demoState } from "@/lib/demo-data";
import { isDemoMode } from "@/lib/demo-mode";
import { loadCurrentAppState } from "@/lib/state-loader";
import { savePretestForCurrentTeacher } from "@/lib/teacher-data";
import { clearState, emptyState, normalizeStudent, saveState } from "@/lib/storage";
import type { AppState, GroupName, StudentResult } from "@/types";
import { Card, Page, PageHeader, buttonClass, inputClass, secondaryButtonClass } from "@/components/ui";
import { StudentTable } from "@/components/StudentTable";

const emptyForm = { name: "", explicite: 0, inference: 0, lexique: 0, reformulation: 0, application: 0 };
const csvHeader = "nom,explicite,inference,lexique,reformulation,application";
const emptyMessage = "Aucun résultat saisi pour le moment. Ajoutez un élève ou importez un fichier CSV pour commencer l'analyse diagnostique.";

export default function DiagnosticPage() {
  const [state, setState] = useState<AppState | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    setDemo(isDemoMode());
    loadCurrentAppState().then(({ state: loadedState, warning }) => {
      setState(loadedState);
      if (warning) setError(warning);
    });
  }, []);
  if (!state) return null;
  const currentState = state;

  async function updateStudents(students: StudentResult[], successMessage: string) {
    const next = { ...currentState, students };
    setState(next);
    saveState(next);
    setError("");
    setMessage(successMessage);
    try {
      await savePretestForCurrentTeacher(students);
    } catch (exception) {
      setMessage(successMessage);
      setError(exception instanceof Error ? exception.message : "La sauvegarde Supabase a échoué. Les données restent enregistrées localement pour cette session.");
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.name.trim()) return;
    const student = normalizeStudent({ ...form, id: crypto.randomUUID(), name: form.name.trim() });
    await updateStudents([...currentState.students, student], "Élève ajouté. Le score total a été calculé automatiquement.");
    setForm(emptyForm);
  }

  function importCsv(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    file.text().then(async (text) => {
      try {
        const imported = parseCsv(text);
        await updateStudents([...currentState.students, ...imported], `${imported.length} élève(s) importé(s).`);
      } catch (exception) {
        setMessage("");
        setError(exception instanceof Error ? exception.message : "Le fichier CSV est incorrect.");
      } finally {
        event.target.value = "";
      }
    });
  }

  function parseCsv(text: string): StudentResult[] {
    const lines = text.trim().split(/\r?\n/).filter(Boolean);
    if (lines.length < 2) throw new Error("Le fichier CSV doit contenir une ligne d'en-tête et au moins un élève.");
    if (lines[0].trim().toLowerCase() !== csvHeader) {
      throw new Error("En-tête CSV incorrect. Utilisez : nom,explicite,inference,lexique,reformulation,application.");
    }

    return lines.slice(1).map((line, index) => {
      const columns = line.split(",").map((value) => value.trim());
      if (columns.length !== 6) throw new Error(`Ligne ${index + 2} incorrecte : 6 colonnes sont attendues.`);
      const [name, explicite, inference, lexique, reformulation, application] = columns;
      if (!name) throw new Error(`Ligne ${index + 2} incorrecte : le nom de l'élève est obligatoire.`);
      const scores = [explicite, inference, lexique, reformulation, application].map(Number);
      if (scores.some((score) => !Number.isFinite(score) || score < 0 || score > 5)) {
        throw new Error(`Ligne ${index + 2} incorrecte : chaque note doit être comprise entre 0 et 5.`);
      }
      return normalizeStudent({
        id: crypto.randomUUID(),
        name,
        explicite: scores[0],
        inference: scores[1],
        lexique: scores[2],
        reformulation: scores[3],
        application: scores[4]
      });
    });
  }

  function downloadCsvTemplate() {
    const content = `${csvHeader}\nEleve 1,0,0,0,0,0\nEleve 2,0,0,0,0,0\nEleve 3,0,0,0,0,0\n`;
    const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "modele-edulire-pretest.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function analyzeStudents() {
    if (!currentState.students.length) {
      setError("Ajoutez ou importez des élèves avant de lancer l'analyse diagnostique.");
      setMessage("");
      return;
    }
    await updateStudents(assignGroups(currentState.students), "Analyse terminée. Les groupes G1, G2 et G3 ont été proposés automatiquement.");
  }

  async function updateGroup(studentId: string, groupName: GroupName | "") {
    const students = currentState.students.map((student) =>
      student.id === studentId ? { ...student, groupName: groupName || undefined } : student
    );
    await updateStudents(students, "Répartition ajustée manuellement.");
  }

  function resetData() {
    if (!window.confirm("Voulez-vous vraiment réinitialiser les données de diagnostic de cette session ?")) return;
    setState(emptyState);
    clearState();
    setMessage("Les données de diagnostic ont été réinitialisées.");
    setError("");
  }

  function loadDemoData() {
    setState(demoState);
    saveState(demoState);
    setMessage("Les données fictives initiales de la démonstration ont été restaurées.");
    setError("");
  }

  const formTotal = computeTotal(form);

  return (
    <Page>
      <PageHeader title="Diagnostic initial" subtitle="Première étape : saisissez ou importez les résultats du pré-test afin d’identifier les besoins des élèves." />
      <div className="mb-5 rounded-lg border border-teal/20 bg-teal/5 p-4 text-sm leading-6 text-ink">
        Seuils de classification sur 25 : G1 de 0 à 9, G2 de 10 à 17, G3 de 18 à 25. Si l'enseignant choisit un groupe manuellement, ce choix est conservé.
      </div>
      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <h2 className="flex items-center gap-2 text-xl font-bold"><UserPlus className="h-5 w-5 text-teal" />Ajouter un élève</h2>
          <form onSubmit={submit} className="mt-4 grid gap-3">
            <input className={inputClass} placeholder="Code anonymisé, ex. E01" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            {skills.map((skill) => (
              <label key={skill} className="grid gap-1 text-sm font-medium text-ink/70">
                {skillLabels[skill]} : de 0 à 5
                <input className={inputClass} type="number" min="0" max="5" value={form[skill]} onChange={(event) => setForm({ ...form, [skill]: Number(event.target.value) })} />
              </label>
            ))}
            <div className="rounded-lg bg-paper p-3 text-sm font-semibold text-ink">Score total : {formTotal}/25</div>
            <button className={buttonClass} type="submit">Ajouter et calculer</button>
          </form>
          <label className={`${secondaryButtonClass} mt-4 w-full cursor-pointer`}>
            <Upload className="h-4 w-4" />
            Import CSV
            <input className="hidden" type="file" accept=".csv" onChange={importCsv} />
          </label>
          <button className={`${secondaryButtonClass} mt-3 w-full`} type="button" onClick={downloadCsvTemplate}>
            <Download className="h-4 w-4" />
            Télécharger le modèle CSV
          </button>
          {demo && (
            <button className={`${secondaryButtonClass} mt-3 w-full`} type="button" onClick={loadDemoData}>
              <RefreshCcw className="h-4 w-4" />
              Réinitialiser la démonstration
            </button>
          )}
          <button className={`${secondaryButtonClass} mt-3 w-full`} type="button" onClick={resetData}>
            <RefreshCcw className="h-4 w-4" />
            Réinitialiser les données
          </button>
          <p className="mt-3 text-sm text-ink/60">Colonnes attendues : nom, explicite, inference, lexique, reformulation, application. Utilisez un code anonymisé dans la colonne nom.</p>
          {message && <p className="mt-3 rounded-lg bg-teal/10 p-3 text-sm text-teal">{message}</p>}
          {error && <p className="mt-3 rounded-lg bg-coral/10 p-3 text-sm text-coral">{error}</p>}
        </Card>
        <Card>
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div>
              <h2 className="text-xl font-bold">Résultats saisis</h2>
              <p className="mt-2 text-sm leading-6 text-ink/65">
                Les groupes sont proposés automatiquement à partir des résultats du pré-test. L'enseignant peut ajuster cette répartition selon son observation de classe.
              </p>
            </div>
            <button className={buttonClass} type="button" onClick={analyzeStudents}>
              <Wand2 className="h-4 w-4" />
              Analyser et répartir les élèves
            </button>
          </div>
          <div className="mt-4">
            <StudentTable students={currentState.students} emptyMessage={emptyMessage} onGroupChange={updateGroup} />
          </div>
        </Card>
      </div>
    </Page>
  );
}
