create extension if not exists pgcrypto;

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'teacher',
  school_name text,
  class_level text,
  created_at timestamp with time zone not null default now()
);

create table if not exists assessments (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users(id) on delete cascade,
  student_id uuid references students(id) on delete cascade,
  pretest_score numeric,
  posttest_score numeric,
  max_score numeric not null default 20,
  group_label text check (group_label in ('G1', 'G2', 'G3')),
  progress_score numeric generated always as (coalesce(posttest_score, 0) - coalesce(pretest_score, 0)) stored,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

alter table students add column if not exists teacher_id uuid references auth.users(id) on delete cascade;
alter table students add column if not exists student_code text;
alter table students add column if not exists class_level text;
alter table students add column if not exists notes text;

create table if not exists group_activities (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users(id) on delete cascade,
  group_label text not null check (group_label in ('G1', 'G2', 'G3')),
  group_title text,
  group_profile text,
  reading_text text,
  objective text,
  instructions text,
  questions jsonb not null default '[]'::jsonb,
  pedagogical_help text,
  remediation_or_extension text,
  teacher_role text,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

create table if not exists experiment_summary (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users(id) on delete cascade,
  title text,
  general_context text,
  diagnostic_summary text,
  grouping_summary text,
  activities_summary text,
  evaluation_summary text,
  conclusion text,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

create index if not exists profiles_role_idx on profiles(role);
create index if not exists students_teacher_id_idx on students(teacher_id);
create index if not exists students_student_code_idx on students(student_code);
create index if not exists assessments_teacher_id_idx on assessments(teacher_id);
create index if not exists assessments_student_id_idx on assessments(student_id);
create index if not exists group_activities_teacher_id_idx on group_activities(teacher_id);
create index if not exists experiment_summary_teacher_id_idx on experiment_summary(teacher_id);

alter table profiles enable row level security;
alter table students enable row level security;
alter table assessments enable row level security;
alter table group_activities enable row level security;
alter table experiment_summary enable row level security;

drop policy if exists "profiles own select" on profiles;
drop policy if exists "profiles own insert" on profiles;
drop policy if exists "profiles own update" on profiles;
drop policy if exists "profiles own delete" on profiles;
drop policy if exists "students own experimental select" on students;
drop policy if exists "students own experimental insert" on students;
drop policy if exists "students own experimental update" on students;
drop policy if exists "students own experimental delete" on students;
drop policy if exists "assessments own select" on assessments;
drop policy if exists "assessments own insert" on assessments;
drop policy if exists "assessments own update" on assessments;
drop policy if exists "assessments own delete" on assessments;
drop policy if exists "group activities own select" on group_activities;
drop policy if exists "group activities own insert" on group_activities;
drop policy if exists "group activities own update" on group_activities;
drop policy if exists "group activities own delete" on group_activities;
drop policy if exists "experiment summary own select" on experiment_summary;
drop policy if exists "experiment summary own insert" on experiment_summary;
drop policy if exists "experiment summary own update" on experiment_summary;
drop policy if exists "experiment summary own delete" on experiment_summary;

create policy "profiles own select" on profiles for select using (id = auth.uid());
create policy "profiles own insert" on profiles for insert with check (id = auth.uid());
create policy "profiles own update" on profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles own delete" on profiles for delete using (id = auth.uid());

create policy "students own experimental select" on students for select using (
  teacher_id = auth.uid()
  or exists (
    select 1 from classes
    join teachers on teachers.id = classes.teacher_id
    where classes.id = students.class_id and teachers.user_id = auth.uid()
  )
);
create policy "students own experimental insert" on students for insert with check (
  teacher_id = auth.uid()
  or exists (
    select 1 from classes
    join teachers on teachers.id = classes.teacher_id
    where classes.id = students.class_id and teachers.user_id = auth.uid()
  )
);
create policy "students own experimental update" on students for update using (
  teacher_id = auth.uid()
  or exists (
    select 1 from classes
    join teachers on teachers.id = classes.teacher_id
    where classes.id = students.class_id and teachers.user_id = auth.uid()
  )
) with check (
  teacher_id = auth.uid()
  or exists (
    select 1 from classes
    join teachers on teachers.id = classes.teacher_id
    where classes.id = students.class_id and teachers.user_id = auth.uid()
  )
);
create policy "students own experimental delete" on students for delete using (
  teacher_id = auth.uid()
  or exists (
    select 1 from classes
    join teachers on teachers.id = classes.teacher_id
    where classes.id = students.class_id and teachers.user_id = auth.uid()
  )
);

create policy "assessments own select" on assessments for select using (teacher_id = auth.uid());
create policy "assessments own insert" on assessments for insert with check (teacher_id = auth.uid());
create policy "assessments own update" on assessments for update using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());
create policy "assessments own delete" on assessments for delete using (teacher_id = auth.uid());

create policy "group activities own select" on group_activities for select using (teacher_id = auth.uid());
create policy "group activities own insert" on group_activities for insert with check (teacher_id = auth.uid());
create policy "group activities own update" on group_activities for update using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());
create policy "group activities own delete" on group_activities for delete using (teacher_id = auth.uid());

create policy "experiment summary own select" on experiment_summary for select using (teacher_id = auth.uid());
create policy "experiment summary own insert" on experiment_summary for insert with check (teacher_id = auth.uid());
create policy "experiment summary own update" on experiment_summary for update using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());
create policy "experiment summary own delete" on experiment_summary for delete using (teacher_id = auth.uid());
