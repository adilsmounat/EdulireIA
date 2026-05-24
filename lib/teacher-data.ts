"use client";

import { getSupabaseClient } from "@/lib/supabase";
import type { GeneratedActivity, PostTestResult, StudentResult } from "@/types";

type TeacherContext = {
  teacherId: string;
  classId: string;
};

export async function ensureTeacherContext(fullName?: string): Promise<TeacherContext | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const { data: authData } = await supabase.auth.getUser();
  const user = authData.user;
  if (!user?.email) return null;

  const profileName = fullName || user.user_metadata?.full_name || user.email;
  const { data: existingTeacher } = await supabase
    .from("teachers")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  let teacherId = existingTeacher?.id;
  if (!teacherId) {
    const { data: createdTeacher, error } = await supabase
      .from("teachers")
      .insert({ user_id: user.id, full_name: profileName, email: user.email })
      .select("id")
      .single();
    if (error) throw error;
    teacherId = createdTeacher.id;
  }

  const { data: existingClass } = await supabase
    .from("classes")
    .select("id")
    .eq("teacher_id", teacherId)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  let classId = existingClass?.id;
  if (!classId) {
    const { data: createdClass, error } = await supabase
      .from("classes")
      .insert({ teacher_id: teacherId, name: "Classe de démonstration", level: "Sixième année primaire", school_year: "2025-2026" })
      .select("id")
      .single();
    if (error) throw error;
    classId = createdClass.id;
  }

  return { teacherId, classId };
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
  if (studentError) throw studentError;

  await supabase.from("pretest_results").delete().in("student_id", students.map((student) => student.id));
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
  if (resultError) throw resultError;
}

export async function savePosttestForCurrentTeacher(posttest: PostTestResult) {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  await supabase.from("posttest_results").delete().eq("student_id", posttest.id);
  const { error } = await supabase.from("posttest_results").insert({
    student_id: posttest.id,
    explicite: posttest.explicite,
    inference: posttest.inference,
    lexique: posttest.lexique,
    reformulation: posttest.reformulation,
    application: posttest.application,
    total_score: posttest.totalScore,
    progression: posttest.progression
  });
  if (error) throw error;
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
    generated_text: activity.content,
    questions: [],
    correction: ""
  });
  if (error) throw error;
}
