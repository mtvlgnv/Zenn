import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { z } from "zod";
import { fallback, zodValidator } from "@tanstack/zod-adapter";
import ReactMarkdown from "react-markdown";
import {
  FileText,
  BookOpen,
  Video,
  Code as CodeIcon,
  Database,
  Download,
  ChevronDown,
  Search,
  ExternalLink,
  Pin,
  Users as UsersIcon,
  MessageSquare,
} from "lucide-react";
import {
  useCourse,
  useCourseMaterials,
  useCourseAnnouncements,
  useCourseGrade,
  weightedAverage,
  type CourseMaterial,
  type GradeBreakdownItem,
} from "@/lib/courses";
import {
  getAssignmentsForCourseCode,
  urgencyFor,
  formatDue,
} from "@/lib/assignments-store";
import { CourseHeader } from "@/components/course/course-header";
import { WeeklyTodoBanner } from "@/components/course/weekly-todo-banner";
import { MaterialPreviewSheet } from "@/components/course/material-preview-sheet";
import { AssignmentList } from "@/components/assignments/assignment-list";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const TABS = ["overview", "materials", "assignments", "grades", "announcements", "team"] as const;
type Tab = (typeof TABS)[number];

const searchSchema = z.object({
  tab: fallback(z.enum(TABS), "overview").default("overview"),
});

export const Route = createFileRoute("/courses/$courseCode")({
  validateSearch: zodValidator(searchSchema),
  component: CourseDetailPage,
});

function CourseDetailPage() {
  const { courseCode } = Route.useParams();
  const { tab } = Route.useSearch();
  const navigate = Route.useNavigate();
  const courseQ = useCourse(courseCode);

  if (courseQ.isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-12 font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">
        Loading…
      </div>
    );
  }
  if (!courseQ.data) return <CourseNotFound code={courseCode} />;

  const course = courseQ.data;

  return (
    <div className="mx-auto max-w-6xl px-6 pb-16">
      <CourseHeaderWrapper course={course} />

      <WeeklyTodoBanner course={course} />

      <nav className="sticky top-0 z-10 -mx-6 mt-8 border-b border-border bg-background/85 px-6 backdrop-blur-sm">
        <div className="relative flex flex-wrap gap-x-6 gap-y-2 py-3">
          {TABS.map((t) => {
            const active = t === tab;
            return (
              <button
                key={t}
                onClick={() => navigate({ search: { tab: t }, replace: true })}
                className={cn(
                  "relative font-mono text-xs uppercase tracking-[0.2em] transition-colors",
                  active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t}
                {active && (
                  <motion.span
                    layoutId="course-tab-underline"
                    className="absolute -bottom-3 left-0 right-0 h-[2px] bg-primary"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      <AnimatePresence mode="wait">
        <motion.section
          key={tab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="mt-8"
        >
          {tab === "overview" && <OverviewTab course={course} />}
          {tab === "materials" && <MaterialsTab code={course.code} currentWeek={course.current_week} />}
          {tab === "assignments" && <AssignmentsTab code={course.code} />}
          {tab === "grades" && <GradesTab code={course.code} title={course.title} />}
          {tab === "announcements" && <AnnouncementsTab code={course.code} />}
          {tab === "team" && <TeamTab code={course.code} />}
        </motion.section>
      </AnimatePresence>
    </div>
  );
}

function CourseHeaderWrapper({ course }: { course: ReturnType<typeof useCourse>["data"] }) {
  const c = course!;
  const assignments = getAssignmentsForCourseCode(c.code);
  const gradeQ = useCourseGrade(c.code);
  const next = assignments
    .map((a) => ({ a, t: new Date(a.dueAt).getTime() }))
    .filter((x) => x.t > Date.now())
    .sort((a, b) => a.t - b.t)[0];
  const days = next ? Math.max(0, Math.ceil((next.t - Date.now()) / 86_400_000)) : null;

  return (
    <CourseHeader
      course={c}
      stats={{
        progressLabel: `${c.current_week} / ${c.weeks} WEEKS`,
        grade: gradeQ.data?.current_grade != null ? gradeQ.data.current_grade.toFixed(1) : null,
        assignmentsLabel: `${assignments.length ? Math.max(0, assignments.length - 2) : 0} / ${assignments.length} SUBMITTED`,
        nextDeadline: next
          ? { rel: days === 0 ? "TODAY" : days === 1 ? "TOMORROW" : `IN ${days} DAYS`, title: next.a.title }
          : null,
      }}
    />
  );
}

function CourseNotFound({ code }: { code: string }) {
  return (
    <div className="mx-auto max-w-2xl px-6 py-24 text-center">
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
        // ERROR 404 — COURSE NOT FOUND
      </p>
      <h1 className="mt-4 font-serif text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
        This course isn't on the syllabus.
      </h1>
      <p className="mt-3 font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
        {code}
      </p>
      <Link
        to="/student/courses"
        className="mt-8 inline-flex font-mono text-[11px] uppercase tracking-[0.22em] text-primary hover:underline"
      >
        ← Back to all courses
      </Link>
    </div>
  );
}

function OverviewTab({ course }: { course: NonNullable<ReturnType<typeof useCourse>["data"]> }) {
  const matsQ = useCourseMaterials(course.code);
  const byWeek = useMemo(() => {
    const map = new Map<number, CourseMaterial[]>();
    (matsQ.data ?? []).forEach((m) => {
      if (!map.has(m.week)) map.set(m.week, []);
      map.get(m.week)!.push(m);
    });
    return map;
  }, [matsQ.data]);

  return (
    <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
      <div className="space-y-10">
        <section>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            About this course
          </p>
          <p className="mt-3 font-serif text-lg leading-relaxed text-foreground">
            {course.description}
          </p>
        </section>

        {course.learning_objectives && course.learning_objectives.length > 0 && (
          <section>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              Learning objectives
            </p>
            <ul className="mt-3 space-y-2">
              {course.learning_objectives.map((o, i) => (
                <li key={i} className="flex gap-3 font-serif italic text-foreground">
                  <span className="font-sans not-italic text-muted-foreground tabular-nums">
                    0{i + 1}
                  </span>
                  <span>{o}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            Weekly overview
          </p>
          <ol className="mt-4 divide-y divide-border border-y border-border">
            {Array.from({ length: course.weeks }, (_, i) => i + 1).map((w) => {
              const items = byWeek.get(w) ?? [];
              const isCurrent = w === course.current_week;
              const isPast = w < course.current_week;
              return (
                <li
                  key={w}
                  className={cn(
                    "flex items-center gap-4 px-3 py-2.5 text-sm",
                    isCurrent && "bg-primary/5",
                  )}
                >
                  <span
                    className={cn(
                      "w-10 font-mono text-[11px] tabular-nums",
                      isCurrent
                        ? "text-primary"
                        : isPast
                          ? "text-muted-foreground"
                          : "text-muted-foreground/60",
                    )}
                  >
                    W{String(w).padStart(2, "0")}
                  </span>
                  <span className="flex-1 truncate text-foreground">
                    {items[0]?.title ?? <span className="text-muted-foreground italic">Reading week</span>}
                  </span>
                  {items.length > 0 && (
                    <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      {items.length} item{items.length === 1 ? "" : "s"}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      </div>

      <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
        <Card title="Instructor">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10"><AvatarFallback>{initials(course.instructor)}</AvatarFallback></Avatar>
            <div>
              <p className="font-serif text-xl text-foreground">{course.instructor}</p>
              <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                {course.instructor_role}
              </p>
            </div>
          </div>
          <a href="#" className="mt-3 inline-block font-mono text-[10px] uppercase tracking-[0.22em] text-primary hover:underline">
            Message →
          </a>
        </Card>

        <Card title="Resources">
          <ul className="space-y-2 text-sm">
            <ResourceRow href={course.syllabus_url} label="Syllabus" tag="PDF" />
            <ResourceRow href={course.canvas_url} label="Canvas" tag="EXTERNAL" />
            <ResourceRow href={course.slack_url} label="Course Slack" tag="SLACK" />
          </ul>
        </Card>

        <Card title="Classmates">
          <div className="flex items-center">
            {Array.from({ length: 8 }).map((_, i) => (
              <Avatar key={i} className={cn("h-7 w-7 border-2 border-background", i > 0 && "-ml-2")}>
                <AvatarFallback className="text-[10px]">{String.fromCharCode(65 + i)}{String.fromCharCode(75 + i)}</AvatarFallback>
              </Avatar>
            ))}
            <Link
              to="/courses/$courseCode"
              params={{ courseCode: course.code }}
              search={{ tab: "team" }}
              className="ml-3 font-mono text-[10px] uppercase tracking-[0.22em] text-primary hover:underline"
            >
              +34 OTHERS
            </Link>
          </div>
        </Card>
      </aside>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border border-border p-4">
      <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
        {title}
      </p>
      {children}
    </div>
  );
}

function ResourceRow({ href, label, tag }: { href: string | null; label: string; tag: string }) {
  if (!href) return null;
  return (
    <li>
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="flex items-center justify-between gap-2 rounded-sm py-1 hover:text-foreground"
      >
        <span className="flex items-center gap-2 text-foreground">
          <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
          {label}
        </span>
        <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
          {tag}
        </span>
      </a>
    </li>
  );
}

function initials(name: string) {
  return name.split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("");
}

const TYPE_ICON: Record<CourseMaterial["type"], typeof FileText> = {
  slides: FileText,
  reading: BookOpen,
  video: Video,
  code: CodeIcon,
  dataset: Database,
};
const TYPES: Array<CourseMaterial["type"] | "all"> = ["all", "slides", "reading", "video", "code", "dataset"];

function MaterialsTab({ code, currentWeek }: { code: string; currentWeek: number }) {
  const matsQ = useCourseMaterials(code);
  const [filter, setFilter] = useState<(typeof TYPES)[number]>("all");
  const [q, setQ] = useState("");
  const [openWeeks, setOpenWeeks] = useState<Set<number>>(new Set([currentWeek]));
  const [previewMat, setPreviewMat] = useState<CourseMaterial | null>(null);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: 0 };
    (matsQ.data ?? []).forEach((m) => {
      c.all = (c.all ?? 0) + 1;
      c[m.type] = (c[m.type] ?? 0) + 1;
    });
    return c;
  }, [matsQ.data]);

  const filtered = useMemo(() => {
    return (matsQ.data ?? []).filter((m) => {
      if (filter !== "all" && m.type !== filter) return false;
      if (q && !m.title.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
  }, [matsQ.data, filter, q]);

  const grouped = useMemo(() => {
    const g = new Map<number, CourseMaterial[]>();
    filtered.forEach((m) => {
      if (!g.has(m.week)) g.set(m.week, []);
      g.get(m.week)!.push(m);
    });
    return [...g.entries()].sort((a, b) => b[0] - a[0]);
  }, [filtered]);

  const toggle = (w: number) =>
    setOpenWeeks((prev) => {
      const next = new Set(prev);
      if (next.has(w)) next.delete(w);
      else next.add(w);
      return next;
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1">
          {TYPES.map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={cn(
                "rounded-sm border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors",
                filter === t
                  ? "border-foreground bg-foreground text-background"
                  : "border-border text-muted-foreground hover:text-foreground",
              )}
            >
              {t} ({counts[t] ?? 0})
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="FIND A LECTURE, PAPER, DATASET…"
            className="h-9 pl-8 font-mono text-[11px] uppercase placeholder:tracking-wider"
          />
        </div>
      </div>

      {grouped.length === 0 ? (
        <p className="py-12 text-center text-sm text-muted-foreground">No matching materials.</p>
      ) : (
        <div className="border border-border">
          {grouped.map(([week, items]) => {
            const open = openWeeks.has(week);
            return (
              <div key={week} className="border-b border-border last:border-b-0">
                <button
                  onClick={() => toggle(week)}
                  className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-muted/40"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-foreground">
                      WEEK {String(week).padStart(2, "0")}
                    </span>
                    <span className="font-serif text-base text-foreground">
                      {items[0]?.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      {items.length} ITEM{items.length === 1 ? "" : "S"}
                    </span>
                    <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} />
                  </div>
                </button>
                {open && (
                  <ul className="divide-y divide-border border-t border-border bg-muted/10">
                    {items.map((m) => {
                      const Icon = TYPE_ICON[m.type];
                      const previewable = m.type === "slides" || m.type === "reading";
                      return (
                        <li key={m.id} className="flex items-center gap-2 px-4 py-3 hover:bg-muted/40">
                          <button
                            type="button"
                            onClick={() => previewable && setPreviewMat(m)}
                            className={cn(
                              "flex min-w-0 flex-1 items-center gap-4 text-left",
                              previewable && "cursor-pointer",
                            )}
                            aria-label={previewable ? `Preview ${m.title}` : m.title}
                          >
                            <div className="grid h-8 w-8 place-items-center bg-accent text-accent-foreground">
                              <Icon className="h-3.5 w-3.5" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-foreground">{m.title}</p>
                              <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                                {m.type}
                                {m.pages ? ` · ${m.pages} PAGES` : ""}
                                {m.duration_minutes ? ` · ${m.duration_minutes} MIN` : ""}
                                {" · "}UPLOADED {new Date(m.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" }).toUpperCase()}
                              </p>
                            </div>
                          </button>
                          {previewable && (
                            <button
                              type="button"
                              onClick={() => setPreviewMat(m)}
                              className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary hover:underline"
                            >
                              AI SUMMARY
                            </button>
                          )}
                          <Button size="sm" variant="ghost" asChild>
                            <a href={m.url ?? "#"} target="_blank" rel="noreferrer" aria-label="Download">
                              <Download className="h-4 w-4" />
                            </a>
                          </Button>
                          <a
                            href={m.url ?? "#"}
                            target="_blank"
                            rel="noreferrer"
                            className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary hover:underline"
                          >
                            OPEN
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}
      <MaterialPreviewSheet
        material={previewMat}
        open={!!previewMat}
        onOpenChange={(v) => !v && setPreviewMat(null)}
      />
    </div>
  );
}

function AssignmentsTab({ code }: { code: string }) {
  const assignments = getAssignmentsForCourseCode(code);
  const upcoming = assignments.filter((a) => urgencyFor(a.dueAt) !== "overdue").length;
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 divide-x divide-border border border-border">
        <SummaryTile label="SUBMITTED" value={String(Math.max(0, assignments.length - 2))} />
        <SummaryTile label="IN PROGRESS" value="1" />
        <SummaryTile label="UPCOMING" value={String(upcoming)} />
      </div>
      <AssignmentList assignments={assignments} />
    </div>
  );
}

function SummaryTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-4 py-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">{label}</p>
      <p className="mt-1 font-serif text-2xl tabular-nums text-foreground">{value}</p>
    </div>
  );
}

function GradesTab({ code, title }: { code: string; title: string }) {
  const gradeQ = useCourseGrade(code);
  const [whatIf, setWhatIf] = useState<Record<number, number | null>>({});

  if (gradeQ.isLoading || !gradeQ.data) {
    return <p className="font-mono text-xs uppercase text-muted-foreground">Loading grades…</p>;
  }
  const breakdown = gradeQ.data.breakdown;
  const projected = useMemo(() => {
    const items: GradeBreakdownItem[] = breakdown.map((b, i) => {
      if (b.status === "graded") return b;
      const v = whatIf[i];
      return v != null ? { ...b, score: v, status: "graded" as const } : b;
    });
    return weightedAverage(items);
  }, [breakdown, whatIf]);

  const current = gradeQ.data.current_grade ?? 0;

  return (
    <div className="space-y-10">
      <section>
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          CURRENT GRADE — {title.toUpperCase()}
        </p>
        <p className="mt-2 font-serif text-6xl font-semibold tabular-nums text-foreground">
          {current.toFixed(1)} <span className="text-3xl text-muted-foreground">/ 10</span>
        </p>
        <div className="relative mt-6 h-2 w-full max-w-2xl bg-border">
          <span className="absolute top-0 h-2 bg-primary" style={{ width: `${(current / 10) * 100}%` }} />
          <span className="absolute top-0 h-2 w-px bg-amber-600" style={{ left: "55%" }} title="Pass" />
          <span className="absolute top-0 h-2 w-px bg-emerald-600" style={{ left: "60%" }} title="Good" />
        </div>
        <p className="mt-2 max-w-2xl flex justify-between font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          <span>0</span><span>5.5 PASS</span><span>10</span>
        </p>
      </section>

      <section>
        <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          BREAKDOWN
        </p>
        <ul className="divide-y divide-border border-y border-border">
          {breakdown.map((b, i) => {
            const wScore = b.score != null ? Math.round(((b.weight * b.score) / 10) * 10) / 10 : null;
            return (
              <li key={i} className="grid grid-cols-12 gap-3 px-2 py-3 text-sm">
                <span className="col-span-6 font-serif text-foreground">{b.name}</span>
                <span className="col-span-2 font-mono tabular-nums text-muted-foreground">{b.weight}%</span>
                <span className="col-span-1 font-mono tabular-nums text-foreground">{b.score?.toFixed(1) ?? "—"}</span>
                <span className="col-span-2 font-mono tabular-nums text-muted-foreground">{wScore != null ? `${wScore.toFixed(1)}%` : "—"}</span>
                <span className="col-span-1 text-right">
                  <span className={cn(
                    "rounded-sm border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider",
                    b.status === "graded" && "border-emerald-300 text-emerald-700 dark:border-emerald-900 dark:text-emerald-300",
                    b.status === "pending" && "border-sky-300 text-sky-700 dark:border-sky-900 dark:text-sky-300",
                    b.status === "not_taken" && "border-border text-muted-foreground",
                  )}>
                    {b.status === "not_taken" ? "NOT TAKEN" : b.status.toUpperCase()}
                  </span>
                </span>
              </li>
            );
          })}
          <li className="grid grid-cols-12 gap-3 px-2 py-3 text-sm font-semibold">
            <span className="col-span-6 font-mono uppercase tracking-wider text-foreground">WEIGHTED TOTAL</span>
            <span className="col-span-2" />
            <span className="col-span-1" />
            <span className="col-span-3 text-right font-serif text-xl tabular-nums">{current.toFixed(1)}</span>
          </li>
        </ul>
      </section>

      <section>
        <div className="flex items-center justify-between">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            WHAT-IF CALCULATOR
          </p>
          <button
            onClick={() => setWhatIf({})}
            className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground"
          >
            Clear projections
          </button>
        </div>
        <p className="mt-3 font-serif text-3xl tabular-nums text-foreground">
          {projected != null ? projected.toFixed(1) : current.toFixed(1)}{" "}
          <span className="text-base text-muted-foreground">PROJECTED FINAL GRADE</span>
        </p>
        <ul className="mt-4 space-y-2">
          {breakdown.map((b, i) =>
            b.status === "graded" ? null : (
              <li key={i} className="flex items-center gap-3">
                <span className="flex-1 font-serif text-foreground">{b.name}</span>
                <Input
                  type="number"
                  min={0}
                  max={10}
                  step={0.1}
                  className="h-8 w-24 tabular-nums"
                  placeholder="—"
                  value={whatIf[i] ?? ""}
                  onChange={(e) => {
                    const v = e.target.value;
                    setWhatIf((p) => ({ ...p, [i]: v === "" ? null : Math.max(0, Math.min(10, Number(v))) }));
                  }}
                />
              </li>
            ),
          )}
        </ul>
      </section>

      <section>
        <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          // DISTRIBUTION — 142 STUDENTS
        </p>
        <Histogram code={code} youAt={current} />
      </section>
    </div>
  );
}

function Histogram({ code, youAt }: { code: string; youAt: number }) {
  const seed = [...code].reduce((s, ch) => s + ch.charCodeAt(0), 0);
  const buckets = Array.from({ length: 10 }, (_, i) => {
    const center = i + 0.5;
    const peak = 7 + (seed % 3) * 0.3;
    const v = Math.exp(-Math.pow(center - peak, 2) / 1.6) * 30 + ((seed * (i + 3)) % 6);
    return Math.max(2, Math.round(v));
  });
  const max = Math.max(...buckets);
  const youBucket = Math.min(9, Math.max(0, Math.floor(youAt)));

  return (
    <svg viewBox="0 0 400 120" className="w-full max-w-2xl">
      {buckets.map((v, i) => {
        const h = (v / max) * 90;
        const x = i * 38 + 6;
        return (
          <g key={i}>
            <rect x={x} y={100 - h} width={28} height={h} className={cn("fill-muted", i === youBucket && "fill-primary")} />
            <text x={x + 14} y={115} textAnchor="middle" className="fill-muted-foreground font-mono text-[8px]">{i}-{i + 1}</text>
          </g>
        );
      })}
      <text
        x={youBucket * 38 + 20}
        y={100 - (buckets[youBucket] / max) * 90 - 4}
        textAnchor="middle"
        className="fill-primary font-mono text-[9px] uppercase"
      >
        YOU
      </text>
    </svg>
  );
}

function AnnouncementsTab({ code }: { code: string }) {
  const annQ = useCourseAnnouncements(code);
  const { user, profile } = useAuth();
  const isTeacher = profile?.role === "teacher";
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [pinned, setPinned] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!user || !title.trim() || !body.trim()) return;
    setSubmitting(true);
    await supabase.from("course_announcements").insert({
      course_code: code,
      author_id: user.id,
      author_name: profile?.full_name ?? user.email ?? "Instructor",
      title: title.trim(),
      body: body.trim(),
      pinned,
    });
    setSubmitting(false);
    setTitle(""); setBody(""); setPinned(false); setShowForm(false);
    annQ.refetch();
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {isTeacher && (
        <div className="flex justify-end">
          <Button variant="outline" size="sm" onClick={() => setShowForm((s) => !s)}>
            {showForm ? "Cancel" : "POST ANNOUNCEMENT"}
          </Button>
        </div>
      )}
      {showForm && (
        <div className="space-y-3 border border-border p-4">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" />
          <Textarea value={body} onChange={(e) => setBody(e.target.value)} rows={5} placeholder="Markdown supported…" />
          <label className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            <input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} />
            Pin to top
          </label>
          <div className="flex justify-end">
            <Button onClick={submit} disabled={submitting || !title.trim() || !body.trim()}>
              {submitting ? "Posting…" : "Post"}
            </Button>
          </div>
        </div>
      )}
      {(annQ.data ?? []).map((a) => (
        <article
          key={a.id}
          className={cn("border-b border-border pb-6", a.pinned && "border-l-2 border-l-primary pl-4")}
        >
          <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            {a.pinned && (
              <span className="inline-flex items-center gap-1 text-primary">
                <Pin className="h-3 w-3" /> PINNED
              </span>
            )}
            <span>{new Date(a.created_at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).toUpperCase()}</span>
            <span>·</span>
            <span>{a.author_name}</span>
          </div>
          <h2 className="mt-2 font-serif text-2xl font-semibold tracking-tight text-foreground">
            {a.title}
          </h2>
          <div className="prose prose-sm mt-3 max-w-none text-foreground dark:prose-invert">
            <ReactMarkdown>{a.body}</ReactMarkdown>
          </div>
        </article>
      ))}
    </div>
  );
}

function TeamTab({ code }: { code: string }) {
  const teams = [
    { name: "Atlas Mornings", size: 2, target: 4, vibe: ["morning person", "weekly meetings", "Atlas study room"] },
    { name: "The Replicators", size: 3, target: 4, vibe: ["replication-focused", "evenings", "MetaForum"] },
    { name: "Bike-Lane Analysts", size: 2, target: 3, vibe: ["pragmatic", "async-friendly", "Slack-first"] },
  ];
  return (
    <div className="space-y-10">
      <section>
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">YOUR TEAM</p>
        <div className="mt-3 border border-dashed border-border p-6">
          <p className="font-serif text-xl text-foreground">You're not in a team yet.</p>
          <Button asChild variant="outline" className="mt-3">
            <Link to="/student/team">FIND A TEAM →</Link>
          </Button>
        </div>
      </section>
      <section>
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          OPEN GROUPS LOOKING FOR MEMBERS
        </p>
        <div className="mt-3 grid gap-px bg-border sm:grid-cols-3">
          {teams.map((t) => (
            <div key={t.name} className="bg-card p-4">
              <p className="font-serif text-lg text-foreground">{t.name}</p>
              <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground tabular-nums">
                {t.size} / {t.target} MEMBERS
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{t.vibe.join(" · ")}</p>
              <Button size="sm" variant="outline" className="mt-3">JOIN</Button>
            </div>
          ))}
        </div>
      </section>
      <section>
        <div className="flex items-center justify-between">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">CLASSMATES</p>
          <a href="#" className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.2em] text-primary hover:underline">
            <MessageSquare className="h-3 w-3" /> Course Slack
          </a>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-6 lg:grid-cols-8">
          {Array.from({ length: 24 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-1 text-center">
              <Avatar className="h-10 w-10"><AvatarFallback>{String.fromCharCode(65 + (i % 26))}{String.fromCharCode(75 + (i % 13))}</AvatarFallback></Avatar>
              <p className="truncate text-xs text-muted-foreground">Student {i + 1}</p>
            </div>
          ))}
        </div>
        <UsersIcon className="hidden" />
      </section>
    </div>
  );
}
