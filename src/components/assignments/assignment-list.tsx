import { useState, useRef } from "react";
import { Link } from "@tanstack/react-router";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  ClipboardList,
  Sparkles,
  Upload,
  FileText,
  CheckCircle2,
  X,
} from "lucide-react";
import {
  type AssignmentDef,
  formatDue,
  urgencyFor,
  URGENCY_STYLE,
  useSubmissions,
  findSubmission,
  submitAssignment,
} from "@/lib/assignments-store";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

const ACCEPT = ".pdf,.docx,.doc,.txt,.md,.py,.js,.ts,.tsx,.jsx,.java,.cpp,.c,.ipynb,.zip";

export function AssignmentList({ assignments }: { assignments: AssignmentDef[] }) {
  const { user, profile } = useAuth();
  const subs = useSubmissions();
  const [openId, setOpenId] = useState<string | null>(null);

  if (assignments.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-sm text-muted-foreground">
          No assignments posted yet for this course.
        </CardContent>
      </Card>
    );
  }

  const open = assignments.find((a) => a.id === openId) ?? null;

  return (
    <>
      <div className="grid gap-3">
        {assignments.map((a) => {
          const sub = user ? findSubmission(a.id, user.id) : undefined;
          // intentionally re-read via subs to subscribe to updates
          void subs;
          const u = urgencyFor(a.dueAt);
          const style = URGENCY_STYLE[u];
          const status =
            sub?.status === "graded"
              ? "Graded"
              : sub?.status === "submitted"
                ? "Submitted"
                : "Not submitted";
          const statusClass =
            sub?.status === "graded"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
              : sub?.status === "submitted"
                ? "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-300"
                : "border-border bg-muted/40 text-muted-foreground";
          return (
            <button
              key={a.id}
              onClick={() => setOpenId(a.id)}
              className="group/card text-left"
            >
              <Card className="transition-colors group-hover/card:border-foreground/30">
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <ClipboardList className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-foreground">{a.title}</p>
                    <p className="mt-0.5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      <span className={cn("inline-block h-1.5 w-1.5 rounded-full", style.dot)} />
                      <span className={cn("tabular-nums", style.text)}>
                        Due {formatDue(a.dueAt)} · {style.label}
                      </span>
                    </p>
                  </div>
                  <span
                    className={cn(
                      "rounded-sm border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider",
                      statusClass,
                    )}
                  >
                    {status}
                  </span>
                  {sub?.status === "graded" && sub.score !== null && (
                    <span className="w-14 text-right font-mono font-semibold tabular-nums text-foreground">
                      {sub.score.toFixed(1)}/10
                    </span>
                  )}
                </CardContent>
              </Card>
            </button>
          );
        })}
      </div>

      <SubmitDialog
        assignment={open}
        existing={open && user ? findSubmission(open.id, user.id) ?? null : null}
        userId={user?.id ?? null}
        studentName={profile?.full_name ?? user?.email ?? "Student"}
        onClose={() => setOpenId(null)}
      />
    </>
  );
}

function SubmitDialog({
  assignment,
  existing,
  userId,
  studentName,
  onClose,
}: {
  assignment: AssignmentDef | null;
  existing: ReturnType<typeof findSubmission> | null;
  userId: string | null;
  studentName: string;
  onClose: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [note, setNote] = useState("");
  const [justSubmitted, setJustSubmitted] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setFile(null);
    setNote("");
    setJustSubmitted(false);
  };

  const handleClose = (next: boolean) => {
    if (!next) {
      onClose();
      setTimeout(reset, 200);
    }
  };

  if (!assignment) {
    return (
      <Dialog open={false} onOpenChange={handleClose}>
        <DialogContent />
      </Dialog>
    );
  }

  const canSubmit = userId && (file || note.trim().length > 0);

  const handleSubmit = () => {
    if (!userId || !assignment) return;
    submitAssignment({
      assignmentId: assignment.id,
      userId,
      studentName,
      fileName: file?.name ?? null,
      note: note.trim(),
    });
    setJustSubmitted(true);
  };

  return (
    <Dialog open={!!assignment} onOpenChange={handleClose}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            {assignment.courseLabel} · Due {formatDue(assignment.dueAt)}
          </p>
          <DialogTitle className="font-serif text-2xl">{assignment.title}</DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
            {assignment.description}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <section>
            <h4 className="mb-2 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              Rubric
            </h4>
            <ul className="space-y-1.5 rounded-md border border-border bg-muted/30 p-3">
              {assignment.rubric.map((r, i) => (
                <li key={i} className="flex gap-2 text-sm text-foreground">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </section>

          <Link
            to="/student/checker"
            search={{
              course: assignment.checkerCourseId,
              assignment: assignment.checkerAssignmentId,
            }}
            className="flex items-center justify-between rounded-md border border-primary/30 bg-primary/5 p-3 transition-colors hover:bg-primary/10"
          >
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-md bg-primary text-primary-foreground">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  Run Assignment Checker first
                </p>
                <p className="text-xs text-muted-foreground">
                  AI rubric pre-loaded for this assignment.
                </p>
              </div>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-primary">
              Open →
            </span>
          </Link>

          {existing && !justSubmitted && (
            <div className="rounded-md border border-sky-200 bg-sky-50 p-3 text-xs text-sky-800 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-200">
              You already submitted{" "}
              <span className="font-medium">{existing.fileName ?? "a note"}</span> on{" "}
              {new Date(existing.submittedAt).toLocaleDateString("en-GB")}. Submitting
              again will replace it.
              {existing.status === "graded" && existing.feedback && (
                <p className="mt-2 border-t border-sky-200/60 pt-2 dark:border-sky-900/60">
                  <span className="font-mono text-[10px] uppercase tracking-wider">
                    Teacher feedback
                  </span>
                  <br />
                  {existing.feedback}
                </p>
              )}
            </div>
          )}

          {justSubmitted ? (
            <div className="flex items-center gap-3 rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <div>
                <p className="font-medium">Submission received.</p>
                <p className="text-xs opacity-80">
                  Your teacher will review and grade it. You can close this window.
                </p>
              </div>
            </div>
          ) : (
            <>
              <section>
                <h4 className="mb-2 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                  Your file
                </h4>
                <input
                  ref={fileRef}
                  type="file"
                  accept={ACCEPT}
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
                {file ? (
                  <div className="flex items-center gap-3 rounded-md border border-border bg-muted/30 p-3">
                    <FileText className="h-5 w-5 text-muted-foreground" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">
                        {file.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {(file.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                    <Button size="icon" variant="ghost" onClick={() => setFile(null)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="flex w-full flex-col items-center justify-center gap-2 rounded-md border border-dashed border-border p-6 text-sm text-muted-foreground transition-colors hover:border-foreground/40 hover:bg-accent/30"
                  >
                    <Upload className="h-5 w-5" />
                    <span>Click to upload PDF, DOCX, or code file</span>
                    <span className="text-[10px] uppercase tracking-wider">
                      Max 20 MB
                    </span>
                  </button>
                )}
              </section>

              <section>
                <label
                  htmlFor="note"
                  className="mb-2 block font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground"
                >
                  Note to teacher (optional)
                </label>
                <Textarea
                  id="note"
                  value={note}
                  onChange={(e) => setNote(e.target.value.slice(0, 500))}
                  rows={3}
                  placeholder="Anything your teacher should know before grading?"
                />
                <p className="mt-1 text-right text-[10px] text-muted-foreground">
                  {note.length}/500
                </p>
              </section>

              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <Button variant="ghost" onClick={() => handleClose(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSubmit} disabled={!canSubmit}>
                  {existing ? "Resubmit" : "Submit assignment"}
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
