import { assignGroups } from "@/lib/analysis";
import { predefinedActivities } from "@/lib/fallback-activities";
import type { AppState, GeneratedActivity, PostTestResult, Skill, StudentResult } from "@/types";

const rawStudents: Omit<StudentResult, "totalScore" | "groupName">[] = [
  { id: "E01", name: "E01", explicite: 1, inference: 1, lexique: 2, reformulation: 1, application: 1 },
  { id: "E02", name: "E02", explicite: 2, inference: 1, lexique: 1, reformulation: 2, application: 1 },
  { id: "E03", name: "E03", explicite: 2, inference: 2, lexique: 2, reformulation: 1, application: 2 },
  { id: "E04", name: "E04", explicite: 1, inference: 2, lexique: 2, reformulation: 2, application: 2 },
  { id: "E05", name: "E05", explicite: 3, inference: 2, lexique: 2, reformulation: 2, application: 2 },
  { id: "E06", name: "E06", explicite: 2, inference: 2, lexique: 3, reformulation: 2, application: 2 },
  { id: "E07", name: "E07", explicite: 3, inference: 2, lexique: 3, reformulation: 2, application: 2 },
  { id: "E08", name: "E08", explicite: 3, inference: 3, lexique: 2, reformulation: 2, application: 3 },
  { id: "E09", name: "E09", explicite: 3, inference: 3, lexique: 3, reformulation: 2, application: 3 },
  { id: "E10", name: "E10", explicite: 4, inference: 3, lexique: 3, reformulation: 3, application: 3 },
  { id: "E11", name: "E11", explicite: 4, inference: 3, lexique: 4, reformulation: 3, application: 3 },
  { id: "E12", name: "E12", explicite: 3, inference: 4, lexique: 4, reformulation: 3, application: 4 },
  { id: "E13", name: "E13", explicite: 4, inference: 4, lexique: 3, reformulation: 4, application: 3 },
  { id: "E14", name: "E14", explicite: 4, inference: 4, lexique: 4, reformulation: 3, application: 4 },
  { id: "E15", name: "E15", explicite: 5, inference: 4, lexique: 4, reformulation: 4, application: 4 },
  { id: "E16", name: "E16", explicite: 4, inference: 4, lexique: 5, reformulation: 4, application: 4 },
  { id: "E17", name: "E17", explicite: 5, inference: 4, lexique: 5, reformulation: 4, application: 4 },
  { id: "E18", name: "E18", explicite: 5, inference: 5, lexique: 4, reformulation: 4, application: 5 },
  { id: "E19", name: "E19", explicite: 5, inference: 5, lexique: 5, reformulation: 4, application: 5 }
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
  ...(["G1", "G2", "G3"] as const).map((groupName, index) => {
    const activity = predefinedActivities[groupName];
    const skill: Skill = groupName === "G1" ? "explicite" : groupName === "G2" ? "inference" : "reformulation";
    return {
      id: `demo-${groupName}`,
      groupName,
      theme: activity.title,
      skill,
      difficulty: groupName === "G1" ? "Guidée" : groupName === "G2" ? "Intermédiaire" : "Avancée",
      questionCount: activity.questions.length,
      createdAt: new Date().toISOString(),
      sessionId: `seance-${index + 1}`,
      content: `${activity.groupTitle}

Profil :
${activity.groupProfile}

Objectif :
${activity.objective}

Texte :
${activity.readingText}

Consigne :
${activity.instructions}

Questions :
${activity.questions.map((item, questionIndex) => `${questionIndex + 1}. ${item.question}`).join("\n")}

Aide pédagogique :
${activity.pedagogicalHelp}

Remédiation ou approfondissement :
${activity.remediationOrExtension}

Rôle de l'enseignant :
${activity.teacherRole}`
    };
  })
];

export const demoState: AppState = {
  students,
  posttests,
  activities: demoActivities
};
