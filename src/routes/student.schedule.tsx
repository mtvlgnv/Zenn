import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { format, startOfWeek, endOfWeek } from "date-fns";
import { PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Skeleton } from "@/components/ui/skeleton";
import { WeekGrid } from "@/components/schedule/week-grid";
import { DayView } from "@/components/schedule/day-view";
import { EventSheet } from "@/components/schedule/event-sheet";
import {
  ScheduleEntry,
  useSchedule,
  maybeSeedSchedule,
  todayDayOfWeek,
  colorFor,
} from "@/lib/schedule-store";
import { useQueryClient } from "@tanstack/react-query";

export const Route = createFileRoute("/student/schedule")({
  component: SchedulePage,
});

function SchedulePage() {
  const qc = useQueryClient();
  const { data: entries, isLoading } = useSchedule();
  const [view, setView] = useState<"week" | "day">("week");
  const [selectedDay, setSelectedDay] = useState<number>(() => {
    const d = todayDayOfWeek();
    return d >= 1 && d <= 5 ? d : 1;
  });
  const [selected, setSelected] = useState<ScheduleEntry | null>(null);

  useEffect(() => {
    maybeSeedSchedule().then(() => qc.invalidateQueries({ queryKey: ["schedule"] }));
  }, [qc]);

  const now = new Date();
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 });

  // Distinct courses for legend
  const legend = Array.from(
    new Map(
      (entries ?? []).map((e) => [e.course_code, { code: e.course_code, name: e.course_name, color: e.course_color }]),
    ).values(),
  );

  return (
    <div>
      <PageHeader
        title="My Schedule"
        subtitle="Your weekly timetable, room numbers, and what's due this week."
      />

      {/* Toolbar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            // Current week
          </p>
          <p className="mt-1 font-serif text-lg italic text-foreground">
            {format(weekStart, "d MMM")} — {format(weekEnd, "d MMM yyyy")}
          </p>
        </div>
        <ToggleGroup
          type="single"
          value={view}
          onValueChange={(v) => v && setView(v as "week" | "day")}
          className="rounded-sm border border-border"
        >
          <ToggleGroupItem
            value="week"
            className="h-8 px-3 font-mono text-[10px] uppercase tracking-[0.18em]"
          >
            Week view
          </ToggleGroupItem>
          <ToggleGroupItem
            value="day"
            className="h-8 px-3 font-mono text-[10px] uppercase tracking-[0.18em]"
          >
            Day view
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      {/* Legend */}
      {legend.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2">
          {legend.map((l) => {
            const c = colorFor(l.color);
            return (
              <div key={l.code} className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${c.dot}`} />
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  {l.code}
                </span>
                <span className="text-xs text-foreground">{l.name}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* View */}
      <Card className="border-border bg-card p-4 sm:p-6">
        {isLoading ? (
          <Skeleton className="h-[600px] w-full" />
        ) : view === "week" ? (
          <WeekGrid entries={entries ?? []} onSelect={setSelected} />
        ) : (
          <DayView
            entries={entries ?? []}
            selectedDay={selectedDay}
            onChangeDay={setSelectedDay}
            onSelect={setSelected}
          />
        )}
      </Card>

      <EventSheet entry={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
