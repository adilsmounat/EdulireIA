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
  result?: GenerationResult;
  teacherPrompt?: string;
  createdAt: string;
  sessionId?: string;
};

export type AppState = {
  students: StudentResult[];
  posttests: PostTestResult[];
  activities: GeneratedActivity[];
};

export type GenerationQuestion = {
  question: string;
  expectedAnswer: string;
};

export type DifferentiatedActivity = {
  group: GroupName;
  objective: string;
  instructions: string[];
};

export type GenerationResult = {
  niveau: string;
  theme: string;
  objectifCommun?: string;
  groupe: GroupName;
  difficulte: string;
  texte: string;
  questions: GenerationQuestion[];
  feedbackPedagogique: string;
  activitesDifferenciees: DifferentiatedActivity[];
  groupVersions?: Record<GroupName, GroupGeneration>;
  reponsesAttendues?: Record<GroupName, string[]>;
};

export type GroupGeneration = {
  text: string;
  questions: GenerationQuestion[];
  feedbackPedagogique: string;
};

export type GroupPromptPayload = {
  group: GroupName;
  count: number;
  averageScore: number;
  weakSkills: string;
  students: {
    name: string;
    totalScore: number;
  }[];
};
