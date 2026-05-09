CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TABLE public.course_schedule (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_code text NOT NULL,
  course_name text NOT NULL,
  course_color text NOT NULL DEFAULT 'blue',
  type text NOT NULL CHECK (type IN ('lecture','tutorial','lab')),
  day_of_week int NOT NULL CHECK (day_of_week BETWEEN 1 AND 5),
  start_time time NOT NULL,
  end_time time NOT NULL,
  room text NOT NULL,
  building_id text,
  teacher_id uuid,
  teacher_name text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (end_time > start_time)
);

CREATE INDEX idx_course_schedule_day ON public.course_schedule (day_of_week, start_time);
CREATE INDEX idx_course_schedule_course ON public.course_schedule (course_code);
CREATE INDEX idx_course_schedule_teacher ON public.course_schedule (teacher_id);

ALTER TABLE public.course_schedule ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Schedule: authenticated read"
  ON public.course_schedule FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Schedule: teacher insert own"
  ON public.course_schedule FOR INSERT TO authenticated
  WITH CHECK (teacher_id = auth.uid());

CREATE POLICY "Schedule: teacher update own"
  ON public.course_schedule FOR UPDATE TO authenticated
  USING (teacher_id = auth.uid())
  WITH CHECK (teacher_id = auth.uid());

CREATE POLICY "Schedule: teacher delete own"
  ON public.course_schedule FOR DELETE TO authenticated
  USING (teacher_id = auth.uid());

CREATE TRIGGER trg_course_schedule_touch
  BEFORE UPDATE ON public.course_schedule
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();