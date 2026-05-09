import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";

export type PublisherType = "newspaper" | "association" | "venue" | "department";

export type Publisher = {
  id: string;
  owner_id: string;
  type: PublisherType;
  name: string;
  handle: string;
  bio: string | null;
  logo_url: string | null;
  verified: boolean;
  created_at: string;
};

export function usePublishers() {
  const { user } = useAuth();
  const [all, setAll] = useState<Publisher[]>([]);
  const [mine, setMine] = useState<Publisher[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from("publishers").select("*").order("name");
    const list = (data ?? []) as Publisher[];
    setAll(list);
    setMine(user ? list.filter((p) => p.owner_id === user.id) : []);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { all, mine, loading, refresh };
}

export function publisherByHandle(list: Publisher[], handle: string) {
  return list.find((p) => p.handle === handle);
}
