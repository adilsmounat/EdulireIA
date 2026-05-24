import { assignGroups } from "@/lib/analysis";
import type { AppState, GeneratedActivity, PostTestResult, StudentResult } from "@/types";

const rawStudents: Omit<StudentResult, "totalScore" | "groupName">[] = [
  { id: "s1", name: "Aya B.", explicite: 2, inference: 1, lexique: 2, reformulation: 1, application: 2 },
  { id: "s2", name: "Yassine M.", explicite: 3, inference: 2, lexique: 2, reformulation: 2, application: 2 },
  { id: "s3", name: "Nour E.", explicite: 4, inference: 3, lexique: 3, reformulation: 3, application: 4 },
  { id: "s4", name: "Adam T.", explicite: 1, inference: 2, lexique: 1, reformulation: 2, application: 1 },
  { id: "s5", name: "Salma R.", explicite: 5, inference: 4, lexique: 4, reformulation: 4, application: 5 },
  { id: "s6", name: "Ilyas K.", explicite: 3, inference: 3, lexique: 2, reformulation: 3, application: 3 },
  { id: "s7", name: "Maha S.", explicite: 4, inference: 4, lexique: 5, reformulation: 4, application: 4 },
  { id: "s8", name: "Omar L.", explicite: 2, inference: 2, lexique: 3, reformulation: 1, application: 2 },
  { id: "s9", name: "Lina H.", explicite: 5, inference: 5, lexique: 4, reformulation: 5, application: 4 }
];

const students = assignGroups(rawStudents.map((student) => ({ ...student, totalScore: 0 })));

const posttests: PostTestResult[] = students.map((student, index) => {
  const gain = student.groupName === "G1" ? 5 : student.groupName === "G2" ? 4 : 3;
  const boosted = {
    explicite: Math.min(5, student.explicite + (index % 2 === 0 ? 1 : 0)),
    inference: Math.min(5, student.inference + 1),
    lexique: Math.min(5, student.lexique + 1),
    reformulation: Math.min(5, student.reformulation + (student.groupName === "G1" ? 2 : 1)),
    application: Math.min(5, student.application + 1)
  };
  const totalScore = Object.values(boosted).reduce((sum, value) => sum + value, 0);
  return { ...student, ...boosted, totalScore, progression: totalScore - student.totalScore + gain * 0 };
});

export const demoActivities: GeneratedActivity[] = [
  {
    id: "a1",
    groupName: "G1",
    theme: "La protection de l'eau",
    skill: "explicite",
    difficulty: "Guidée",
    questionCount: 5,
    createdAt: new Date().toISOString(),
    sessionId: "seance-1",
    content:
      "Texte court : Dans l'école de Lina, les élèves ferment les robinets après chaque lavage des mains. Ils récupèrent aussi l'eau de pluie pour arroser le jardin.\n\nQuestions :\n1. Où se passe l'histoire ?\n2. Que font les élèves après le lavage des mains ?\n3. Pourquoi récupèrent-ils l'eau de pluie ?\n4. Relève deux actions utiles.\n5. Donne un titre au texte.\n\nCorrection proposée : réponses attendues explicites dans le texte."
  }
];

export const demoState: AppState = {
  students,
  posttests,
  activities: demoActivities
};
