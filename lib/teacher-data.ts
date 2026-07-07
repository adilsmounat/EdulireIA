"use client";

import { getSupabaseClient, supabaseConfigMessage, supabaseRequestMessage } from "@/lib/supabase";
import { emptyState } from "@/lib/storage";
import type { AppState, GeneratedActivity, GroupName, PostTestResult, Skill, StudentResult } from "@/types";

type TeacherContext = {
  teacherId: string;
  classId: string;
};

type TeacherProfileInput = {
  fullName?: string;
  schoolName?: string;
  classLevel?: string;
};

type ScoreRow = Record<Skill, number> & {
  total_score: number;
};

type PosttestRow = ScoreRow & {
  progression: number;
};

type StudentRow = {
  id: string;
  name: string;
  group_name: GroupName | null;
  pretest_results: ScoreRow[] | null;
  posttest_results: PosttestRow[] | null;
};

type ActivityRow = {
  id: string;
  group_name: GroupName | null;
  theme: string | null;
  skill: Skill | null;
  difficulty: string | null;
  question_count: number | null;
  session_id: string | null;
  generated_text: string | null;
  created_at: string | null;
};

export type ExperimentalAssessmentInput = {
  studentCode: string;
  classLevel?: string;
  notes?: string;
  pretestScore: number;
  posttestScore: number;
  maxScore: number;
  groupLabel: GroupName;
};

export async function ensureTeacherContext(profile?: string | TeacherProfileInput): Promise<TeacherContext | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError) throw new Error(supabaseRequestMessage("La lecture du compte connecté", authError));

  const user = authData.user;
  if (!user?.email) return null;

  const profileInput = typeof profile === "string" ? { fullName: profile } : profile || {};
  const profileName = profileInput.fullName || user.user_metadata?.full_name || user.email;
  const classLevel = profileInput.classLevel || "Sixième année primaire";

  // `profiles` is the new teacher profile table. The legacy `teachers/classes`
  // tables remain supported so existing deployments keep working during migration.
  await supabase.from("profiles").upsert({
    id: user.id,
    full_name: profileName,
    role: "teacher",
    school_name: profileInput.schoolName || null,
    class_level: classLevel
  });
  const { data: existingTeacher, error: teacherError } = await supabase
    .from("teachers")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (teacherError) throw new Error(supabaseRequestMessage("La lecture du profil enseignant", teacherError));

  let teacherId = existingTeacher?.id ? String(existingTeacher.id) : undefined;
  if (!teacherId) {
    const { data: createdTeacher, error } = await supabase
      .from("teachers")
      .insert({ user_id: user.id, full_name: profileName, email: user.email })
      .select("id")
      .single();

    if (error) throw new Error(supabaseRequestMessage("La création du profil enseignant", error));
    teacherId = String(createdTeacher.id);
  }

  const { data: existingClass, error: classError } = await supabase
    .from("classes")
    .select("id")
    .eq("teacher_id", teacherId)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (classError) throw new Error(supabaseRequestMessage("La lecture de la classe", classError));

  let classId = existingClass?.id ? String(existingClass.id) : undefined;
  if (!classId) {
    const { data: createdClass, error } = await supabase
      .from("classes")
      .insert({ teacher_id: teacherId, name: "Classe principale", level: classLevel, school_year: "2025-2026" })
      .select("id")
      .single();

    if (error) throw new Error(supabaseRequestMessage("La création de la classe", error));
    classId = String(createdClass.id);
  }

  return { teacherId, classId };
}

function scoreFromRow(row?: ScoreRow | null) {
  return {
    explicite: Number(row?.explicite || 0),
    inference: Number(row?.inference || 0),
    lexique: Number(row?.lexique || 0),
    reformulation: Number(row?.reformulation || 0),
    application: Number(row?.application || 0),
    totalScore: Number(row?.total_score || 0)
  };
}

export async function loadTeacherState(): Promise<AppState> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error(supabaseConfigMessage());

  const context = await ensureTeacherContext();
  if (!context) return emptyState;

  const { data: studentRows, error: studentError } = await supabase
    .from("students")
    .select("id,name,group_name,pretest_results(explicite,inference,lexique,reformulation,application,total_score),posttest_results(explicite,inference,lexique,reformulation,application,total_score,progression)")
    .eq("class_id", context.classId)
    .order("created_at", { ascending: true });

  if (studentError) throw new Error(supabaseRequestMessage("Le chargement des élèves et résultats", studentError));

  const rows = (studentRows || []) as StudentRow[];
  const students: StudentResult[] = rows.map((student) => ({
    id: student.id,
    name: student.name,
    ...scoreFromRow(student.pretest_results?.[0]),
    groupName: student.group_name || undefined
  }));

  const posttests = rows.reduce<PostTestResult[]>((items, student) => {
      const posttest = student.posttest_results?.[0];
      if (!posttest) return items;

      items.push({
        id: student.id,
        name: student.name,
        ...scoreFromRow(posttest),
        groupName: student.group_name || undefined,
        progression: Number(posttest.progression || 0)
      });

      return items;
    }, []);

  const { data: activityRows, error: activityError } = await supabase
    .from("generated_activities")
    .select("id,group_name,theme,skill,difficulty,question_count,session_id,generated_text,created_at")
    .eq("class_id", context.classId)
    .order("created_at", { ascending: false });

  if (activityError) throw new Error(supabaseRequestMessage("Le chargement des activités différenciées", activityError));

  const activities: GeneratedActivity[] = ((activityRows || []) as ActivityRow[]).map((activity) => ({
    id: activity.id,
    groupName: activity.group_name || "G1",
    theme: activity.theme || "",
    skill: activity.skill || "explicite",
    difficulty: activity.difficulty || "",
    questionCount: activity.question_count || 5,
    content: activity.generated_text || "",
    createdAt: activity.created_at || new Date().toISOString(),
    sessionId: activity.session_id || undefined
  }));

  return { students, posttests, activities };
}

export async function savePretestForCurrentTeacher(students: StudentResult[]) {
  const supabase = getSupabaseClient();
  const context = await ensureTeacherContext();
  if (!supabase || !context || !students.length) return;

  const { error: studentError } = await supabase.from("students").upsert(
    students.map((student) => ({
      id: student.id,
      class_id: context.classId,
      name: student.name,
      code: student.id.slice(0, 8),
      group_name: student.groupName || null
    }))
  );

  if (studentError) throw new Error(supabaseRequestMessage("L'enregistrement des élèves", studentError));

  const { error: deleteError } = await supabase.from("pretest_results").delete().in("student_id", students.map((student) => student.id));
  if (deleteError) throw new Error(supabaseRequestMessage("La mise à jour du pré-test", deleteError));

  const { error: resultError } = await supabase.from("pretest_results").insert(
    students.map((student) => ({
      student_id: student.id,
      explicite: student.explicite,
      inference: student.inference,
      lexique: student.lexique,
      reformulation: student.reformulation,
      application: student.application,
      total_score: student.totalScore
    }))
  );

  if (resultError) throw new Error(supabaseRequestMessage("L'enregistrement du pré-test", resultError));
}

export async function savePosttestForCurrentTeacher(posttest: PostTestResult) {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  const { error: deleteError } = await supabase.from("posttest_results").delete().eq("student_id", posttest.id);
  if (deleteError) throw new Error(supabaseRequestMessage("La mise à jour du post-test", deleteError));

  const { data, error } = await supabase
    .from("posttest_results")
    .insert({
      student_id: posttest.id,
      explicite: posttest.explicite,
      inference: posttest.inference,
      lexique: posttest.lexique,
      reformulation: posttest.reformulation,
      application: posttest.application,
      total_score: posttest.totalScore,
      progression: posttest.progression
    })
    .select("id")
    .single();

  if (error) throw new Error(supabaseRequestMessage("L'enregistrement du post-test", error));

  const context = await ensureTeacherContext();
  if (!context) return;

  const { error: progressError } = await supabase.from("progress_tracking").insert({
    class_id: context.classId,
    student_id: posttest.id,
    posttest_result_id: data.id,
    pretest_total: posttest.totalScore - posttest.progression,
    posttest_total: posttest.totalScore,
    progression: posttest.progression
  });

  if (progressError) throw new Error(supabaseRequestMessage("L'enregistrement du suivi des progrès", progressError));
}

export async function saveGeneratedActivityForCurrentTeacher(activity: GeneratedActivity) {
  const supabase = getSupabaseClient();
  const context = await ensureTeacherContext();
  if (!supabase || !context) return;

  const { error } = await supabase.from("generated_activities").insert({
    id: activity.id,
    class_id: context.classId,
    group_name: activity.groupName,
    theme: activity.theme,
    skill: activity.skill,
    difficulty: activity.difficulty,
    question_count: activity.questionCount,
    session_id: activity.sessionId || null,
    generated_text: activity.content,
    questions: [],
    correction: ""
  });

  if (error) throw new Error(supabaseRequestMessage("L'enregistrement de l'activité", error));
}

export async function saveExperimentalAssessmentsForCurrentTeacher(rows: ExperimentalAssessmentInput[]) {
  const supabase = getSupabaseClient();
  const context = await ensureTeacherContext();
  if (!supabase || !context || !rows.length) return;

  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData.user) throw new Error("La session enseignant n'est plus disponible.");

  for (const row of rows) {
    const code = row.studentCode.trim().toUpperCase();
    const { data: existingStudent, error: readError } = await supabase
      .from("students")
      .select("id")
      .eq("teacher_id", authData.user.id)
      .eq("student_code", code)
      .maybeSingle();

    if (readError) throw new Error(supabaseRequestMessage("La lecture de l'élève anonymisé", readError));

    let studentId = existingStudent?.id ? String(existingStudent.id) : "";
    if (!studentId) {
      const { data: createdStudent, error: createError } = await supabase
        .from("students")
        .insert({
          class_id: context.classId,
          teacher_id: authData.user.id,
          student_code: code,
          name: code,
          code,
          class_level: row.classLevel || null,
          notes: row.notes || null,
          group_name: row.groupLabel
        })
        .select("id")
        .single();

      if (createError) throw new Error(supabaseRequestMessage("La création de l'élève anonymisé", createError));
      studentId = String(createdStudent.id);
    } else {
      const { error: updateError } = await supabase
        .from("students")
        .update({
          class_level: row.classLevel || null,
          notes: row.notes || null,
          group_name: row.groupLabel
        })
        .eq("id", studentId);

      if (updateError) throw new Error(supabaseRequestMessage("La mise à jour de l'élève anonymisé", updateError));
    }

    const { data: existingAssessment, error: assessmentReadError } = await supabase
      .from("assessments")
      .select("id")
      .eq("teacher_id", authData.user.id)
      .eq("student_id", studentId)
      .maybeSingle();

    if (assessmentReadError) throw new Error(supabaseRequestMessage("La lecture des résultats", assessmentReadError));

    const payload = {
      teacher_id: authData.user.id,
      student_id: studentId,
      pretest_score: row.pretestScore,
      posttest_score: row.posttestScore,
      max_score: row.maxScore,
      group_label: row.groupLabel,
      updated_at: new Date().toISOString()
    };

    const { error: assessmentError } = existingAssessment?.id
      ? await supabase.from("assessments").update(payload).eq("id", existingAssessment.id)
      : await supabase.from("assessments").insert(payload);

    if (assessmentError) throw new Error(supabaseRequestMessage("L'enregistrement des résultats", assessmentError));
  }
}

export async function saveActivitySessionForCurrentTeacher(activityId: string, sessionId: string) {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  const { error } = await supabase
    .from("generated_activities")
    .update({ session_id: sessionId || null })
    .eq("id", activityId);

  if (error) throw new Error(supabaseRequestMessage("L'association de l'activité à la séance", error));
}
