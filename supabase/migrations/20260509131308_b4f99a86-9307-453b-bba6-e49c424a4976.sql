
-- Publishers
CREATE TABLE public.publishers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('newspaper','association','venue','department')),
  name text NOT NULL,
  handle text NOT NULL UNIQUE,
  bio text,
  logo_url text,
  verified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.publishers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Publishers: anyone can view" ON public.publishers FOR SELECT USING (true);
CREATE POLICY "Publishers: owner can insert" ON public.publishers FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Publishers: owner can update" ON public.publishers FOR UPDATE TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Publishers: owner can delete" ON public.publishers FOR DELETE TO authenticated USING (auth.uid() = owner_id);

-- News articles
CREATE TABLE public.news_articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  publisher_id uuid NOT NULL REFERENCES public.publishers(id) ON DELETE CASCADE,
  title text NOT NULL,
  dek text,
  body text NOT NULL,
  category text NOT NULL DEFAULT 'news' CHECK (category IN ('news','opinion','culture','sports','science')),
  hero_image_url text,
  reading_minutes int,
  published_at timestamptz NOT NULL DEFAULT now(),
  views int NOT NULL DEFAULT 0
);
ALTER TABLE public.news_articles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Articles: anyone can view" ON public.news_articles FOR SELECT USING (true);
CREATE POLICY "Articles: publisher owner can insert" ON public.news_articles FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.publishers p WHERE p.id = publisher_id AND p.owner_id = auth.uid()));
CREATE POLICY "Articles: publisher owner can update" ON public.news_articles FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.publishers p WHERE p.id = publisher_id AND p.owner_id = auth.uid()));
CREATE POLICY "Articles: publisher owner can delete" ON public.news_articles FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.publishers p WHERE p.id = publisher_id AND p.owner_id = auth.uid()));
CREATE INDEX idx_news_published_at ON public.news_articles(published_at DESC);

-- Leisure events
CREATE TABLE public.leisure_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  publisher_id uuid NOT NULL REFERENCES public.publishers(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  category text NOT NULL CHECK (category IN ('association','party','cinema','music','sports','talk','other')),
  starts_at timestamptz NOT NULL,
  ends_at timestamptz,
  location text NOT NULL,
  building_id text,
  price_cents int NOT NULL DEFAULT 0,
  ticket_url text,
  cover_image_url text,
  capacity int,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.leisure_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Events: anyone can view" ON public.leisure_events FOR SELECT USING (true);
CREATE POLICY "Events: publisher owner can insert" ON public.leisure_events FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.publishers p WHERE p.id = publisher_id AND p.owner_id = auth.uid()));
CREATE POLICY "Events: publisher owner can update" ON public.leisure_events FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.publishers p WHERE p.id = publisher_id AND p.owner_id = auth.uid()));
CREATE POLICY "Events: publisher owner can delete" ON public.leisure_events FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.publishers p WHERE p.id = publisher_id AND p.owner_id = auth.uid()));
CREATE INDEX idx_events_starts_at ON public.leisure_events(starts_at);

-- Event attendees
CREATE TABLE public.event_attendees (
  event_id uuid NOT NULL REFERENCES public.leisure_events(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status text NOT NULL CHECK (status IN ('going','interested')),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (event_id, user_id)
);
ALTER TABLE public.event_attendees ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Attendees: anyone can view counts" ON public.event_attendees FOR SELECT USING (true);
CREATE POLICY "Attendees: user inserts own" ON public.event_attendees FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Attendees: user updates own" ON public.event_attendees FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Attendees: user deletes own" ON public.event_attendees FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Storage bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('publisher-media', 'publisher-media', true) ON CONFLICT (id) DO NOTHING;
CREATE POLICY "publisher-media: public read" ON storage.objects FOR SELECT USING (bucket_id = 'publisher-media');
CREATE POLICY "publisher-media: auth insert" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'publisher-media');
CREATE POLICY "publisher-media: owner update" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'publisher-media' AND auth.uid() = owner);
CREATE POLICY "publisher-media: owner delete" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'publisher-media' AND auth.uid() = owner);
