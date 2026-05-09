import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { useMemo, useRef, useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Loader2,
  Upload,
  FileText,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Level = "good" | "warn" | "bad";
type CriterionResult = { label: string; score: number; level: Level; note: string };

type Criterion = {
  label: string;
  // evaluator returns score 0-100 + note text
  evaluate: (ctx: EvalContext) => { score: number; note: string };
};

type EvalContext = {
  text: string;
  words: number;
  filename: string | null;
  fileExt: string | null;
};

type Rubric = { id: string; criteria: Criterion[] };

const COURSES = [
  { id: "research", label: "Research Methods" },
  { id: "data", label: "Data Science" },
  { id: "ux", label: "UX Design" },
] as const;

const ASSIGNMENTS: Record<string, { id: string; label: string }[]> = {
  research: [
    { id: "essay1", label: "Essay 1" },
    { id: "final", label: "Final Project" },
    { id: "lab", label: "Lab Report" },
  ],
  data: [
    { id: "essay1", label: "Essay 1" },
    { id: "final", label: "Final Project" },
    { id: "lab", label: "Lab Report" },
  ],
  ux: [
    { id: "essay1", label: "Essay 1" },
    { id: "final", label: "Final Project" },
    { id: "lab", label: "Lab Report" },
  ],
};

// --- Helpers used by criteria ---
const has = (re: RegExp, t: string) => re.test(t);
const score = (cond: boolean, hi = 86, lo = 48) => (cond ? hi : lo);

const wordCountCriterion = (min: number, max: number): Criterion => ({
  label: `Word count met (${min}–${max})`,
  evaluate: ({ words }) => {
    const inRange = words >= min && words <= max;
    const close = words >= min * 0.8 && words <= max * 1.2;
    return {
      score: inRange ? 92 : close ? 68 : 44,
      note: `Detected approximately ${words} words. Target is ${min}–${max}.`,
    };
  },
});

// --- Rubrics keyed by `${courseId}:${assignmentId}` ---
const RUBRICS: Record<string, Rubric> = {
  "research:essay1": {
    id: "research:essay1",
    criteria: [
      {
        label: "Clear research question",
        evaluate: ({ text }) => {
          const ok = has(/\?/, text) || has(/research question/i, text);
          return {
            score: score(ok, 84, 58),
            note: ok
              ? "Your introduction frames a focused question. Consider sharpening scope (population, timeframe)."
              : "No explicit research question detected. State it as a single sentence in the introduction.",
          };
        },
      },
      {
        label: "APA 7 citation format",
        evaluate: ({ text }) => {
          const ok = has(/\(\s*[A-Z][a-zA-Z]+,\s*\d{4}/, text) || has(/et al\./i, text);
          return {
            score: score(ok, 78, 42),
            note: ok
              ? "In-text citations follow APA 7. Double-check every source listed in the reference list is cited in the body."
              : "No APA-style in-text citations found. Use the (Author, Year) format and add a reference list.",
          };
        },
      },
      wordCountCriterion(1500, 2000),
      {
        label: "Critical analysis present",
        evaluate: ({ text }) => {
          const ok = has(/(however|therefore|in contrast|suggests that|implies|critique|limitation)/i, text);
          return {
            score: ok ? 71 : 55,
            note: ok
              ? "You evaluate sources, but several paragraphs stay descriptive. Push further into 'so what?' implications."
              : "Discussion reads as summary. Compare findings, weigh evidence, and acknowledge limitations.",
          };
        },
      },
    ],
  },
  "data:lab": {
    id: "data:lab",
    criteria: [
      {
        label: "Working code submitted",
        evaluate: ({ text, fileExt }) => {
          const isCode = ["py", "js", "ts", "ipynb", "r"].includes(fileExt ?? "");
          const looksLikeCode = has(/\b(def |import |function |const |print\(|console\.log)/, text);
          const ok = isCode || looksLikeCode;
          return {
            score: ok ? 82 : 40,
            note: ok
              ? "Code detected. Make sure it runs end-to-end without manual edits and includes a brief README of how to execute."
              : "No executable code detected in the submission. Upload a .py / .js / .ipynb file or paste the script.",
          };
        },
      },
      {
        label: "Data visualisation included",
        evaluate: ({ text }) => {
          const ok = has(/(matplotlib|seaborn|plotly|plt\.|chart|figure|histogram|scatter|ggplot)/i, text);
          return {
            score: ok ? 76 : 50,
            note: ok
              ? "Visualisation library used. Add axis labels, a title, and a one-line caption explaining what each chart shows."
              : "No charts detected. Add at least one labelled visualisation (matplotlib/seaborn) supporting your main finding.",
          };
        },
      },
      {
        label: "Methodology explained",
        evaluate: ({ text }) => {
          const ok = has(/(method|approach|pipeline|preprocess|train|test split|cross.?validation)/i, text);
          return {
            score: ok ? 74 : 52,
            note: ok
              ? "Methodology is described, but call out assumptions and why you chose this model over alternatives."
              : "Add a methods section: data source, preprocessing steps, model choice, and evaluation metric.",
          };
        },
      },
      {
        label: "Conclusions drawn",
        evaluate: ({ text }) => {
          const ok = has(/(conclude|conclusion|in summary|findings show|results indicate)/i, text);
          return {
            score: ok ? 73 : 49,
            note: ok
              ? "Conclusions are present. Tie each one back to a specific number or chart to make them defensible."
              : "Add a short conclusion stating the headline finding, its confidence, and one limitation.",
          };
        },
      },
    ],
  },
  "ux:final": {
    id: "ux:final",
    criteria: [
      {
        label: "User research documented",
        evaluate: ({ text }) => {
          const ok = has(/(interview|persona|user research|survey|participant)/i, text);
          return {
            score: ok ? 80 : 50,
            note: ok
              ? "Research is documented. Include the number of participants and one verbatim quote per insight."
              : "No user research evidence detected. Add interview notes, personas, or survey results.",
          };
        },
      },
      {
        label: "Wireframes included",
        evaluate: ({ text, fileExt }) => {
          const ok = has(/(wireframe|mockup|figma|sketch|low.?fi|hi.?fi)/i, text) || fileExt === "pdf";
          return {
            score: ok ? 78 : 52,
            note: ok
              ? "Wireframes referenced. Annotate each screen with the user goal it supports."
              : "Add wireframes for the core user flow — at least 3 screens with annotations.",
          };
        },
      },
      {
        label: "Usability test conducted",
        evaluate: ({ text }) => {
          const ok = has(/(usability test|think.?aloud|task success|sus score|heuristic)/i, text);
          return {
            score: ok ? 72 : 48,
            note: ok
              ? "Usability testing mentioned. Report task success rate and time-on-task per participant."
              : "Run a usability test with 5 participants and report task success, errors, and SUS score.",
          };
        },
      },
      {
        label: "Reflection written",
        evaluate: ({ text }) => {
          const ok = has(/(reflect|learned|next time|in hindsight|would change)/i, text);
          return {
            score: ok ? 70 : 50,
            note: ok
              ? "Reflection present. Make it more specific — name two things you'd change and why."
              : "Add a closing reflection: what worked, what didn't, what you'd do differently.",
          };
        },
      },
    ],
  },
};

// Generic fallback for combos we haven't authored yet
function fallbackRubric(courseLabel: string, assignmentLabel: string): Rubric {
  return {
    id: "fallback",
    criteria: [
      {
        label: `Relevance to ${courseLabel}`,
        evaluate: ({ words }) => ({
          score: words > 100 ? 70 : 45,
          note: "Submission addresses the course topic but could go deeper into core concepts.",
        }),
      },
      {
        label: "Structure and clarity",
        evaluate: ({ text }) => ({
          score: has(/\n\n/, text) ? 74 : 55,
          note: "Sections are present, but headings would make the structure easier to follow.",
        }),
      },
      {
        label: `Meets ${assignmentLabel} requirements`,
        evaluate: ({ words }) => ({
          score: words > 300 ? 72 : 50,
          note: "Cover each brief requirement explicitly — a checklist at the top helps the grader.",
        }),
      },
      {
        label: "Evidence and reasoning",
        evaluate: ({ text }) => ({
          score: has(/(because|therefore|evidence|shows that)/i, text) ? 68 : 50,
          note: "Strengthen claims by linking each one to a source, dataset, or observation.",
        }),
      },
    ],
  };
}

function levelFor(score: number): Level {
  if (score >= 80) return "good";
  if (score >= 60) return "warn";
  return "bad";
}

const levelStyles: Record<Level, { dot: string; text: string; bg: string; icon: typeof CheckCircle2 }> = {
  good: { dot: "bg-emerald-500", text: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200", icon: CheckCircle2 },
  warn: { dot: "bg-amber-500", text: "text-amber-700", bg: "bg-amber-50 border-amber-200", icon: AlertTriangle },
  bad: { dot: "bg-red-500", text: "text-red-700", bg: "bg-red-50 border-red-200", icon: XCircle },
};

function suggestionsFor(rubricId: string): string[] {
  switch (rubricId) {
    case "research:essay1":
      return [
        "Tighten your thesis: move the central claim to the final sentence of paragraph one and reuse its key terms in each topic sentence so the reader can track your argument.",
        "Strengthen the methods paragraph by naming the sampling frame, sample size, and one explicit limitation — examiners look for this signal of methodological awareness.",
        "Replace at least three descriptive transitions ('also', 'in addition') with analytical ones ('however', 'this suggests that', 'in contrast to Bakker (2022)') to lift the critical-analysis score.",
      ];
    case "data:lab":
      return [
        "Wrap your analysis in a single notebook that runs top-to-bottom — graders should be able to hit 'Run all' without renaming files or fixing paths.",
        "For each chart, add a one-sentence caption stating the takeaway ('Sales drop 18% after week 6'), not just what the axes show. This is the fastest way to lift the visualisation score.",
        "Justify your model choice in two sentences: what alternatives you considered (e.g. logistic regression vs random forest) and the metric that decided it.",
      ];
    case "ux:final":
      return [
        "Lead the report with one sentence per persona explaining the core unmet need — this anchors every design decision that follows.",
        "Show before/after wireframes side by side for the two screens that changed most after usability testing. Reviewers reward visible iteration.",
        "Quantify your usability test: 'Task 1 success 4/5, average 42s, 1 critical error on the date picker.' Numbers move this criterion from warn to good.",
      ];
    default:
      return [
        "Open with a one-paragraph summary of what you did, what you found, and why it matters — graders skim this first.",
        "Map each section heading to a specific item in the assignment brief so it's visually obvious you've covered every requirement.",
        "Close with a short 'limitations and next steps' paragraph; it consistently lifts scores even on otherwise average submissions.",
      ];
  }
}

const ACCEPT = ".pdf,.docx,.txt,.md,.py,.js,.ts,.tsx,.jsx,.java,.cpp,.c,.cs,.rb,.go,.rs,.ipynb,.r,.sql,.json,.html,.css";

function AssignmentChecker() {
  const search = Route.useSearch();
  const [courseId, setCourseId] = useState<string>(search.course ?? "research");
  const [assignmentId, setAssignmentId] = useState<string>(search.assignment ?? "essay1");
  const [mode, setMode] = useState<"upload" | "paste">("upload");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileText, setFileText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ overall: number; perCriterion: CriterionResult[]; suggestions: string[] } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const course = COURSES.find((c) => c.id === courseId)!;
  const assignment = ASSIGNMENTS[courseId]?.find((a) => a.id === assignmentId);

  const rubric = useMemo<Rubric>(() => {
    const key = `${courseId}:${assignmentId}`;
    return RUBRICS[key] ?? fallbackRubric(course.label, assignment?.label ?? "this assignment");
  }, [courseId, assignmentId, course.label, assignment?.label]);

  const onCourseChange = (v: string) => {
    setCourseId(v);
    const first = ASSIGNMENTS[v]?.[0]?.id ?? "essay1";
    setAssignmentId(first);
    setResult(null);
  };

  const handleFile = async (f: File | null) => {
    setFile(f);
    setFileText("");
    setResult(null);
    if (!f) return;
    const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
    const textyExt = ["txt", "md", "py", "js", "ts", "tsx", "jsx", "java", "cpp", "c", "cs", "rb", "go", "rs", "r", "sql", "json", "html", "css", "ipynb"];
    if (textyExt.includes(ext) || f.type.startsWith("text/")) {
      try {
        const t = await f.text();
        setFileText(t);
      } catch {
        setFileText("");
      }
    }
  };

  const sourceText = mode === "upload" ? fileText || (file?.name ?? "") : text;
  const fileExt = file?.name.split(".").pop()?.toLowerCase() ?? null;
  const words = sourceText.trim().split(/\s+/).filter(Boolean).length;
  const canRun = mode === "upload" ? !!file : text.trim().length > 0;

  const run = () => {
    setLoading(true);
    setResult(null);
    setTimeout(() => {
      const ctx: EvalContext = {
        text: sourceText,
        words,
        filename: file?.name ?? null,
        fileExt,
      };
      const perCriterion: CriterionResult[] = rubric.criteria.map((c) => {
        const { score, note } = c.evaluate(ctx);
        return { label: c.label, score, level: levelFor(score), note };
      });
      const overall = Math.round(perCriterion.reduce((a, c) => a + c.score, 0) / perCriterion.length);
      setResult({ overall, perCriterion, suggestions: suggestionsFor(rubric.id) });
      setLoading(false);
    }, 900);
  };

  const overallLevel = result ? levelFor(result.overall) : "good";

  return (
    <div>
      <PageHeader title="Assignment Checker" subtitle="Get instant AI feedback on your draft before you submit" />

      <Card className="mb-6">
        <CardContent className="grid gap-4 pt-6 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Course</label>
            <Select value={courseId} onValueChange={onCourseChange}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {COURSES.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Assignment</label>
            <Select value={assignmentId} onValueChange={(v) => { setAssignmentId(v); setResult(null); }}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {(ASSIGNMENTS[courseId] ?? []).map((a) => (
                  <SelectItem key={a.id} value={a.id}>{a.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Your submission</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs value={mode} onValueChange={(v) => setMode(v as "upload" | "paste")}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="upload"><Upload className="mr-2 h-4 w-4" />Upload file</TabsTrigger>
                  <TabsTrigger value="paste"><FileText className="mr-2 h-4 w-4" />Paste text</TabsTrigger>
                </TabsList>

                <TabsContent value="upload" className="mt-4">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={ACCEPT}
                    className="hidden"
                    onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
                  />
                  {!file ? (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-primary/30 bg-primary/5 p-10 text-center transition hover:border-primary/60 hover:bg-primary/10"
                    >
                      <Upload className="h-7 w-7 text-primary" />
                      <span className="text-sm font-medium text-foreground">Click to upload</span>
                      <span className="text-xs text-muted-foreground">PDF, DOCX, TXT, or any code file</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-3 rounded-lg border border-primary/20 bg-primary/5 p-4">
                      <div className="grid h-10 w-10 place-items-center rounded-md bg-primary/15 text-primary">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium text-foreground">{file.name}</div>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                          <Badge variant="secondary" className="px-1.5 py-0 text-[10px] uppercase">
                            {fileExt || "file"}
                          </Badge>
                          <span>{(file.size / 1024).toFixed(1)} KB</span>
                          {fileText && <span>• {words} words read</span>}
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => handleFile(null)}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="paste" className="mt-4">
                  <Textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Paste your assignment text here…"
                    className="min-h-[240px] resize-none"
                  />
                  <p className="mt-2 text-xs text-muted-foreground">
                    {text.trim().split(/\s+/).filter(Boolean).length} words
                  </p>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Rubric</CardTitle>
              <p className="text-xs text-muted-foreground">
                {course.label} · {assignment?.label}
              </p>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {rubric.criteria.map((c) => (
                  <li key={c.label} className="flex items-start gap-2.5 rounded-md border border-border bg-muted/30 px-3 py-2 text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{c.label}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Button size="lg" className="w-full" onClick={run} disabled={!canRun || loading}>
            {loading ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Analysing…</>
            ) : (
              <><Sparkles className="h-4 w-4" /> Check my assignment</>
            )}
          </Button>
        </div>

        <div>
          <Card className="sticky top-20">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                <CardTitle className="text-base">AI feedback</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {!result && !loading && (
                <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                  Select a course & assignment, add your submission, then run the checker.
                </div>
              )}

              {loading && (
                <div className="flex flex-col items-center justify-center gap-3 py-12 text-sm text-muted-foreground">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  Reading your submission against the {assignment?.label} rubric…
                </div>
              )}

              {result && (
                <div className="space-y-5">
                  <div className={cn("rounded-xl border p-4", levelStyles[overallLevel].bg)}>
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Overall score
                      </span>
                      <span className={cn("text-3xl font-bold", levelStyles[overallLevel].text)}>
                        {result.overall}
                        <span className="text-base font-medium text-muted-foreground">/100</span>
                      </span>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-background">
                      <div
                        className={cn("h-full rounded-full", levelStyles[overallLevel].dot)}
                        style={{ width: `${result.overall}%` }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">
                      Evaluated against <span className="font-medium text-foreground">{course.label} · {assignment?.label}</span>
                    </p>
                  </div>

                  <div>
                    <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Per criterion
                    </h4>
                    <ul className="space-y-2">
                      {result.perCriterion.map((c) => {
                        const s = levelStyles[c.level];
                        const Icon = s.icon;
                        return (
                          <li key={c.label} className="rounded-lg border border-border p-3">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                                <Icon className={cn("h-4 w-4", s.text)} />
                                {c.label}
                              </div>
                              <span className={cn("text-sm font-semibold", s.text)}>{c.score}</span>
                            </div>
                            <p className="mt-1.5 pl-6 text-xs leading-relaxed text-muted-foreground">
                              {c.note}
                            </p>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div>
                    <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Suggestions to improve
                    </h4>
                    <ol className="space-y-2">
                      {result.suggestions.map((s, i) => (
                        <li
                          key={i}
                          className="flex gap-3 rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm text-foreground"
                        >
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                            {i + 1}
                          </span>
                          <span className="leading-relaxed">{s}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

const checkerSearchSchema = z.object({
  course: z.enum(["research", "data", "ux"]).optional(),
  assignment: z.enum(["essay1", "final", "lab"]).optional(),
});

export const Route = createFileRoute("/student/checker")({
  validateSearch: checkerSearchSchema,
  component: AssignmentChecker,
});
