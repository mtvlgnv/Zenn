-- 1. Extend profiles with locale/region settings
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS locale text DEFAULT 'en',
  ADD COLUMN IF NOT EXISTS timezone text DEFAULT 'Europe/Amsterdam',
  ADD COLUMN IF NOT EXISTS date_format text DEFAULT 'long',
  ADD COLUMN IF NOT EXISTS time_format text DEFAULT '24h',
  ADD COLUMN IF NOT EXISTS week_start text DEFAULT 'monday',
  ADD COLUMN IF NOT EXISTS auto_translate boolean DEFAULT false;

-- 2. Notification prefs
CREATE TABLE IF NOT EXISTS public.user_notification_prefs (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  prefs jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.user_notification_prefs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "NotifPrefs: own select" ON public.user_notification_prefs
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "NotifPrefs: own insert" ON public.user_notification_prefs
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "NotifPrefs: own update" ON public.user_notification_prefs
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 3. Privacy prefs
CREATE TABLE IF NOT EXISTS public.user_privacy_prefs (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  prefs jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.user_privacy_prefs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "PrivPrefs: own select" ON public.user_privacy_prefs
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "PrivPrefs: own insert" ON public.user_privacy_prefs
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "PrivPrefs: own update" ON public.user_privacy_prefs
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 4. Extend handle_new_user trigger to seed prefs rows
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.profiles (id, role, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'role', 'student'),
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_notification_prefs (user_id) VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.user_privacy_prefs (user_id) VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

-- Ensure trigger exists (it should already, but be defensive)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 5. Backfill prefs rows for existing users
INSERT INTO public.user_notification_prefs (user_id)
SELECT id FROM public.profiles ON CONFLICT (user_id) DO NOTHING;

INSERT INTO public.user_privacy_prefs (user_id)
SELECT id FROM public.profiles ON CONFLICT (user_id) DO NOTHING;