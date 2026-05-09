import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/app-shell";
import { Users, FileText, Megaphone } from "lucide-react";
import { courses } from "@/lib/courses-data";

export const Route = createFileRoute("/teacher/courses")({
  component: TeacherCourses,
});

const enrolment: Record<string, number> = {
  "research-methods": 142,
  "data-science": 78,
  "marketing-strategy": 96,
  "ux-design": 64,
};

function TeacherCourses() {
  return (
    <div>
      <PageHeader
        title="My Courses"
        subtitle="Courses you teach this academic year. Upload materials, post announcements, and track participation."
      />
      <div className="grid gap-px bg-border sm:grid-cols-2 sm:overflow-hidden sm:rounded-md sm:border sm:border-border">
        {courses.map((c, i) => (
          <Link
            key={c.id}
            to="/teacher/courses/$courseId"
            params={{ courseId: c.id }}
            style={{ animationDelay: `${i * 60}ms` }}
            className="editorial-rise group relative flex flex-col gap-4 bg-card p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/20 before:absolute before:left-0 before:top-0 before:h-full before:w-0 before:bg-primary before:transition-all before:duration-200 hover:before:w-[3px]"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                Fall 2025
              </p>
              <span className="rounded-sm border border-border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                {c.code}
              </span>
            </div>

            <h2 className="font-serif text-2xl font-semibold tracking-tight text-foreground">
              {c.name}
            </h2>

            <div className="mt-auto flex items-center gap-5 pt-2 font-mono text-xs tabular-nums text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5" strokeWidth={1.5} />
                {enrolment[c.id]}
              </span>
              <span className="flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5" strokeWidth={1.5} />
                {c.files.length} files
              </span>
              <span className="flex items-center gap-1.5">
                <Megaphone className="h-3.5 w-3.5" strokeWidth={1.5} />
                {c.announcements.length}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
