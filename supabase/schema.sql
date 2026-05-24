create extension if not exists pgcrypto;

create table if not exists teachers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  created_at timestamp with time zone default now()
);

create table if not exists classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references teachers(id) on delete cascade,
  name text not null,
  level text,
  school_year text,
  created_at timestamp with time zone default now()
);

create table if not exists students (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references classes(id) on delete cascade,
  name text not null,
  code text,
  group_name text check (group_name in ('G1', 'G2', 'G3') or group_name is null),
  created_at timestamp with time zone default now()
);

create table if not exists pretest_results (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  explicite numeric default 0 check (explicite >= 0 and explicite <= 5),
  inference numeric default 0 check (inference >= 0 and inference <= 5),
  lexique numeric default 0 check (lexique >= 0 and lexique <= 5),
  reformulation numeric default 0 check (reformulation >= 0 and reformulation <= 5),
  application numeric default 0 check (application >= 0 and application <= 5),
  total_score numeric default 0 check (total_score >= 0 and total_score <= 25),
  created_at timestamp with time zone default now()
);

create table if not exists posttest_results (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  explicite numeric default 0 check (explicite >= 0 and explicite <= 5),
  inference numeric default 0 check (inference >= 0 and inference <= 5),
  lexique numeric default 0 check (lexique >= 0 and lexique <= 5),
  reformulation numeric default 0 check (reformulation >= 0 and reformulation <= 5),
  application numeric default 0 check (application >= 0 and application <= 5),
  total_score numeric default 0 check (total_score >= 0 and total_score <= 25),
  progression numeric default 0,
  created_at timestamp with time zone default now()
);

create table if not exists generated_activities (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references classes(id) on delete cascade,
  group_name text,
  theme text,
  skill text,
  difficulty text,
  generated_text text,
  questions jsonb default '[]'::jsonb,
  correction text,
  created_at timestamp with time zone default now()
);

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references classes(id) on delete cascade,
  title text not null,
  content text,
  created_at timestamp with time zone default now()
);

alter table teachers enable row level security;
alter table classes enable row level security;
alter table students enable row level security;
alter table pretest_results enable row level security;
alter table posttest_results enable row level security;
alter table generated_activities enable row level security;
alter table reports enable row level security;

create policy "teachers can manage own profile" on teachers
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "teachers can manage own classes" on classes
  for all using (
    exists (select 1 from teachers where teachers.id = classes.teacher_id and teachers.user_id = auth.uid())
  )
  with check (
    exists (select 1 from teachers where teachers.id = classes.teacher_id and teachers.user_id = auth.uid())
  );

create policy "teachers can manage own students" on students
  for all using (
    exists (
      select 1 from classes
      join teachers on teachers.id = classes.teacher_id
      where classes.id = students.class_id and teachers.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from classes
      join teachers on teachers.id = classes.teacher_id
      where classes.id = students.class_id and teachers.user_id = auth.uid()
    )
  );

create policy "teachers can manage own pretests" on pretest_results
  for all using (
    exists (
      select 1 from students
      join classes on classes.id = students.class_id
      join teachers on teachers.id = classes.teacher_id
      where students.id = pretest_results.student_id and teachers.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from students
      join classes on classes.id = students.class_id
      join teachers on teachers.id = classes.teacher_id
      where students.id = pretest_results.student_id and teachers.user_id = auth.uid()
    )
  );

create policy "teachers can manage own posttests" on posttest_results
  for all using (
    exists (
      select 1 from students
      join classes on classes.id = students.class_id
      join teachers on teachers.id = classes.teacher_id
      where students.id = posttest_results.student_id and teachers.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from students
      join classes on classes.id = students.class_id
      join teachers on teachers.id = classes.teacher_id
      where students.id = posttest_results.student_id and teachers.user_id = auth.uid()
    )
  );

create policy "teachers can manage own activities" on generated_activities
  for all using (
    exists (
      select 1 from classes
      join teachers on teachers.id = classes.teacher_id
      where classes.id = generated_activities.class_id and teachers.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from classes
      join teachers on teachers.id = classes.teacher_id
      where classes.id = generated_activities.class_id and teachers.user_id = auth.uid()
    )
  );

create policy "teachers can manage own reports" on reports
  for all using (
    exists (
      select 1 from classes
      join teachers on teachers.id = classes.teacher_id
      where classes.id = reports.class_id and teachers.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from classes
      join teachers on teachers.id = classes.teacher_id
      where classes.id = reports.class_id and teachers.user_id = auth.uid()
    )
  );
