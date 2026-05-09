import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FileText, MessageSquare } from "lucide-react";
import {
  ASSIGNMENTS,
  useSubmissions,
  gradeSubmission,
  type Submission as RealSubmission,
  type AssignmentDef,
} from "@/lib/assignments-store";

export const Route = createFileRoute("/teacher/submissions")({
  component: Submissions,
});

// Visible courses are derived from the seeded assignments.
const COURSES = Array.from(new Set(ASSIGNMENTS.map((a) => a.courseLabel)));

type Status = "Submitted" | "Graded" | "Late";

type Row = {
  key: string;
  realSub: RealSubmission | null;
  assignment: AssignmentDef;
  studentName: string;
  initials: string;
  status: Status;
  grade: string | null;
  time: string;
  fileName: string | null;
  note: string;
};

const statusColor: Record<Status, string> = {
  Submitted: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-900",
  Graded: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900",
  Late: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900",
};

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

function relTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60_000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hour${h === 1 ? "" : "s"} ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d} day${d === 1 ? "" : "s"} ago`;
  return new Date(iso).toLocaleDateString("en-GB");
}

// Demo seed rows so the teacher view isn't empty before any student submits.
const DEMO_ROWS: Omit<Row, "realSub">[] = [
  {
    key: "demo-1",
    assignment: ASSIGNMENTS[0],
    studentName: "Mark Klaassen",
    initials: "MK",
    status: "Graded",
    grade: "8.5",
    time: "1 hour ago",
    fileName: "essay-1-final.pdf",
    note: "Hope the methodology section is detailed enough.",
  },
  {
    key: "demo-2",
    assignment: ASSIGNMENTS[2],
    studentName: "Tessa Bakker",
    initials: "TB",
    status: "Submitted",
    grade: null,
    time: "3 hours ago",
    fileName: "eda-notebook.ipynb",
    note: "",
  },
  {
    key: "demo-3",
    assignment: ASSIGNMENTS[4],
    studentName: "Lars Pieters",
    initials: "LP",
    status: "Late",
    grade: null,
    time: "Yesterday",
    fileName: "ux-critique.pdf",
    note: "Sorry for the delay — flu week.",
  },
  {
    key: "demo-4",
    assignment: ASSIGNMENTS[0],
    studentName: "Eva Hendriks",
    initials: "EH",
    status: "Graded",
    grade: "9.0",
    time: "Yesterday",
    fileName: "essay-1.docx",
    note: "",
  },
];

function Submissions() {
  const subs = useSubmissions();
  const [course, setCourse] = useState<string>(COURSES[0]);
  const [grading, setGrading] = useState<Row | null>(null);

  const rows: Row[] = useMemo(() => {
    const fromSeed: Row[] = DEMO_ROWS.map((r) => ({ ...r, realSub: null }));
    const fromReal: Row[] = subs
      .map<Row | null>((s) => {
        const a = ASSIGNMENTS.find((x) => x.id === s.assignmentId);
        if (!a) return null;
        return {
          key: `real-${s.assignmentId}-${s.userId}`,
          realSub: s,
          assignment: a,
          studentName: s.studentName,
          initials: initialsOf(s.studentName),
          status: s.status === "graded" ? ("Graded" as Status) : ("Submitted" as Status),
          grade: s.score !== null ? s.score.toFixed(1) : null,
          time: relTime(s.submittedAt),
          fileName: s.fileName,
          note: s.note,
        };
      })
      .filter((x): x is Row => x !== null);
    // Real submissions first (most recent)
    return [...fromReal, ...fromSeed];
  }, [subs]);

  const ungradedByCourse = useMemo(() => {
    const map: Record<string, number> = {};
    COURSES.forEach((c) => (map[c] = 0));
    rows.forEach((r) => {
      if (r.status !== "Graded") map[r.assignment.courseLabel] = (map[r.assignment.courseLabel] ?? 0) + 1;
    });
    return map;
  }, [rows]);

  const visible = useMemo(
    () => rows.filter((r) => r.assignment.courseLabel === course),
    [rows, course],
  );

  return (
    <div>
      <PageHeader
        title="Submissions"
        subtitle="Review and grade student submissions, organised by course."
      />

      <Tabs value={course} onValueChange={setCourse} className="mb-6">
        <TabsList className="bg-muted/40">
          {COURSES.map((c) => {
            const n = ungradedByCourse[c] ?? 0;
            return (
              <TabsTrigger
                key={c}
                value={c}
                className="font-mono text-xs uppercase tracking-wider tabular-nums"
              >
                {c}
                {n > 0 && (
                  <span className="ml-2 grid h-4 min-w-4 place-items-center rounded-sm bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                    {n}
                  </span>
                )}
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>

      <Card>
        <CardContent className="p-0">
          {visible.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              No submissions yet for {course}.
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {visible.map((r) => (
                <li key={r.key} className="flex items-center gap-4 p-4">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-muted text-sm text-foreground">
                      {r.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-foreground">{r.studentName}</p>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      {r.assignment.title} · {r.time}
                    </p>
                  </div>
                  <span
                    className={`rounded-sm border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${statusColor[r.status]}`}
                  >
                    {r.status}
                  </span>
                  {r.grade ? (
                    <span className="w-14 text-right font-mono font-semibold tabular-nums text-foreground">
                      {r.grade}/10
                    </span>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => setGrading(r)}>
                      Grade
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <GradeDialog row={grading} onClose={() => setGrading(null)} />
    </div>
  );
}

function GradeDialog({ row, onClose }: { row: Row | null; onClose: () => void }) {
  const [score, setScore] = useState("");
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleClose = (open: boolean) => {
    if (!open) {
      onClose();
      setTimeout(() => {
        setScore("");
        setFeedback("");
        setError(null);
      }, 200);
    }
  };

  const handleSubmit = () => {
    if (!row) return;
    const n = Number(score);
    if (Number.isNaN(n) || n < 0 || n > 10) {
      setError("Score must be a number between 0 and 10.");
      return;
    }
    if (!row.realSub) {
      // Demo row — close without persisting (no real submission to update).
      onClose();
      return;
    }
    gradeSubmission({
      assignmentId: row.realSub.assignmentId,
      userId: row.realSub.userId,
      score: n,
      feedback: feedback.trim(),
    });
    onClose();
  };

  return (
    <Dialog open={!!row} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg">
        {row && (
          <>
            <DialogHeader>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                {row.assignment.courseLabel} · {row.studentName}
              </p>
              <DialogTitle className="font-serif text-2xl">
                Grade: {row.assignment.title}
              </DialogTitle>
              <DialogDescription>
                Review the submission, give a score out of 10 and leave feedback for the
                student.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="rounded-md border border-border bg-muted/30 p-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-foreground">
                    {row.fileName ?? "No file attached"}
                  </span>
                </div>
                {row.note && (
                  <div className="mt-3 flex gap-2 border-t border-border pt-3 text-sm text-muted-foreground">
                    <MessageSquare className="mt-0.5 h-4 w-4 shrink-0" />
                    <p className="leading-relaxed">{row.note}</p>
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="score"
                  className="mb-1 block font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground"
                >
                  Score (0–10)
                </label>
                <Input
                  id="score"
                  type="number"
                  min={0}
                  max={10}
                  step={0.1}
                  value={score}
                  onChange={(e) => {
                    setScore(e.target.value);
                    setError(null);
                  }}
                  placeholder="8.5"
                />
              </div>

              <div>
                <label
                  htmlFor="feedback"
                  className="mb-1 block font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground"
                >
                  Feedback
                </label>
                <Textarea
                  id="feedback"
                  rows={4}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value.slice(0, 800))}
                  placeholder="Strong methodology, but expand the limitations section…"
                />
                <p className="mt-1 text-right text-[10px] text-muted-foreground">
                  {feedback.length}/800
                </p>
              </div>

              {error && (
                <p className="text-sm text-destructive">{error}</p>
              )}

              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <Button variant="ghost" onClick={() => handleClose(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSubmit} disabled={!score}>
                  Submit grade
                </Button>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
