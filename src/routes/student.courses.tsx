import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/app-shell";
import { courses } from "@/lib/courses-data";

export const Route = createFileRoute("/student/courses")({
  component: Courses,
});

function Courses() {
  return (
    <div>
      <PageHeader
        title="Courses"
        subtitle="Your enrolled courses this semester. Track progress, materials and announcements in one place."
      />
      <div className="grid gap-px bg-border sm:grid-cols-2 sm:rounded-md sm:overflow-hidden sm:border sm:border-border">
        {courses.map((c, i) => {
          const weeksTotal = 20;
          const weeksDone = Math.round((c.progress / 100) * weeksTotal);
          return (
            <Link
              key={c.id}
              to="/courses/$courseCode"
              params={{ courseCode: c.code }}
              style={{ animationDelay: `${i * 60}ms` }}
              className="editorial-rise group relative flex flex-col gap-4 bg-card p-6 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/20 before:absolute before:left-0 before:top-0 before:h-full before:w-0 before:bg-primary before:transition-all before:duration-200 hover:before:w-[3px]"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                  {c.teacher} · {c.ects} ECTS
                </p>
                <span className="rounded-sm border border-border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  {c.code}
                </span>
              </div>

              <h2 className="font-serif text-2xl font-semibold tracking-tight text-foreground">
                {c.name}
              </h2>

              <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                {c.description}
              </p>

              <div className="mt-auto pt-4">
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                    Progress
                  </span>
                  <span className="font-mono text-xs tabular-nums text-foreground">
                    {c.progress}%
                  </span>
                </div>
                <div className="mt-2 h-px w-full bg-border">
                  <div
                    className="h-px bg-primary transition-all duration-500"
                    style={{ width: `${c.progress}%` }}
                  />
                </div>
                <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground tabular-nums">
                  {weeksDone} of {weeksTotal} weeks
                </p>
              </div>

              <span className="pointer-events-none absolute bottom-3 right-4 font-mono text-[10px] uppercase tracking-[0.2em] text-primary opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                → OPEN
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
