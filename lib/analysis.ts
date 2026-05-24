import type { GroupName, Skill, StudentResult } from "@/types";

export const skills: Skill[] = ["explicite", "inference", "lexique", "reformulation", "application"];

export const skillLabels: Record<Skill, string> = {
  explicite: "Compréhension explicite",
  inference: "Inférence",
  lexique: "Lexique",
  reformulation: "Reformulation",
  application: "Application"
};

export const groupLabels: Record<GroupName, string> = {
  G1: "G1 - Besoin d'accompagnement",
  G2: "G2 - Consolidation",
  G3: "G3 - Approfondissement"
};

export function computeTotal(result: Pick<StudentResult, Skill>): number {
  return skills.reduce((sum, skill) => sum + Number(result[skill] || 0), 0);
}

export function assignGroups(students: StudentResult[]): StudentResult[] {
  const ranked = [...students]
    .map((student) => ({ ...student, totalScore: computeTotal(student) }))
    .sort((a, b) => a.totalScore - b.totalScore);

  return ranked.map((student, index) => {
    const third = Math.ceil(ranked.length / 3);
    const groupName: GroupName = index < third ? "G1" : index < third * 2 ? "G2" : "G3";
    return { ...student, groupName };
  });
}

export function average(values: number[]): number {
  if (!values.length) return 0;
  return Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10;
}

export function groupAverage(students: StudentResult[], groupName: GroupName): number {
  return average(students.filter((student) => student.groupName === groupName).map((student) => student.totalScore));
}

export function weakSkillsByGroup(students: StudentResult[], groupName: GroupName): string {
  const groupStudents = students.filter((student) => student.groupName === groupName);
  if (!groupStudents.length) return "Aucune donnée";

  const means = skills.map((skill) => ({
    skill,
    value: average(groupStudents.map((student) => student[skill]))
  }));

  return means
    .sort((a, b) => a.value - b.value)
    .slice(0, 2)
    .map((item) => skillLabels[item.skill])
    .join(", ");
}

export function getGroupCounts(students: StudentResult[]) {
  return ["G1", "G2", "G3"].map((group) => ({
    group,
    count: students.filter((student) => student.groupName === group).length
  }));
}

export function progressionFor(pretest: StudentResult, postTotal: number): number {
  return Math.round((postTotal - pretest.totalScore) * 10) / 10;
}
