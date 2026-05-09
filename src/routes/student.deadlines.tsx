import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { format, differenceInCalendarDays, addDays } from "date-fns";
import { PageHeader } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { CalendarClock, CalendarIcon, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

type Deadline = { id: string; title: string; course: string; date: Date };

const today = new Date();
const initialDeadlines: Deadline[] = [
  { id: "d1", title: "Programming Assignment 3", course: "CS1110", date: addDays(today, 1) },
  { id: "d2", title: "Linear Algebra Quiz", course: "MA2030", date: addDays(today, 3) },
  { id: "d3", title: "Philosophy Essay Draft", course: "PH1020", date: addDays(today, 5) },
  { id: "d4", title: "Microeconomics Problem Set", course: "EC2101", date: addDays(today, 8) },
  { id: "d5", title: "Data Structures Lab Report", course: "DS3050", date: addDays(today, 14) },
  { id: "d6", title: "Academic English Presentation", course: "EN1001", date: addDays(today, 21) },
];

type Urgency = "high" | "medium" | "low";
function urgencyFor(date: Date): Urgency {
  const days = differenceInCalendarDays(date, new Date());
  if (days <= 3) return "high";
  if (days <= 7) return "medium";
  return "low";
}

const urgencyMeta: Record<Urgency, { label: string; badge: string; dot: string; ring: string }> = {
  high: { label: "Due soon", badge: "bg-red-50 text-red-700 border-red-200", dot: "bg-red-500", ring: "ring-red-200" },
  medium: { label: "This week", badge: "bg-amber-50 text-amber-700 border-amber-200", dot: "bg-amber-500", ring: "ring-amber-200" },
  low: { label: "Later", badge: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500", ring: "ring-emerald-200" },
};

function relative(date: Date) {
  const d = differenceInCalendarDays(date, new Date());
  if (d === 0) return "Today";
  if (d === 1) return "Tomorrow";
  if (d < 0) return `${-d} days ago`;
  if (d < 7) return `In ${d} days`;
  if (d < 14) return `Next week`;
  return `In ${Math.round(d / 7)} weeks`;
}

function Deadlines() {
  const [items, setItems] = useState<Deadline[]>(initialDeadlines);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [course, setCourse] = useState("");
  const [date, setDate] = useState<Date | undefined>(addDays(new Date(), 7));

  const sorted = useMemo(() => [...items].sort((a, b) => a.date.getTime() - b.date.getTime()), [items]);

  const add = () => {
    if (!title.trim() || !course.trim() || !date) return;
    setItems((p) => [...p, { id: String(Date.now()), title: title.trim(), course: course.trim(), date }]);
    setTitle("");
    setCourse("");
    setDate(addDays(new Date(), 7));
    setOpen(false);
  };

  return (
    <div>
      <div className="mb-6 flex items-start justify-between gap-4">
        <PageHeader title="Deadlines" subtitle="Stay on top of upcoming assignments and exams" />
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4" /> Add deadline
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New deadline</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="d-title">Assignment title</Label>
                <Input id="d-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Research Proposal" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="d-course">Course</Label>
                <Input id="d-course" value={course} onChange={(e) => setCourse(e.target.value)} placeholder="e.g. RM2010" />
              </div>
              <div className="space-y-1.5">
                <Label>Due date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}>
                      <CalendarIcon className="h-4 w-4" />
                      {date ? format(date, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                      initialFocus
                      className={cn("p-3 pointer-events-auto")}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={add} disabled={!title.trim() || !course.trim() || !date}>Add deadline</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        {/* Timeline rail */}
        <div className="absolute left-[19px] top-2 bottom-2 w-px bg-border" aria-hidden />
        <ul className="space-y-4">
          {sorted.map((d) => {
            const u = urgencyFor(d.date);
            const meta = urgencyMeta[u];
            return (
              <li key={d.id} className="relative pl-12">
                <span
                  className={cn(
                    "absolute left-3 top-5 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-background",
                  )}
                >
                  <span className={cn("h-3 w-3 rounded-full ring-4", meta.dot, meta.ring)} />
                </span>
                <Card className="transition-shadow hover:shadow-[var(--shadow-soft)]">
                  <CardContent className="flex items-center gap-4 p-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                      <CalendarClock className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-medium text-foreground">{d.title}</h4>
                        <Badge variant="secondary">{d.course}</Badge>
                      </div>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {format(d.date, "EEE d MMM")} · {relative(d.date)}
                      </p>
                    </div>
                    <span className={cn("shrink-0 rounded-full border px-3 py-1 text-xs font-medium", meta.badge)}>
                      {meta.label}
                    </span>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export const Route = createFileRoute("/student/deadlines")({
  component: Deadlines,
});
