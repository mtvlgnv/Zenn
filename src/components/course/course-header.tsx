import { Link } from "@tanstack/react-router";
import type { Course } from "@/lib/courses";
import { ArrowLeft } from "lucide-react";

type Stats = {
  progressLabel: string; // "13 / 20 WEEKS"
  grade: string | null; // "7.8"
  assignmentsLabel: string; // "3 / 5 SUBMITTED"
  nextDeadline: { rel: string; title: string } | null;
};

export function CourseHeader({ course, stats }: { course: Course; stats: Stats }) {
  const progressPct = course.weeks > 0 ? (course.current_week / course.weeks) * 100 : 0;
  const gradePct = stats.grade ? (Number(stats.grade) / 10) * 100 : 0;

  return (
    <header className="border-b border-border pb-6 pt-2">
      <Link
        to="/student/courses"
        className="mb-6 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All courses
      </Link>

      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
        <span className="rounded-sm border border-border px-2 py-0.5 text-foreground">
          {course.code}
        </span>
        <span>·</span>
        <span>{course.ects} ECTS</span>
        {course.semester && (
          <>
            <span>·</span>
            <span>{course.semester}</span>
          </>
        )}
      </div>

      <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
        {course.title}
      </h1>

      <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <p className="text-base text-foreground">{course.instructor}</p>
        {course.office_hours && (
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            // Office hours: {course.office_hours}
          </p>
        )}
      </div>

      <div className="mt-6 grid grid-cols-2 divide-y divide-border border-y border-border sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <Stat
          label="PROGRESS"
          value={stats.progressLabel}
          sub={
            <div className="mt-2 h-px w-full bg-border">
              <div
                className="h-px bg-primary transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          }
        />
        <Stat
          label="GRADE"
          value={stats.grade ? `${stats.grade} / 10` : "—"}
          sub={
            <div className="mt-2 h-px w-full bg-border">
              <div
                className="h-px bg-primary transition-all"
                style={{ width: `${gradePct}%` }}
              />
            </div>
          }
        />
        <Stat label="ASSIGNMENTS" value={stats.assignmentsLabel} />
        <Stat
          label="NEXT DEADLINE"
          value={stats.nextDeadline?.rel ?? "None"}
          sub={
            stats.nextDeadline ? (
              <p className="mt-1 truncate font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                {stats.nextDeadline.title}
              </p>
            ) : null
          }
        />
      </div>
    </header>
  );
}

function Stat({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: React.ReactNode;
}) {
  return (
    <div className="px-4 py-4 first:pl-0 last:pr-0 sm:px-6">
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 font-serif text-2xl font-semibold tabular-nums text-foreground">
        {value}
      </p>
      {sub}
    </div>
  );
}
