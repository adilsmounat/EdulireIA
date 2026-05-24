export type Skill = "explicite" | "inference" | "lexique" | "reformulation" | "application";
export type GroupName = "G1" | "G2" | "G3";

export type StudentResult = {
  id: string;
  name: string;
  explicite: number;
  inference: number;
  lexique: number;
  reformulation: number;
  application: number;
  totalScore: number;
  groupName?: GroupName;
};

export type PostTestResult = StudentResult & {
  progression: number;
};

export type GeneratedActivity = {
  id: string;
  groupName: GroupName;
  theme: string;
  skill: Skill;
  difficulty: string;
  questionCount: number;
  content: string;
  createdAt: string;
  sessionId?: string;
};

export type AppState = {
  students: StudentResult[];
  posttests: PostTestResult[];
  activities: GeneratedActivity[];
};
