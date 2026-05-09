import { cn } from "@/lib/utils";
import {
  ScheduleEntry,
  DAY_LABELS_LONG,
  colorFor,
  fmtTime,
  todayDayOfWeek,
} from "@/lib/schedule-store";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DayView({
  entries,
  selectedDay,
  onChangeDay,
  onSelect,
}: {
  entries: ScheduleEntry[];
  selectedDay: number;
  onChangeDay: (d: number) => void;
  onSelect: (e: ScheduleEntry) => void;
}) {
  const today = todayDayOfWeek();
  const dayEntries = entries
    .filter((e) => e.day_of_week === selectedDay)
    .sort((a, b) => a.start_time.localeCompare(b.start_time));

  return (
    <div className="space-y-4">
      {/* Day picker */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-border pb-3">
        {DAY_LABELS_LONG.map((d, i) => {
          const dayNum = i + 1;
          const active = dayNum === selectedDay;
          const isToday = dayNum === today;
          return (
            <Button
              key={d}
              variant={active ? "default" : "ghost"}
              size="sm"
              onClick={() => onChangeDay(dayNum)}
              className={cn(
                "h-8 font-mono text-[10px] uppercase tracking-[0.18em]",
                !active && isToday && "text-foreground",
              )}
            >
              {d.slice(0, 3)}
              {isToday && !active && <span className="ml-1.5 h-1 w-1 rounded-full bg-primary" />}
            </Button>
          );
        })}
      </div>

      {dayEntries.length === 0 ? (
        <div className="rounded-sm border border-dashed border-border px-6 py-12 text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            Nothing scheduled
          </p>
          <p className="mt-2 font-serif text-lg italic text-muted-foreground">
            Enjoy the quiet day.
          </p>
        </div>
      ) : (
        <ol className="space-y-3">
          {dayEntries.map((e) => {
            const c = colorFor(e.course_color);
            return (
              <li key={e.id}>
                <button
                  onClick={() => onSelect(e)}
                  className={cn(
                    "group flex w-full items-stretch gap-4 rounded-sm border bg-card text-left transition-colors hover:shadow-sm",
                    "border-border",
                  )}
                >
                  <div className={cn("w-1 shrink-0 rounded-l-sm", c.bar)} />
                  <div className="flex flex-1 items-center gap-4 p-4">
                    <div className="w-20 shrink-0">
                      <p className="font-mono text-xs tabular-nums text-foreground">
                        {fmtTime(e.start_time)}
                      </p>
                      <p className="font-mono text-[10px] tabular-nums text-muted-foreground">
                        {fmtTime(e.end_time)}
                      </p>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                        {e.course_code} · {e.type}
                      </p>
                      <h3 className="mt-1 truncate font-serif text-lg font-semibold text-foreground">
                        {e.course_name}
                      </h3>
                      <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" strokeWidth={1.5} />
                        {e.room}
                      </div>
                    </div>
                    <span
                      className={cn(
                        "rounded-sm border px-2 py-1 font-mono text-[10px] uppercase tracking-[0.18em]",
                        c.chip,
                      )}
                    >
                      {e.type}
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
