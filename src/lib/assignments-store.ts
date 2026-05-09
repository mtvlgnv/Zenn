import { useSyncExternalStore } from "react";

export type AssignmentDef = {
  id: string;
  courseId: string;
  courseLabel: string;
  title: string;
  description: string;
  rubric: string[];
  dueAt: string; // ISO
  // Maps to /student/checker rubric ids
  checkerCourseId: "research" | "data" | "ux";
  checkerAssignmentId: "essay1" | "final" | "lab";
};

// Pre-seeded assignments per course. Dates are relative to "now" at module load.
const day = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  d.setHours(23, 59, 0, 0);
  return d.toISOString();
};

export const ASSIGNMENTS: AssignmentDef[] = [
  // Research Methods
  {
    id: "rm-essay-1",
    courseId: "research-methods",
    courseLabel: "Research Methods",
    title: "Essay 1 — Research Question",
    description:
      "Formulate a research question grounded in the literature you reviewed in week 2. Justify its relevance and outline a feasible methodology in 1500–2000 words.",
    rubric: [
      "Clear, focused research question",
      "Literature-grounded justification with at least 6 sources",
      "Feasible methodology (sampling, instruments, analysis)",
      "Ethical considerations addressed",
      "Academic writing & references (APA 7)",
    ],
    dueAt: day(2),
    checkerCourseId: "research",
    checkerAssignmentId: "essay1",
  },
  {
    id: "rm-lab-1",
    courseId: "research-methods",
    courseLabel: "Research Methods",
    title: "Lab Report — Survey Pilot",
    description:
      "Run the pilot survey from Lecture 3 with at least 10 participants and report on the results, item reliability, and recommendations.",
    rubric: [
      "Clear methodology section",
      "Cronbach's α reported and interpreted",
      "Visualised results (≥ 2 charts with captions)",
      "Reflection on pilot limitations",
    ],
    dueAt: day(6),
    checkerCourseId: "research",
    checkerAssignmentId: "lab",
  },
  // Data Science
  {
    id: "ds-lab-1",
    courseId: "data-science",
    courseLabel: "Data Science",
    title: "Lab Report — EDA Notebook",
    description:
      "Submit a Jupyter notebook performing exploratory data analysis on the provided dataset. Include cleaning steps, at least 3 visualisations and a short conclusion.",
    rubric: [
      "Notebook runs top-to-bottom without errors",
      "Cleaning & missing-value strategy explained",
      "≥ 3 well-labelled visualisations",
      "Insightful one-paragraph conclusion",
    ],
    dueAt: day(1),
    checkerCourseId: "data",
    checkerAssignmentId: "lab",
  },
  {
    id: "ds-final-1",
    courseId: "data-science",
    courseLabel: "Data Science",
    title: "Final Project — Predictive Model",
    description:
      "Build and evaluate a predictive model on a dataset of your choice. Submit code + 5-page report comparing at least two algorithms.",
    rubric: [
      "Justified problem framing",
      "Two or more models compared on a fair metric",
      "Train/validation/test split documented",
      "Reproducible code (seed, requirements file)",
      "Discussion of limitations",
    ],
    dueAt: day(12),
    checkerCourseId: "data",
    checkerAssignmentId: "final",
  },
  // UX Design
  {
    id: "ux-essay-1",
    courseId: "ux-design",
    courseLabel: "UX Design",
    title: "Essay 1 — Design Critique",
    description:
      "Critique an existing digital product using Nielsen's heuristics. 1200 words + annotated screenshots.",
    rubric: [
      "Each heuristic addressed",
      "Annotated screenshots support claims",
      "Severity rated for each issue",
      "Concrete redesign suggestions",
    ],
    dueAt: day(4),
    checkerCourseId: "ux",
    checkerAssignmentId: "essay1",
  },
  {
    id: "ux-final-1",
    courseId: "ux-design",
    courseLabel: "UX Design",
    title: "Final Project — Prototype + Test",
    description:
      "Deliver an interactive Figma prototype, usability-test it with 5 users and submit a report with findings and iterations.",
    rubric: [
      "Personas & core user need defined",
      "Wireframes for the core flow (≥ 3 screens)",
      "Usability test with metrics (success rate, time-on-task, SUS)",
      "Before/after iteration evidence",
      "Reflection",
    ],
    dueAt: day(10),
    checkerCourseId: "ux",
    checkerAssignmentId: "final",
  },
  // Marketing — falls back to generic checker rubric
  {
    id: "mk-essay-1",
    courseId: "marketing-strategy",
    courseLabel: "Marketing Strategy",
    title: "Essay 1 — Brand Positioning",
    description:
      "Pick a Dutch SME and write a 1500-word brand positioning analysis using the STP framework.",
    rubric: [
      "Segmentation justified with data",
      "Target persona described",
      "Positioning statement (clear, specific)",
      "Competitor map included",
    ],
    dueAt: day(8),
    checkerCourseId: "research",
    checkerAssignmentId: "essay1",
  },
];

export function getAssignmentsForCourse(courseId: string): AssignmentDef[] {
  return ASSIGNMENTS.filter((a) => a.courseId === courseId);
}

// Map TU/e course codes to internal slug ids used by the seeded assignments.
const CODE_TO_SLUG: Record<string, string> = {
  RM2010: "research-methods",
  DS3050: "data-science",
  MK2200: "marketing-strategy",
  UX1500: "ux-design",
};

export function getAssignmentsForCourseCode(code: string): AssignmentDef[] {
  const slug = CODE_TO_SLUG[code];
  if (!slug) return [];
  return ASSIGNMENTS.filter((a) => a.courseId === slug);
}

export function getAssignment(id: string): AssignmentDef | undefined {
  return ASSIGNMENTS.find((a) => a.id === id);
}

// ---------- Submissions store (localStorage, per-user) ----------

export type Submission = {
  assignmentId: string;
  userId: string;
  studentName: string;
  fileName: string | null;
  note: string;
  submittedAt: string; // ISO
  status: "submitted" | "graded";
  score: number | null;
  feedback: string | null;
  gradedAt: string | null;
};

const STORAGE_KEY = "campster.submissions.v1";

const listeners = new Set<() => void>();
let cache: Submission[] | null = null;

function read(): Submission[] {
  if (cache) return cache;
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    cache = raw ? (JSON.parse(raw) as Submission[]) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(next: Submission[]) {
  cache = next;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  listeners.forEach((l) => l());
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

const EMPTY: Submission[] = [];
const getSnapshot = () => read();
const getServerSnapshot = () => EMPTY;

export function useSubmissions(): Submission[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function findSubmission(
  assignmentId: string,
  userId: string,
): Submission | undefined {
  return read().find((s) => s.assignmentId === assignmentId && s.userId === userId);
}

export function submitAssignment(input: {
  assignmentId: string;
  userId: string;
  studentName: string;
  fileName: string | null;
  note: string;
}) {
  const existing = read();
  const idx = existing.findIndex(
    (s) => s.assignmentId === input.assignmentId && s.userId === input.userId,
  );
  const newSub: Submission = {
    ...input,
    submittedAt: new Date().toISOString(),
    status: "submitted",
    score: null,
    feedback: null,
    gradedAt: null,
  };
  const next =
    idx >= 0
      ? existing.map((s, i) => (i === idx ? { ...newSub } : s))
      : [...existing, newSub];
  write(next);
}

export function gradeSubmission(input: {
  assignmentId: string;
  userId: string;
  score: number;
  feedback: string;
}) {
  const next = read().map((s) =>
    s.assignmentId === input.assignmentId && s.userId === input.userId
      ? {
          ...s,
          status: "graded" as const,
          score: input.score,
          feedback: input.feedback,
          gradedAt: new Date().toISOString(),
        }
      : s,
  );
  write(next);
}

// ---------- Date / urgency helpers ----------

export type Urgency = "overdue" | "urgent" | "soon" | "later";

export function urgencyFor(dueIso: string): Urgency {
  const due = new Date(dueIso).getTime();
  const now = Date.now();
  const diffDays = (due - now) / 86_400_000;
  if (diffDays < 0) return "overdue";
  if (diffDays < 3) return "urgent";
  if (diffDays < 7) return "soon";
  return "later";
}

export const URGENCY_STYLE: Record<
  Urgency,
  { dot: string; text: string; label: string }
> = {
  overdue: { dot: "bg-red-500", text: "text-red-700 dark:text-red-400", label: "Overdue" },
  urgent: { dot: "bg-red-500", text: "text-red-700 dark:text-red-400", label: "Due soon" },
  soon: { dot: "bg-amber-500", text: "text-amber-700 dark:text-amber-400", label: "This week" },
  later: { dot: "bg-emerald-500", text: "text-emerald-700 dark:text-emerald-400", label: "Upcoming" },
};

export function formatDue(dueIso: string): string {
  const d = new Date(dueIso);
  return d.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}
