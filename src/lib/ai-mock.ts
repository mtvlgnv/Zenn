// Lightweight mock "AI" content generators.
// Deterministic based on input strings so output is stable across renders.

import type { CourseMaterial } from "@/lib/courses";

export type MaterialSummary = {
  bullets: string[];
  keyTerms: string[];
};

const TOPIC_LIBRARY: Array<{
  match: RegExp;
  topic: string;
  bullets: string[];
  terms: string[];
}> = [
  {
    match: /recursion|recursive/i,
    topic: "Recursion",
    bullets: [
      "Defines recursion as a function that calls itself with a smaller version of the same problem.",
      "Walks through the role of the base case in preventing infinite recursion.",
      "Compares recursive vs. iterative implementations of factorial and Fibonacci.",
      "Introduces the call stack and how each recursive call adds a new frame.",
      "Closes with common pitfalls: missing base cases, redundant work, and stack overflow.",
    ],
    terms: ["Base case", "Call stack", "Tail recursion", "Memoization", "Divide & conquer"],
  },
  {
    match: /research question|methodolog|literature/i,
    topic: "Research design",
    bullets: [
      "Frames a strong research question as specific, answerable, and theoretically grounded.",
      "Distinguishes between exploratory, descriptive, and explanatory research goals.",
      "Reviews how to translate a question into operational variables and hypotheses.",
      "Highlights the role of a literature review in positioning your contribution.",
      "Ends with criteria peers will use to evaluate your proposal.",
    ],
    terms: ["Hypothesis", "Operationalization", "Validity", "Sampling", "Literature gap"],
  },
  {
    match: /survey|sampling/i,
    topic: "Survey design",
    bullets: [
      "Reviews when surveys are the right instrument vs. interviews or experiments.",
      "Covers question wording: avoiding double-barreled, leading, and biased items.",
      "Compares probability and non-probability sampling and their trade-offs.",
      "Demonstrates pilot testing and iterating on a draft questionnaire.",
      "Discusses response rates, non-response bias, and ethical consent.",
    ],
    terms: ["Likert scale", "Probability sample", "Pilot test", "Response bias", "Informed consent"],
  },
  {
    match: /regression|linear model|statistic/i,
    topic: "Regression",
    bullets: [
      "Introduces ordinary least squares as fitting a line that minimizes squared error.",
      "Interprets coefficients, intercept, and R² for a simple regression.",
      "Extends to multiple regression and the meaning of 'controlling for' variables.",
      "Reviews assumptions: linearity, independence, homoscedasticity, normality of errors.",
      "Shows residual plots as the first diagnostic tool for any fitted model.",
    ],
    terms: ["OLS", "Residuals", "R²", "Multicollinearity", "Heteroscedasticity"],
  },
  {
    match: /eda|exploratory|data cleaning|notebook/i,
    topic: "Exploratory data analysis",
    bullets: [
      "Frames EDA as a loop of question → visualize → refine before any modelling.",
      "Walks through profiling a dataset: dtypes, missingness, ranges, outliers.",
      "Demonstrates univariate and bivariate plots for spotting structure.",
      "Discusses when to impute, drop, or flag missing values.",
      "Closes with how EDA findings shape feature engineering choices later.",
    ],
    terms: ["Missingness", "Outlier", "Distribution", "Imputation", "Feature"],
  },
  {
    match: /brand|positioning|marketing/i,
    topic: "Brand positioning",
    bullets: [
      "Defines positioning as the distinct space a brand occupies in the customer's mind.",
      "Maps competitors on a 2x2 to find under-served positions.",
      "Walks through writing a positioning statement: target, frame, benefit, reason-to-believe.",
      "Uses Tony's Chocolonely as a worked example of values-led positioning.",
      "Discusses how positioning ripples into pricing, channel, and creative choices.",
    ],
    terms: ["Positioning statement", "Perceptual map", "Differentiation", "Reason to believe", "Brand equity"],
  },
  {
    match: /pricing/i,
    topic: "Pricing strategy",
    bullets: [
      "Compares cost-plus, value-based, and competitor-based pricing approaches.",
      "Introduces price elasticity and how to estimate it from limited data.",
      "Reviews psychological pricing and reference price effects.",
      "Discusses dynamic pricing and ethical guardrails.",
      "Frames pricing as a strategic, not purely tactical, decision.",
    ],
    terms: ["Price elasticity", "Willingness to pay", "Anchoring", "Margin", "Reference price"],
  },
  {
    match: /heuristic|usability|nielsen/i,
    topic: "Heuristic evaluation",
    bullets: [
      "Introduces Nielsen's 10 usability heuristics as a quick expert review tool.",
      "Walks through running an evaluation independently, then merging findings.",
      "Demonstrates how to score severity vs. frequency for prioritization.",
      "Contrasts heuristic evaluation with full usability testing.",
      "Ends with how to write a finding so engineers can act on it.",
    ],
    terms: ["Heuristic", "Severity rating", "Affordance", "Mental model", "Cognitive load"],
  },
  {
    match: /persona|user research|interview/i,
    topic: "User research",
    bullets: [
      "Frames personas as evidence-based archetypes, not stock photos.",
      "Walks through planning and running a semi-structured interview.",
      "Reviews note-taking, affinity mapping, and synthesizing patterns.",
      "Distinguishes goals, behaviors, and pain points in a persona artifact.",
      "Discusses how personas should drive specific design decisions.",
    ],
    terms: ["Persona", "Affinity map", "Pain point", "Jobs-to-be-done", "Synthesis"],
  },
  {
    match: /wireframe|prototyp/i,
    topic: "Wireframing & prototyping",
    bullets: [
      "Distinguishes lo-fi sketches, wireframes, and high-fi prototypes by intent.",
      "Shows when fidelity helps (testing flow) vs. hurts (premature visual debate).",
      "Walks through iterating on layout based on testing feedback.",
      "Reviews component-based thinking for scalable design files.",
      "Closes with handoff: what engineers need from your prototype.",
    ],
    terms: ["Fidelity", "Component", "Flow", "Hand-off", "Iteration"],
  },
];

const FALLBACK_TERMS = ["Concept", "Framework", "Example", "Application", "Critique"];

function topicFromTitle(title: string) {
  for (const entry of TOPIC_LIBRARY) {
    if (entry.match.test(title)) return entry;
  }
  return null;
}

export function summarizeMaterial(material: CourseMaterial): MaterialSummary {
  const match = topicFromTitle(material.title);
  if (match) {
    return { bullets: match.bullets, keyTerms: match.terms };
  }
  // Generic fallback that still references the title.
  return {
    bullets: [
      `Introduces the core problem motivating "${material.title}" and why it matters in this course.`,
      "Walks through the key definitions students should leave the lecture able to recall.",
      "Presents the main framework with one worked example and one short counter-example.",
      "Connects the concept to last week's material and previews next week's extension.",
      "Closes with a small set of practice questions to attempt before the tutorial.",
    ],
    keyTerms: FALLBACK_TERMS,
  };
}

// ---------- Weekly to-do generator ----------

export type WeeklyTodo = {
  topic: string;
  topicSource: string; // material title used to derive topic
  actions: string[];
};

type WeeklyContext = {
  courseTitle: string;
  courseCode: string;
  latestMaterial: CourseMaterial | null;
  nextAssignment: { title: string; dueAt: string } | null;
};

export function generateWeeklyTodo(ctx: WeeklyContext): WeeklyTodo {
  const latest = ctx.latestMaterial;
  const summary = latest ? summarizeMaterial(latest) : null;
  const topic = summary
    ? topicFromTitle(latest!.title)?.topic ?? latest!.title
    : ctx.courseTitle;
  const topicSource = latest?.title ?? "course outline";

  const actions: string[] = [];

  if (latest) {
    const verb = latest.type === "video" ? "Watch" : latest.type === "reading" ? "Read" : "Skim";
    actions.push(`${verb} "${latest.title}" before Thursday's session.`);
  }

  if (ctx.nextAssignment) {
    const due = new Date(ctx.nextAssignment.dueAt);
    const days = Math.ceil((due.getTime() - Date.now()) / 86_400_000);
    const when =
      days <= 0
        ? "due today"
        : days === 1
          ? "due tomorrow"
          : days <= 7
            ? `due ${due.toLocaleDateString("en-GB", { weekday: "long" })}`
            : `due ${due.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`;
    actions.push(`${ctx.nextAssignment.title} — ${when}. Start a draft early.`);
  }

  if (topic && topic !== ctx.courseTitle) {
    actions.push(`Bring questions about ${topic.toLowerCase()} to the tutorial.`);
  } else {
    actions.push("Note one question from the readings to raise in the tutorial.");
  }

  return { topic, topicSource, actions: actions.slice(0, 3) };
}
