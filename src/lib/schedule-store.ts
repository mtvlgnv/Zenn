import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { courses as coursesData } from "@/lib/courses-data";

export type ScheduleType = "lecture" | "tutorial" | "lab";

export type ScheduleEntry = {
  id: string;
  course_code: string;
  course_name: string;
  course_color: string; // slug: blue|teal|purple|amber|rose
  type: ScheduleType;
  day_of_week: number; // 1=Mon … 5=Fri
  start_time: string; // "09:00:00"
  end_time: string;
  room: string;
  building_id: string | null;
  teacher_id: string | null;
  teacher_name: string | null;
  notes: string | null;
};

export const COURSE_COLORS: Record<
  string,
  { label: string; block: string; ring: string; bar: string; chip: string; dot: string }
> = {
  blue: {
    label: "Blue",
    block: "bg-blue-50 hover:bg-blue-100 border-blue-200 text-blue-950",
    ring: "ring-blue-300",
    bar: "bg-blue-500",
    chip: "bg-blue-100 text-blue-800 border-blue-200",
    dot: "bg-blue-500",
  },
  teal: {
    label: "Teal",
    block: "bg-teal-50 hover:bg-teal-100 border-teal-200 text-teal-950",
    ring: "ring-teal-300",
    bar: "bg-teal-500",
    chip: "bg-teal-100 text-teal-800 border-teal-200",
    dot: "bg-teal-500",
  },
  purple: {
    label: "Purple",
    block: "bg-purple-50 hover:bg-purple-100 border-purple-200 text-purple-950",
    ring: "ring-purple-300",
    bar: "bg-purple-500",
    chip: "bg-purple-100 text-purple-800 border-purple-200",
    dot: "bg-purple-500",
  },
  amber: {
    label: "Amber",
    block: "bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-950",
    ring: "ring-amber-300",
    bar: "bg-amber-500",
    chip: "bg-amber-100 text-amber-800 border-amber-200",
    dot: "bg-amber-500",
  },
  rose: {
    label: "Rose",
    block: "bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-950",
    ring: "ring-rose-300",
    bar: "bg-rose-500",
    chip: "bg-rose-100 text-rose-800 border-rose-200",
    dot: "bg-rose-500",
  },
  emerald: {
    label: "Emerald",
    block: "bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-950",
    ring: "ring-emerald-300",
    bar: "bg-emerald-500",
    chip: "bg-emerald-100 text-emerald-800 border-emerald-200",
    dot: "bg-emerald-500",
  },
};

export const colorFor = (slug: string) => COURSE_COLORS[slug] ?? COURSE_COLORS.blue;

// ---------- queries ----------

export function useSchedule() {
  return useQuery({
    queryKey: ["schedule"],
    queryFn: async (): Promise<ScheduleEntry[]> => {
      const { data, error } = await supabase
        .from("course_schedule")
        .select(
          "id, course_code, course_name, course_color, type, day_of_week, start_time, end_time, room, building_id, teacher_id, teacher_name, notes",
        )
        .order("day_of_week", { ascending: true })
        .order("start_time", { ascending: true });
      if (error) throw error;
      return (data ?? []) as ScheduleEntry[];
    },
  });
}

export function useTeacherSchedule(teacherId: string | undefined) {
  return useQuery({
    queryKey: ["schedule", "teacher", teacherId ?? null],
    enabled: !!teacherId,
    queryFn: async (): Promise<ScheduleEntry[]> => {
      const { data, error } = await supabase
        .from("course_schedule")
        .select(
          "id, course_code, course_name, course_color, type, day_of_week, start_time, end_time, room, building_id, teacher_id, teacher_name, notes",
        )
        .eq("teacher_id", teacherId!)
        .order("day_of_week", { ascending: true })
        .order("start_time", { ascending: true });
      if (error) throw error;
      return (data ?? []) as ScheduleEntry[];
    },
  });
}

export function useInvalidateSchedule() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: ["schedule"] });
  };
}

// ---------- mutations ----------

export type ScheduleInput = Omit<ScheduleEntry, "id">;

export async function createScheduleEntry(input: ScheduleInput) {
  const { data, error } = await supabase
    .from("course_schedule")
    .insert(input as never)
    .select()
    .single();
  if (error) throw error;
  return data as ScheduleEntry;
}

export async function updateScheduleEntry(id: string, patch: Partial<ScheduleInput>) {
  const { data, error } = await supabase
    .from("course_schedule")
    .update(patch as never)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as ScheduleEntry;
}

export async function deleteScheduleEntry(id: string) {
  const { error } = await supabase.from("course_schedule").delete().eq("id", id);
  if (error) throw error;
}

// ---------- helpers ----------

export const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
export const DAY_LABELS_LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
export const HOURS = Array.from({ length: 11 }, (_, i) => 8 + i); // 8..18

export function timeToMinutes(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

export function fmtTime(t: string) {
  return t.slice(0, 5); // HH:MM
}

export function todayDayOfWeek(): number {
  // Mon=1..Sun=7. We only show Mon-Fri.
  const js = new Date().getDay(); // 0=Sun..6=Sat
  return js === 0 ? 7 : js;
}

// ---------- mock seed ----------
// Realistic Dutch uni timetable using existing demo courses.

const COLORS_BY_CODE: Record<string, string> = {
  RM2010: "blue",
  DS3050: "teal",
  MK2200: "purple",
  UX1500: "amber",
};

const BUILDING_BY_CODE: Record<string, string> = {
  RM2010: "tue-atlas",
  DS3050: "tue-metaforum",
  MK2200: "tue-aud",
  UX1500: "tue-vertigo",
};

type SeedRow = {
  code: string;
  type: ScheduleType;
  day: number;
  start: string;
  end: string;
  room: string;
};

const SEED_ROWS: SeedRow[] = [
  // Monday
  { code: "RM2010", type: "lecture", day: 1, start: "09:00", end: "10:45", room: "Atlas 0.710" },
  { code: "DS3050", type: "tutorial", day: 1, start: "11:00", end: "12:45", room: "MetaForum 2.107" },
  { code: "UX1500", type: "lab", day: 1, start: "14:00", end: "16:00", room: "Vertigo 6.27" },
  // Tuesday
  { code: "MK2200", type: "lecture", day: 2, start: "10:00", end: "11:45", room: "Auditorium 4" },
  { code: "RM2010", type: "tutorial", day: 2, start: "13:00", end: "14:30", room: "Atlas 1.205" },
  // Wednesday
  { code: "DS3050", type: "lecture", day: 3, start: "09:00", end: "10:45", room: "MetaForum 13" },
  { code: "UX1500", type: "lecture", day: 3, start: "11:00", end: "12:30", room: "Vertigo 1.10" },
  { code: "MK2200", type: "tutorial", day: 3, start: "15:00", end: "16:30", room: "Auditorium 6" },
  // Thursday
  { code: "RM2010", type: "lab", day: 4, start: "10:00", end: "12:00", room: "Atlas 2.215" },
  { code: "DS3050", type: "lab", day: 4, start: "13:30", end: "16:00", room: "MetaForum 4.105" },
  // Friday
  { code: "UX1500", type: "tutorial", day: 5, start: "09:30", end: "11:00", room: "Vertigo 3.18" },
  { code: "MK2200", type: "lecture", day: 5, start: "13:00", end: "14:45", room: "Auditorium 2" },
];

let seedAttempted = false;

export async function maybeSeedSchedule() {
  if (seedAttempted) return;
  seedAttempted = true;
  try {
    const { count, error } = await supabase
      .from("course_schedule")
      .select("id", { count: "exact", head: true });
    if (error) return;
    if ((count ?? 0) > 0) return;

    const codeToCourse = new Map(coursesData.map((c) => [c.code, c]));
    const rows = SEED_ROWS.map((r) => {
      const c = codeToCourse.get(r.code);
      return {
        course_code: r.code,
        course_name: c?.name ?? r.code,
        course_color: COLORS_BY_CODE[r.code] ?? "blue",
        type: r.type,
        day_of_week: r.day,
        start_time: r.start + ":00",
        end_time: r.end + ":00",
        room: r.room,
        building_id: BUILDING_BY_CODE[r.code] ?? null,
        teacher_id: null,
        teacher_name: c?.teacher ?? null,
        notes: null,
      };
    });

    await supabase.from("course_schedule").insert(rows as never);
  } catch {
    // ignore
  }
}
