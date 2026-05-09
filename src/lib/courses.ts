import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";

export type Course = {
  code: string;
  title: string;
  instructor: string;
  instructor_role: string | null;
  office_hours: string | null;
  ects: number;
  semester: string | null;
  description: string | null;
  learning_objectives: string[] | null;
  weeks: number;
  current_week: number;
  syllabus_url: string | null;
  canvas_url: string | null;
  slack_url: string | null;
};

export type CourseMaterial = {
  id: string;
  course_code: string;
  week: number;
  type: "slides" | "reading" | "video" | "code" | "dataset";
  title: string;
  url: string | null;
  pages: number | null;
  duration_minutes: number | null;
  created_at: string;
};

export type CourseAnnouncement = {
  id: string;
  course_code: string;
  author_id: string | null;
  author_name: string;
  title: string;
  body: string;
  pinned: boolean;
  created_at: string;
};

export type GradeBreakdownItem = {
  name: string;
  weight: number; // 0-100
  score: number | null; // 0-10
  status: "graded" | "pending" | "not_taken";
};

export type CourseGrade = {
  course_code: string;
  user_id: string;
  current_grade: number | null;
  breakdown: GradeBreakdownItem[];
};

// ---------- queries ----------

export function useCourse(code: string) {
  return useQuery({
    queryKey: ["course", code],
    queryFn: async (): Promise<Course | null> => {
      const { data, error } = await supabase
        .from("courses")
        .select("*")
        .eq("code", code)
        .maybeSingle();
      if (error) throw error;
      return data as Course | null;
    },
  });
}

export function useCourseMaterials(code: string) {
  return useQuery({
    queryKey: ["course-materials", code],
    queryFn: async (): Promise<CourseMaterial[]> => {
      const { data, error } = await supabase
        .from("course_materials")
        .select("*")
        .eq("course_code", code)
        .order("week", { ascending: true })
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as CourseMaterial[];
    },
  });
}

export function useCourseAnnouncements(code: string) {
  return useQuery({
    queryKey: ["course-announcements", code],
    queryFn: async (): Promise<CourseAnnouncement[]> => {
      const { data, error } = await supabase
        .from("course_announcements")
        .select("*")
        .eq("course_code", code)
        .order("pinned", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as CourseAnnouncement[];
    },
  });
}

// ---------- grades (per-user, seeded on first visit) ----------

function defaultBreakdown(code: string): GradeBreakdownItem[] {
  switch (code) {
    case "RM2010":
      return [
        { name: "Essay 1 — Research Question", weight: 20, score: 8.0, status: "graded" },
        { name: "Lab Report — Survey Pilot", weight: 20, score: 7.5, status: "graded" },
        { name: "Group Methodology", weight: 20, score: 8.2, status: "graded" },
        { name: "Final Research Proposal", weight: 30, score: null, status: "pending" },
        { name: "Participation", weight: 10, score: 7.5, status: "graded" },
      ];
    case "DS3050":
      return [
        { name: "EDA Notebook", weight: 15, score: 8.5, status: "graded" },
        { name: "Modelling Lab", weight: 20, score: 7.8, status: "graded" },
        { name: "Midterm", weight: 20, score: 7.2, status: "graded" },
        { name: "Final Project", weight: 35, score: null, status: "pending" },
        { name: "Notebooks (cumulative)", weight: 10, score: 8.0, status: "graded" },
      ];
    case "MK2200":
      return [
        { name: "Case — Tony's Chocolonely", weight: 15, score: 7.4, status: "graded" },
        { name: "Brand Positioning Essay", weight: 25, score: 8.1, status: "graded" },
        { name: "Pricing Assignment", weight: 20, score: 7.0, status: "graded" },
        { name: "Final Exam", weight: 30, score: null, status: "pending" },
        { name: "Class Participation", weight: 10, score: 7.5, status: "graded" },
      ];
    case "UX1500":
      return [
        { name: "Heuristic Evaluation", weight: 15, score: 8.2, status: "graded" },
        { name: "Persona & Research", weight: 20, score: 7.8, status: "graded" },
        { name: "Wireframe Iteration", weight: 20, score: 8.5, status: "graded" },
        { name: "Usability Test Report", weight: 15, score: null, status: "pending" },
        { name: "Final Prototype", weight: 30, score: null, status: "pending" },
      ];
    default:
      return [];
  }
}

function weightedAverage(items: GradeBreakdownItem[]): number | null {
  const graded = items.filter((i) => i.status === "graded" && i.score !== null);
  if (graded.length === 0) return null;
  const totalWeight = graded.reduce((s, i) => s + i.weight, 0);
  if (totalWeight === 0) return null;
  const weightedSum = graded.reduce((s, i) => s + i.weight * (i.score as number), 0);
  return Math.round((weightedSum / totalWeight) * 10) / 10;
}

export function useCourseGrade(code: string) {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useQuery({
    queryKey: ["course-grade", code, user?.id ?? null],
    enabled: !!user,
    queryFn: async (): Promise<CourseGrade | null> => {
      if (!user) return null;
      const { data, error } = await supabase
        .from("course_grades")
        .select("*")
        .eq("course_code", code)
        .eq("user_id", user.id)
        .maybeSingle();
      if (error) throw error;
      if (data) {
        return {
          ...data,
          breakdown: (data.breakdown as unknown as GradeBreakdownItem[]) ?? [],
        } as CourseGrade;
      }
      // Seed a default row for this user.
      const breakdown = defaultBreakdown(code);
      const current = weightedAverage(breakdown);
      const insert = {
        course_code: code,
        user_id: user.id,
        current_grade: current,
        breakdown: breakdown as unknown as never,
      };
      const { data: inserted, error: insErr } = await supabase
        .from("course_grades")
        .insert(insert)
        .select()
        .maybeSingle();
      if (insErr) {
        // Probably another tab beat us to it — re-read.
        const { data: again } = await supabase
          .from("course_grades")
          .select("*")
          .eq("course_code", code)
          .eq("user_id", user.id)
          .maybeSingle();
        return again
          ? ({
              ...again,
              breakdown: (again.breakdown as unknown as GradeBreakdownItem[]) ?? [],
            } as CourseGrade)
          : null;
      }
      qc.invalidateQueries({ queryKey: ["course-grade", code] });
      return inserted
        ? ({
            ...inserted,
            breakdown: (inserted.breakdown as unknown as GradeBreakdownItem[]) ?? [],
          } as CourseGrade)
        : null;
    },
  });
}

export { weightedAverage };
