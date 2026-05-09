import { supabase } from "@/integrations/supabase/client";
import type { Profile } from "@/lib/auth-context";

export type ProfileUpdate = Partial<
  Pick<
    Profile,
    | "full_name"
    | "bio"
    | "skills"
    | "student_id"
    | "year_of_study"
    | "programme"
    | "title"
    | "department"
    | "office_hours"
    | "avatar_url"
    | "university"
    | "locale"
    | "timezone"
    | "date_format"
    | "time_format"
    | "week_start"
    | "auto_translate"
  >
>;

export async function updateProfile(userId: string, patch: ProfileUpdate) {
  const { error } = await supabase.from("profiles").update(patch).eq("id", userId);
  if (error) throw error;
}

export async function uploadAvatar(userId: string, file: File): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
  const path = `${userId}/avatar-${Date.now()}.${ext}`;
  const { error } = await supabase.storage
    .from("avatars")
    .upload(path, file, { cacheControl: "3600", upsert: true });
  if (error) throw error;
  const { data } = supabase.storage.from("avatars").getPublicUrl(path);
  return data.publicUrl;
}

// ───────────────────────── Notification & Privacy prefs ─────────────────────────

export type PrefsRecord = Record<string, unknown>;

export async function fetchNotificationPrefs(userId: string): Promise<PrefsRecord> {
  const { data, error } = await supabase
    .from("user_notification_prefs")
    .select("prefs")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return ((data?.prefs as PrefsRecord) ?? {}) as PrefsRecord;
}

export async function updateNotificationPrefs(userId: string, prefs: PrefsRecord) {
  const { error } = await supabase
    .from("user_notification_prefs")
    .upsert({ user_id: userId, prefs: prefs as never, updated_at: new Date().toISOString() });
  if (error) throw error;
}

export async function fetchPrivacyPrefs(userId: string): Promise<PrefsRecord> {
  const { data, error } = await supabase
    .from("user_privacy_prefs")
    .select("prefs")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return ((data?.prefs as PrefsRecord) ?? {}) as PrefsRecord;
}

export async function updatePrivacyPrefs(userId: string, prefs: PrefsRecord) {
  const { error } = await supabase
    .from("user_privacy_prefs")
    .upsert({ user_id: userId, prefs: prefs as never, updated_at: new Date().toISOString() });
  if (error) throw error;
}
