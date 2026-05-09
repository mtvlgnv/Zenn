import { Link } from "@tanstack/react-router";
import { MapPin, User2, FileText, BookOpen } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScheduleEntry, colorFor, fmtTime, DAY_LABELS_LONG } from "@/lib/schedule-store";
import { ASSIGNMENTS } from "@/lib/assignments-store";
import { courses as coursesData } from "@/lib/courses-data";
import { format } from "date-fns";

export function EventSheet({
  entry,
  onClose,
}: {
  entry: ScheduleEntry | null;
  onClose: () => void;
}) {
  const open = !!entry;

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader className="space-y-2">
          <SheetTitle className="sr-only">{entry?.course_name ?? "Session"}</SheetTitle>
          {entry && <Body entry={entry} />}
        </SheetHeader>
      </SheetContent>
    </Sheet>
  );
}

function Body({ entry }: { entry: ScheduleEntry }) {
  const c = colorFor(entry.course_color);
  const course = coursesData.find((co) => co.code === entry.course_code);

  // Materials uploaded "for this session" — pick first slides for that course.
  const slides = course?.files.find((f) => f.type === "slides");

  // Assignments due this week for that course
  const now = new Date();
  const weekEnd = new Date();
  weekEnd.setDate(weekEnd.getDate() + 7);
  const dueThisWeek = ASSIGNMENTS.filter(
    (a) => a.courseId === course?.id && new Date(a.dueAt) >= now && new Date(a.dueAt) <= weekEnd,
  );

  return (
    <div className="space-y-6 pt-2 text-left">
      {/* Header */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${c.dot}`} />
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            {entry.course_code} · {entry.type}
          </p>
        </div>
        <h2 className="font-serif text-2xl font-semibold tracking-tight text-foreground">
          {entry.course_name}
        </h2>
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          {DAY_LABELS_LONG[entry.day_of_week - 1]} · {fmtTime(entry.start_time)}–
          {fmtTime(entry.end_time)}
        </p>
        <Badge variant="outline" className={`border ${c.chip} font-mono text-[10px] uppercase tracking-[0.18em]`}>
          {entry.type}
        </Badge>
      </div>

      <Separator />

      {/* Teacher */}
      <Section icon={<User2 className="h-4 w-4" strokeWidth={1.5} />} label="Teacher">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-foreground">
            {entry.teacher_name ?? course?.teacher ?? "TBA"}
          </p>
          <Button asChild size="sm" variant="ghost" className="font-mono text-[10px] uppercase tracking-[0.18em]">
            <Link to="/teacher/profile">View profile</Link>
          </Button>
        </div>
      </Section>

      {/* Room */}
      <Section icon={<MapPin className="h-4 w-4" strokeWidth={1.5} />} label="Room">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-foreground">{entry.room}</p>
          {entry.building_id && (
            <Button
              asChild
              size="sm"
              variant="outline"
              className="font-mono text-[10px] uppercase tracking-[0.18em]"
            >
              <Link
                to="/student/map"
                search={{ building: entry.building_id } as never}
              >
                Open map
              </Link>
            </Button>
          )}
        </div>
      </Section>

      {/* Assignments */}
      <Section icon={<FileText className="h-4 w-4" strokeWidth={1.5} />} label="Due this week">
        {dueThisWeek.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">Nothing due this week.</p>
        ) : (
          <ul className="space-y-2">
            {dueThisWeek.map((a) => (
              <li
                key={a.id}
                className="flex items-center justify-between rounded-sm border border-border bg-card px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{a.title}</p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Due {format(new Date(a.dueAt), "EEE d MMM")}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>

      {/* Slides */}
      <Section icon={<BookOpen className="h-4 w-4" strokeWidth={1.5} />} label="Lecture slides">
        {slides ? (
          <div className="rounded-sm border border-border bg-card px-3 py-2">
            <p className="text-sm font-medium text-foreground">{slides.name}</p>
            <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              {slides.size} · uploaded {slides.uploaded}
            </p>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground italic">
            No slides uploaded for this session yet.
          </p>
        )}
      </Section>

      {entry.notes && (
        <div className="rounded-sm border border-border bg-muted/40 p-3 text-sm text-muted-foreground">
          {entry.notes}
        </div>
      )}
    </div>
  );
}

function Section({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-muted-foreground">
        {icon}
        <span className="font-mono text-[10px] uppercase tracking-[0.22em]">{label}</span>
      </div>
      {children}
    </div>
  );
}
