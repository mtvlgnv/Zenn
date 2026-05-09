
-- ENUM-via-CHECK Marketplace tables

CREATE TABLE public.market_listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text,
  category text NOT NULL CHECK (category IN ('books','bikes','furniture','electronics','clothing','tickets','other')),
  condition text NOT NULL CHECK (condition IN ('new','like-new','good','fair','for-parts')),
  price_cents int NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'EUR',
  location text,
  building_id text,
  status text NOT NULL DEFAULT 'available' CHECK (status IN ('available','reserved','sold','withdrawn')),
  is_negotiable boolean NOT NULL DEFAULT true,
  course_code text REFERENCES public.courses(code),
  views int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  sold_at timestamptz
);
CREATE INDEX idx_market_listings_browse ON public.market_listings (category, status, created_at DESC);
CREATE INDEX idx_market_listings_seller ON public.market_listings (seller_id);

CREATE TABLE public.market_listing_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid REFERENCES public.market_listings(id) ON DELETE CASCADE NOT NULL,
  url text NOT NULL,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_market_listing_images_listing ON public.market_listing_images (listing_id, position);

CREATE TABLE public.market_saved (
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  listing_id uuid REFERENCES public.market_listings(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, listing_id)
);

CREATE TABLE public.market_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid REFERENCES public.market_listings(id) ON DELETE CASCADE NOT NULL,
  sender_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  recipient_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  body text NOT NULL,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_market_messages_thread ON public.market_messages (listing_id, created_at);
CREATE INDEX idx_market_messages_recipient ON public.market_messages (recipient_id, read_at);

-- Trigger: maintain updated_at, sold_at
CREATE OR REPLACE FUNCTION public.market_listings_touch()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  IF NEW.status = 'sold' AND (OLD.status IS DISTINCT FROM 'sold') THEN
    NEW.sold_at = now();
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER trg_market_listings_touch
BEFORE UPDATE ON public.market_listings
FOR EACH ROW EXECUTE FUNCTION public.market_listings_touch();

-- RLS
ALTER TABLE public.market_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_listing_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_saved ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_messages ENABLE ROW LEVEL SECURITY;

-- listings
CREATE POLICY "Listings: read non-withdrawn or own"
  ON public.market_listings FOR SELECT TO authenticated
  USING (status <> 'withdrawn' OR seller_id = auth.uid());
CREATE POLICY "Listings: insert own"
  ON public.market_listings FOR INSERT TO authenticated
  WITH CHECK (seller_id = auth.uid());
CREATE POLICY "Listings: update own"
  ON public.market_listings FOR UPDATE TO authenticated
  USING (seller_id = auth.uid()) WITH CHECK (seller_id = auth.uid());
CREATE POLICY "Listings: delete own"
  ON public.market_listings FOR DELETE TO authenticated
  USING (seller_id = auth.uid());

-- images
CREATE POLICY "Images: read via listing visibility"
  ON public.market_listing_images FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.market_listings l
                 WHERE l.id = listing_id
                   AND (l.status <> 'withdrawn' OR l.seller_id = auth.uid())));
CREATE POLICY "Images: insert by seller"
  ON public.market_listing_images FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.market_listings l
                      WHERE l.id = listing_id AND l.seller_id = auth.uid()));
CREATE POLICY "Images: delete by seller"
  ON public.market_listing_images FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.market_listings l
                 WHERE l.id = listing_id AND l.seller_id = auth.uid()));

-- saved
CREATE POLICY "Saved: own select" ON public.market_saved FOR SELECT TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY "Saved: own insert" ON public.market_saved FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());
CREATE POLICY "Saved: own delete" ON public.market_saved FOR DELETE TO authenticated
  USING (user_id = auth.uid());

-- messages
CREATE POLICY "Messages: participants select" ON public.market_messages FOR SELECT TO authenticated
  USING (sender_id = auth.uid() OR recipient_id = auth.uid());
CREATE POLICY "Messages: sender insert" ON public.market_messages FOR INSERT TO authenticated
  WITH CHECK (sender_id = auth.uid());
CREATE POLICY "Messages: recipient mark read" ON public.market_messages FOR UPDATE TO authenticated
  USING (recipient_id = auth.uid()) WITH CHECK (recipient_id = auth.uid());

-- Storage bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('market-images', 'market-images', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "market-images: public read"
  ON storage.objects FOR SELECT TO public
  USING (bucket_id = 'market-images');
CREATE POLICY "market-images: authenticated insert own folder"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'market-images' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "market-images: authenticated update own"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'market-images' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "market-images: authenticated delete own"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'market-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.market_messages;
