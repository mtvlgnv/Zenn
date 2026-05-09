import { useMemo } from "react";
import { cn } from "@/lib/utils";
import {
  ScheduleEntry,
  DAY_LABELS,
  HOURS,
  timeToMinutes,
  colorFor,
  fmtTime,
  todayDayOfWeek,
} from "@/lib/schedule-store";

const SLOT_HEIGHT = 56; // px per hour
const START_MIN = 8 * 60;
const END_MIN = 18 * 60;

export function WeekGrid({
  entries,
  onSelect,
}: {
  entries: ScheduleEntry[];
  onSelect: (e: ScheduleEntry) => void;
}) {
  const today = todayDayOfWeek();
  const totalHeight = ((END_MIN - START_MIN) / 60) * SLOT_HEIGHT;

  const byDay = useMemo(() => {
    const m = new Map<number, ScheduleEntry[]>();
    for (let d = 1; d <= 5; d++) m.set(d, []);
    entries.forEach((e) => m.get(e.day_of_week)?.push(e));
    return m;
  }, [entries]);

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[760px]">
        {/* Header row */}
        <div className="grid grid-cols-[64px_repeat(5,1fr)] border-b border-border">
          <div />
          {DAY_LABELS.map((d, i) => {
            const dayNum = i + 1;
            const isToday = dayNum === today;
            return (
              <div
                key={d}
                className={cn(
                  "px-3 pb-2 pt-3 font-mono text-[10px] uppercase tracking-[0.22em]",
                  isToday ? "text-foreground" : "text-muted-foreground",
                )}
              >
                <span className="flex items-center gap-2">
                  {d}
                  {isToday && (
                    <span className="rounded-sm bg-primary px-1.5 py-0.5 text-[9px] text-primary-foreground">
                      TODAY
                    </span>
                  )}
                </span>
              </div>
            );
          })}
        </div>

        {/* Body */}
        <div className="grid grid-cols-[64px_repeat(5,1fr)]">
          {/* Time column */}
          <div className="relative" style={{ height: totalHeight }}>
            {HOURS.slice(0, -1).map((h, idx) => (
              <div
                key={h}
                className="absolute left-0 right-0 px-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
                style={{ top: idx * SLOT_HEIGHT }}
              >
                {String(h).padStart(2, "0")}:00
              </div>
            ))}
          </div>

          {/* Day columns */}
          {DAY_LABELS.map((_, i) => {
            const dayNum = i + 1;
            const isToday = dayNum === today;
            const dayEntries = byDay.get(dayNum) ?? [];
            return (
              <div
                key={i}
                className={cn(
                  "relative border-l border-border",
                  isToday && "bg-primary/[0.04]",
                )}
                style={{ height: totalHeight }}
              >
                {/* Hour grid lines */}
                {HOURS.slice(1).map((_, idx) => (
                  <div
                    key={idx}
                    className="absolute left-0 right-0 border-t border-border/60"
                    style={{ top: (idx + 1) * SLOT_HEIGHT - 1 }}
                  />
                ))}

                {/* Events */}
                {dayEntries.map((e) => {
                  const startMin = timeToMinutes(e.start_time);
                  const endMin = timeToMinutes(e.end_time);
                  const top = ((startMin - START_MIN) / 60) * SLOT_HEIGHT;
                  const height = ((endMin - startMin) / 60) * SLOT_HEIGHT - 4;
                  const c = colorFor(e.course_color);
                  return (
                    <button
                      key={e.id}
                      onClick={() => onSelect(e)}
                      className={cn(
                        "absolute left-1 right-1 overflow-hidden rounded-sm border px-2 py-1.5 text-left transition-colors",
                        "focus:outline-none focus:ring-2",
                        c.block,
                        c.ring,
                      )}
                      style={{ top, height: Math.max(height, 28) }}
                    >
                      <div className="flex items-center gap-1.5">
                        <span className={cn("h-1.5 w-1.5 rounded-full", c.dot)} />
                        <span className="font-mono text-[10px] uppercase tracking-wider opacity-80">
                          {e.course_code}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs font-medium leading-tight">
                        {e.course_name}
                      </p>
                      <p className="font-mono text-[10px] uppercase tracking-wider opacity-70">
                        {fmtTime(e.start_time)} · {e.room}
                      </p>
                      <p className="font-mono text-[10px] uppercase tracking-wider opacity-60">
                        {e.type}
                      </p>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
