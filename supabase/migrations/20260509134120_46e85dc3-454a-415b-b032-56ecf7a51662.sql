-- ============================================================
-- COURSES
-- ============================================================
create table if not exists public.courses (
  code text primary key,
  title text not null,
  instructor text not null,
  instructor_role text default 'Lecturer',
  office_hours text,
  ects int not null default 5,
  semester text default 'S2 2025-26',
  description text,
  learning_objectives text[] default '{}',
  weeks int default 20,
  current_week int default 13,
  syllabus_url text,
  canvas_url text,
  slack_url text,
  created_at timestamptz not null default now()
);

alter table public.courses enable row level security;

create policy "Courses: authenticated read"
  on public.courses for select to authenticated using (true);

-- ============================================================
-- MATERIALS
-- ============================================================
create table if not exists public.course_materials (
  id uuid primary key default gen_random_uuid(),
  course_code text not null references public.courses(code) on delete cascade,
  week int not null,
  type text not null check (type in ('slides','reading','video','code','dataset')),
  title text not null,
  url text,
  pages int,
  duration_minutes int,
  uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_course_materials_course_week
  on public.course_materials(course_code, week);

alter table public.course_materials enable row level security;

create policy "Materials: authenticated read"
  on public.course_materials for select to authenticated using (true);

create policy "Materials: uploader can insert"
  on public.course_materials for insert to authenticated
  with check (auth.uid() = uploaded_by);

create policy "Materials: uploader can update"
  on public.course_materials for update to authenticated
  using (auth.uid() = uploaded_by);

create policy "Materials: uploader can delete"
  on public.course_materials for delete to authenticated
  using (auth.uid() = uploaded_by);

-- ============================================================
-- ANNOUNCEMENTS
-- ============================================================
create table if not exists public.course_announcements (
  id uuid primary key default gen_random_uuid(),
  course_code text not null references public.courses(code) on delete cascade,
  author_id uuid references auth.users(id) on delete set null,
  author_name text not null default 'Instructor',
  title text not null,
  body text not null,
  pinned boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_course_announcements_course_pinned
  on public.course_announcements(course_code, pinned desc, created_at desc);

alter table public.course_announcements enable row level security;

create policy "Announcements: authenticated read"
  on public.course_announcements for select to authenticated using (true);

create policy "Announcements: author can insert"
  on public.course_announcements for insert to authenticated
  with check (auth.uid() = author_id);

create policy "Announcements: author can update"
  on public.course_announcements for update to authenticated
  using (auth.uid() = author_id);

create policy "Announcements: author can delete"
  on public.course_announcements for delete to authenticated
  using (auth.uid() = author_id);

-- ============================================================
-- GRADES
-- ============================================================
create table if not exists public.course_grades (
  course_code text not null references public.courses(code) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  current_grade numeric(3,1),
  breakdown jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (course_code, user_id)
);

alter table public.course_grades enable row level security;

create policy "Grades: own select"
  on public.course_grades for select to authenticated
  using (auth.uid() = user_id);

create policy "Grades: own insert"
  on public.course_grades for insert to authenticated
  with check (auth.uid() = user_id);

create policy "Grades: own update"
  on public.course_grades for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Grades: own delete"
  on public.course_grades for delete to authenticated
  using (auth.uid() = user_id);

-- ============================================================
-- SEED COURSES
-- ============================================================
insert into public.courses (code, title, instructor, instructor_role, office_hours, ects, semester, description, learning_objectives, weeks, current_week, syllabus_url, canvas_url, slack_url) values
  ('RM2010', 'Research Methods', 'Dr. Eline Jansen', 'Associate Professor', 'Tue 14-16, Atlas 7.402', 5, 'S2 2025-26',
    'A foundational course in the design and execution of academic research. We move from formulating a research question, to selecting a methodology, to gathering and analysing evidence, with a strong emphasis on ethics, replicability, and clear scholarly writing. Expect weekly readings, three small lab exercises, and a final research proposal.',
    array['Formulate a focused, answerable research question grounded in the literature.','Select an appropriate methodology and justify it against alternatives.','Design ethical, reproducible data collection procedures.','Apply basic descriptive and inferential statistics to interpret evidence.','Communicate methodology and findings in academic prose.'],
    20, 13,
    'https://example.com/rm2010-syllabus.pdf', 'https://canvas.tue.nl/courses/rm2010', 'https://tueindhoven.slack.com/archives/rm2010') ,
  ('DS3050', 'Data Science', 'Prof. Bart Mulder', 'Full Professor', 'Wed 10-12, MetaForum 4.108', 6, 'S2 2025-26',
    'A hands-on introduction to data science with Python. We start from messy CSVs and end with deployed predictive models, working through pandas, scikit-learn, and reproducible notebook workflows along the way. You will leave the course confident in cleaning, exploring, modelling, and communicating with data.',
    array['Clean and explore real-world tabular datasets with pandas.','Build, evaluate, and compare classical ML models.','Justify choices of metric, train/test split, and feature engineering.','Communicate findings through annotated notebooks and clear visualisations.','Reason about model limitations, fairness, and reproducibility.'],
    20, 13,
    'https://example.com/ds3050-syllabus.pdf', 'https://canvas.tue.nl/courses/ds3050', 'https://tueindhoven.slack.com/archives/ds3050'),
  ('MK2200', 'Marketing Strategy', 'Dr. Saskia van der Berg', 'Associate Professor', 'Mon 13-15, Atlas 4.215', 5, 'S2 2025-26',
    'Strategic marketing for tech-driven organisations. The course covers segmentation, targeting and positioning, brand architecture, pricing strategy, and the metrics that actually move a business. Lectures alternate with case studies on Dutch and international brands.',
    array['Apply STP analysis to a real organisation.','Build and defend a positioning statement.','Design a coherent marketing mix aligned with strategy.','Choose and interpret meaningful marketing metrics.','Critique campaigns through the lens of brand strategy.'],
    20, 13,
    'https://example.com/mk2200-syllabus.pdf', 'https://canvas.tue.nl/courses/mk2200', 'https://tueindhoven.slack.com/archives/mk2200'),
  ('UX1500', 'UX Design', 'Drs. Mira Okonkwo', 'Lecturer & Practitioner', 'Thu 11-13, LaPlace 1.31', 5, 'S2 2025-26',
    'A practice-driven introduction to user experience design. You will move through research, ideation, prototyping in Figma, and usability testing — culminating in an evidence-based redesign of an existing digital product. Critique sessions every other week.',
    array['Conduct generative user research and synthesise findings into personas.','Translate insights into wireframes and interactive prototypes.','Plan and run a usability test with measurable outcomes.','Iterate designs based on test results and critique.','Communicate design decisions clearly to non-designers.'],
    20, 13,
    'https://example.com/ux1500-syllabus.pdf', 'https://canvas.tue.nl/courses/ux1500', 'https://tueindhoven.slack.com/archives/ux1500')
on conflict (code) do nothing;

-- ============================================================
-- SEED MATERIALS
-- ============================================================
insert into public.course_materials (course_code, week, type, title, pages, duration_minutes, url) values
  -- RM2010
  ('RM2010', 1, 'slides', 'Lecture 1 — What is research?', 32, null, '#'),
  ('RM2010', 1, 'reading', 'Booth et al. — The Craft of Research, ch. 1', 28, null, '#'),
  ('RM2010', 2, 'slides', 'Lecture 2 — Literature review', 36, null, '#'),
  ('RM2010', 2, 'reading', 'Boote & Beile — Scholars before researchers', 24, null, '#'),
  ('RM2010', 3, 'slides', 'Lecture 3 — Survey design', 41, null, '#'),
  ('RM2010', 4, 'video', 'Workshop — Writing research questions', null, 38, '#'),
  ('RM2010', 5, 'reading', 'Yin — Case Study Research, intro chapter', 22, null, '#'),
  ('RM2010', 6, 'slides', 'Lecture 6 — Qualitative coding', 29, null, '#'),
  ('RM2010', 7, 'dataset', 'Sample interview transcripts (anonymised)', null, null, '#'),
  ('RM2010', 8, 'slides', 'Lecture 8 — Statistical inference primer', 44, null, '#'),
  ('RM2010', 10, 'video', 'Guest lecture — Mixed methods (Prof. Smit)', null, 52, '#'),
  ('RM2010', 12, 'reading', 'APA 7 — Citing sources, the short version', 14, null, '#'),
  ('RM2010', 13, 'slides', 'Lecture 13 — Writing your methodology section', 27, null, '#'),
  ('RM2010', 13, 'reading', 'Becker — Tricks of the Trade, ch. 4', 18, null, '#'),
  -- DS3050
  ('DS3050', 1, 'slides', 'Lecture 1 — Tools, Jupyter and the data stack', 40, null, '#'),
  ('DS3050', 1, 'code', 'notebook-01-setup.ipynb', null, null, '#'),
  ('DS3050', 2, 'slides', 'Lecture 2 — pandas fundamentals', 48, null, '#'),
  ('DS3050', 2, 'dataset', 'TU/e canteen sales 2024 (CSV)', null, null, '#'),
  ('DS3050', 3, 'slides', 'Lecture 3 — Cleaning and missing data', 36, null, '#'),
  ('DS3050', 4, 'video', 'Walkthrough — From CSV to clean dataframe', null, 44, '#'),
  ('DS3050', 5, 'slides', 'Lecture 5 — Visualisation that explains', 33, null, '#'),
  ('DS3050', 6, 'reading', 'Tukey — The Future of Data Analysis (excerpt)', 21, null, '#'),
  ('DS3050', 7, 'code', 'notebook-07-eda.ipynb', null, null, '#'),
  ('DS3050', 8, 'slides', 'Lecture 8 — Linear and logistic regression', 51, null, '#'),
  ('DS3050', 10, 'slides', 'Lecture 10 — Tree-based models', 46, null, '#'),
  ('DS3050', 11, 'dataset', 'Eindhoven bike traffic 2023 (parquet)', null, null, '#'),
  ('DS3050', 13, 'slides', 'Lecture 13 — Cross-validation done right', 39, null, '#'),
  ('DS3050', 13, 'video', 'Office-hours recap — model selection', null, 27, '#'),
  -- MK2200
  ('MK2200', 1, 'slides', 'Lecture 1 — What strategy actually means', 31, null, '#'),
  ('MK2200', 2, 'reading', 'Porter — What is Strategy?', 24, null, '#'),
  ('MK2200', 3, 'slides', 'Lecture 3 — Segmentation', 35, null, '#'),
  ('MK2200', 4, 'reading', 'Case — Tony''s Chocolonely positioning', 12, null, '#'),
  ('MK2200', 5, 'slides', 'Lecture 5 — Positioning frameworks', 28, null, '#'),
  ('MK2200', 6, 'video', 'Interview — CMO of bol.com on brand', null, 41, '#'),
  ('MK2200', 7, 'slides', 'Lecture 7 — Pricing strategy', 33, null, '#'),
  ('MK2200', 8, 'reading', 'HBR — The good-better-best approach to pricing', 16, null, '#'),
  ('MK2200', 10, 'slides', 'Lecture 10 — Marketing metrics that matter', 29, null, '#'),
  ('MK2200', 11, 'dataset', 'Dutch SME marketing benchmarks 2024', null, null, '#'),
  ('MK2200', 12, 'slides', 'Lecture 12 — Digital channel mix', 38, null, '#'),
  ('MK2200', 13, 'slides', 'Lecture 13 — Building a positioning statement', 25, null, '#'),
  ('MK2200', 13, 'reading', 'Class case — Picnic''s growth story', 18, null, '#'),
  -- UX1500
  ('UX1500', 1, 'slides', 'Lecture 1 — Design as a verb', 27, null, '#'),
  ('UX1500', 2, 'reading', 'Norman — The Design of Everyday Things, ch. 1', 32, null, '#'),
  ('UX1500', 3, 'slides', 'Lecture 3 — User research methods', 41, null, '#'),
  ('UX1500', 4, 'video', 'Demo — Affinity mapping in 25 minutes', null, 25, '#'),
  ('UX1500', 5, 'slides', 'Lecture 5 — Personas without the cliches', 22, null, '#'),
  ('UX1500', 6, 'reading', 'Cooper — About Face, persona chapter', 27, null, '#'),
  ('UX1500', 7, 'slides', 'Lecture 7 — Wireframing principles', 34, null, '#'),
  ('UX1500', 8, 'video', 'Figma walkthrough — auto-layout & components', null, 48, '#'),
  ('UX1500', 9, 'slides', 'Lecture 9 — Heuristic evaluation', 26, null, '#'),
  ('UX1500', 10, 'reading', 'Nielsen — 10 Usability Heuristics (extended)', 14, null, '#'),
  ('UX1500', 11, 'slides', 'Lecture 11 — Running a usability test', 30, null, '#'),
  ('UX1500', 12, 'dataset', 'Sample usability test recordings (transcripts)', null, null, '#'),
  ('UX1500', 13, 'slides', 'Lecture 13 — Iterating from feedback', 28, null, '#'),
  ('UX1500', 13, 'video', 'Crit session — student midterm reviews', null, 62, '#');

-- ============================================================
-- SEED ANNOUNCEMENTS
-- ============================================================
insert into public.course_announcements (course_code, author_name, title, body, pinned, created_at) values
  ('RM2010', 'Dr. Eline Jansen', 'Welcome to Research Methods (Spring)', 'A short note to kick off the semester. Read the **course manual** before our first session — especially the section on assessments. Office hours start Tuesday week 1.', true, now() - interval '60 days'),
  ('RM2010', 'Dr. Eline Jansen', 'Guest lecture — mixed methods', 'Prof. Smit (Utrecht) joins us next Thursday. Attendance is recommended; the talk feeds directly into Assignment 2.', false, now() - interval '5 days'),
  ('RM2010', 'Dr. Eline Jansen', 'Assignment 2 deadline extended', 'You now have until Sunday 23:59. Use the extra time to refine your methodology section — quality over speed.', false, now() - interval '3 days'),
  ('RM2010', 'Dr. Eline Jansen', 'Reading update for week 13', 'Replace the Becker chapter on the syllabus with the version posted in Materials — it''s a cleaner edition.', false, now() - interval '1 day'),
  ('RM2010', 'Dr. Eline Jansen', 'Office hours moved this week', 'Tuesday office hours move to Wednesday 14-16, same room. Apologies for the short notice.', false, now() - interval '6 hours'),

  ('DS3050', 'Prof. Bart Mulder', 'Notebook setup before week 1', 'Please install the conda env from the README **before** the first lab. We will not spend lecture time debugging environments.', true, now() - interval '70 days'),
  ('DS3050', 'Prof. Bart Mulder', 'New dataset — bike traffic', 'A fresh dataset from the city of Eindhoven is available in Materials, week 11. Use it for the optional bonus task.', false, now() - interval '8 days'),
  ('DS3050', 'Prof. Bart Mulder', 'Midterm grades posted', 'You can find your midterm grade and breakdown in the Grades tab. Reach out in office hours if you''d like feedback.', false, now() - interval '4 days'),
  ('DS3050', 'Prof. Bart Mulder', 'Final project teams', 'Form your teams of 3 by Friday. Solo or pairs only with explicit approval.', false, now() - interval '2 days'),
  ('DS3050', 'Prof. Bart Mulder', 'Lecture 13 slides up', 'Cross-validation slides are uploaded. Skim before the lecture so we can move fast.', false, now() - interval '12 hours'),

  ('MK2200', 'Dr. Saskia van der Berg', 'Welcome — read this first', 'Three things to know: (1) cases are graded for argument, not opinion; (2) class participation matters; (3) we use the Picnic case throughout the semester.', true, now() - interval '65 days'),
  ('MK2200', 'Dr. Saskia van der Berg', 'Tony''s Chocolonely case prep', 'For next Monday, come with a one-paragraph positioning statement for Tony''s. We''ll workshop them in class.', false, now() - interval '10 days'),
  ('MK2200', 'Dr. Saskia van der Berg', 'Pricing assignment clarification', 'Your competitor analysis only needs to cover three competitors, not five. The brief has been updated.', false, now() - interval '6 days'),
  ('MK2200', 'Dr. Saskia van der Berg', 'Guest — CMO of bol.com', 'The interview from week 6 is now in Materials. Required viewing before week 8.', false, now() - interval '2 days'),
  ('MK2200', 'Dr. Saskia van der Berg', 'Final exam structure', 'Two short essays + one strategic recommendation. Sample questions in the Resources panel.', false, now() - interval '4 hours'),

  ('UX1500', 'Drs. Mira Okonkwo', 'Studio etiquette + Figma access', 'Set up your Figma student account before week 1. Studio etiquette: phones away, critique respectfully, design loudly.', true, now() - interval '55 days'),
  ('UX1500', 'Drs. Mira Okonkwo', 'Crit session moved', 'Tomorrow''s crit moves to LaPlace 1.31 (more wall space). Bring printed wireframes A3 or larger.', false, now() - interval '7 days'),
  ('UX1500', 'Drs. Mira Okonkwo', 'Heuristic evaluation rubric', 'I''ve added concrete examples to the rubric in Assignments. Re-read before submitting — many of you are missing severity ratings.', false, now() - interval '4 days'),
  ('UX1500', 'Drs. Mira Okonkwo', 'Usability test participants', 'I can introduce you to first-year students if you''re struggling to recruit. Slack me before the weekend.', false, now() - interval '2 days'),
  ('UX1500', 'Drs. Mira Okonkwo', 'Final project briefs are out', 'Pick a real product, not a toy example. Briefs are in Materials, week 13.', false, now() - interval '10 hours');
