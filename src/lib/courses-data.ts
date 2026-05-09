export type CourseFile = {
  id: string;
  name: string;
  type: "pdf" | "slides" | "doc";
  size: string;
  uploaded: string;
  summary: string[];
};

export type Announcement = {
  id: string;
  title: string;
  body: string;
  date: string;
  author: string;
};

export type Course = {
  id: string;
  code: string;
  name: string;
  teacher: string;
  ects: number;
  progress: number;
  color: string;
  description: string;
  files: CourseFile[];
  announcements: Announcement[];
};

export const courses: Course[] = [
  {
    id: "research-methods",
    code: "RM2010",
    name: "Research Methods",
    teacher: "Dr. Jansen",
    ects: 5,
    progress: 65,
    color: "from-sky-100 to-blue-50",
    description: "Foundations of academic research, qualitative and quantitative methods.",
    files: [
      {
        id: "rm-1",
        name: "Lecture 1 — Intro to Research.pdf",
        type: "pdf",
        size: "2.1 MB",
        uploaded: "2 weeks ago",
        summary: [
          "Research = systematic inquiry to build knowledge; differs from casual observation in rigor and reproducibility.",
          "Two main paradigms: positivist (quantitative, measurable) and interpretivist (qualitative, contextual).",
          "Strong research questions are specific, answerable, and grounded in existing literature.",
          "Ethics are non-negotiable: informed consent, anonymity, and honest reporting of results.",
          "Always document your methodology — replicability is the cornerstone of scientific credibility.",
        ],
      },
      {
        id: "rm-2",
        name: "Lecture 2 — Literature Review.pdf",
        type: "pdf",
        size: "1.8 MB",
        uploaded: "10 days ago",
        summary: [
          "A literature review situates your work within the existing body of knowledge.",
          "Use structured databases (Scopus, Web of Science) over generic web search.",
          "Apply inclusion/exclusion criteria up front to avoid cherry-picking sources.",
          "Synthesise — don't summarise: group findings by theme, not by author.",
          "Identify gaps in the literature — these become the justification for your study.",
        ],
      },
      {
        id: "rm-3",
        name: "Slides — Survey Design.pptx",
        type: "slides",
        size: "5.4 MB",
        uploaded: "5 days ago",
        summary: [
          "Surveys measure attitudes, behaviours and demographics at scale.",
          "Avoid leading, double-barrelled, or ambiguous questions.",
          "Likert scales (1–5 or 1–7) are standard for measuring agreement.",
          "Pilot test with a small group before full distribution to catch wording issues.",
          "Sample size matters: aim for n > 100 for inferential statistics.",
        ],
      },
    ],
    announcements: [
      { id: "a1", title: "Guest lecture next Thursday", body: "Prof. Smit (Utrecht University) joins us to discuss mixed-methods research. Attendance recommended.", date: "2 days ago", author: "Dr. Jansen" },
      { id: "a2", title: "Assignment 2 deadline extended", body: "You now have until Sunday 23:59 to submit. Use the extra time to refine your methodology section.", date: "5 days ago", author: "Dr. Jansen" },
    ],
  },
  {
    id: "data-science",
    code: "DS3050",
    name: "Data Science",
    teacher: "Prof. Mulder",
    ects: 6,
    progress: 48,
    color: "from-blue-100 to-indigo-50",
    description: "Hands-on data analysis with Python: pandas, scikit-learn, and visualisation.",
    files: [
      {
        id: "ds-1",
        name: "Lecture 3 — Pandas Essentials.pdf",
        type: "pdf",
        size: "3.2 MB",
        uploaded: "1 week ago",
        summary: [
          "pandas DataFrames are the workhorse of tabular analysis in Python.",
          "Use .loc for label-based indexing and .iloc for positional indexing — never mix them.",
          ".groupby() + .agg() is the most powerful pattern for split-apply-combine workflows.",
          "Handle missing data explicitly with .fillna() or .dropna(); silent NaNs cause silent bugs.",
          "Vectorised operations are 10–100x faster than Python loops over rows.",
        ],
      },
      {
        id: "ds-2",
        name: "Slides — Linear Regression.pptx",
        type: "slides",
        size: "4.7 MB",
        uploaded: "4 days ago",
        summary: [
          "Linear regression models the relationship between predictors and a continuous outcome.",
          "Key assumptions: linearity, independence, homoscedasticity, normal residuals.",
          "R² measures explained variance — but high R² ≠ good model (watch for overfitting).",
          "Always split data into train/test (80/20) before evaluating performance.",
          "Regularisation (Ridge, Lasso) helps when you have many correlated features.",
        ],
      },
      {
        id: "ds-3",
        name: "Lab handout — Classification.docx",
        type: "doc",
        size: "420 KB",
        uploaded: "Yesterday",
        summary: [
          "Classification predicts discrete categories instead of continuous values.",
          "Logistic regression is the simplest baseline — always start here.",
          "Confusion matrix gives more insight than raw accuracy, especially with imbalanced classes.",
          "Precision, recall, and F1 trade off differently — choose based on cost of errors.",
          "Cross-validation gives a more reliable estimate than a single train/test split.",
        ],
      },
    ],
    announcements: [
      { id: "a1", title: "Lab 4 datasets uploaded", body: "Find them in the Materials section. Please download before Thursday's lab.", date: "1 day ago", author: "Prof. Mulder" },
    ],
  },
  {
    id: "marketing-strategy",
    code: "MK2200",
    name: "Marketing Strategy",
    teacher: "Dr. van Dijk",
    ects: 5,
    progress: 80,
    color: "from-cyan-100 to-sky-50",
    description: "Strategic frameworks, segmentation, positioning and brand-building.",
    files: [
      {
        id: "mk-1",
        name: "Lecture 4 — Segmentation & Targeting.pdf",
        type: "pdf",
        size: "2.6 MB",
        uploaded: "1 week ago",
        summary: [
          "Segmentation divides a market into groups with similar needs or behaviours.",
          "Common bases: demographic, geographic, psychographic, behavioural.",
          "Effective segments are measurable, accessible, substantial, and actionable.",
          "Targeting strategies range from undifferentiated (mass) to concentrated (niche).",
          "Positioning = the distinct place your brand occupies in the customer's mind.",
        ],
      },
      {
        id: "mk-2",
        name: "Case Study — Heineken Global Brand.pdf",
        type: "pdf",
        size: "1.4 MB",
        uploaded: "3 days ago",
        summary: [
          "Heineken balances global consistency with local cultural adaptation.",
          "The premium positioning is reinforced through sponsorships (UEFA, F1).",
          "Brand equity is measured through awareness, perceived quality, and loyalty.",
          "Localisation includes packaging, ad creative, and even product variants.",
          "Lessons: protect the core identity, but never ignore local consumer insight.",
        ],
      },
    ],
    announcements: [
      { id: "a1", title: "Group case presentations", body: "Schedule has been posted on the course page. Please confirm your slot by Friday.", date: "3 days ago", author: "Dr. van Dijk" },
      { id: "a2", title: "Welcome to MK2200!", body: "Glad to have you in the course. First reading is chapter 1 of Kotler.", date: "4 weeks ago", author: "Dr. van Dijk" },
    ],
  },
  {
    id: "ux-design",
    code: "UX1500",
    name: "UX Design",
    teacher: "Dr. Bakker",
    ects: 4,
    progress: 55,
    color: "from-indigo-100 to-blue-50",
    description: "User research, prototyping, and designing usable digital experiences.",
    files: [
      {
        id: "ux-1",
        name: "Lecture 2 — User Research Methods.pdf",
        type: "pdf",
        size: "2.9 MB",
        uploaded: "2 weeks ago",
        summary: [
          "User research uncovers needs, behaviours and pain points before design starts.",
          "Qualitative methods (interviews, contextual inquiry) reveal the why.",
          "Quantitative methods (surveys, analytics) reveal the what and how much.",
          "Aim for 5 users per round of usability testing — diminishing returns after that.",
          "Document insights as actionable findings, not raw observations.",
        ],
      },
      {
        id: "ux-2",
        name: "Slides — Prototyping in Figma.pptx",
        type: "slides",
        size: "6.1 MB",
        uploaded: "1 week ago",
        summary: [
          "Low-fidelity prototypes test concepts and flow; high-fidelity test interactions.",
          "Components and auto-layout in Figma keep prototypes maintainable at scale.",
          "Always prototype the smallest meaningful flow — don't design the whole app.",
          "Interactive prototypes uncover usability issues that static mockups hide.",
          "Iterate quickly: 3 small rounds beat 1 perfect round.",
        ],
      },
      {
        id: "ux-3",
        name: "Reading — Nielsen's 10 Heuristics.pdf",
        type: "pdf",
        size: "780 KB",
        uploaded: "3 days ago",
        summary: [
          "Visibility of system status: keep users informed about what's going on.",
          "Match between system and the real world: use familiar language and concepts.",
          "User control and freedom: provide undo, redo, and easy exits.",
          "Consistency and standards: follow platform conventions.",
          "Error prevention is better than good error messages.",
        ],
      },
    ],
    announcements: [
      { id: "a1", title: "Final project briefing", body: "Brief has been posted. Teams of 3–4. Topics due next Monday.", date: "Yesterday", author: "Dr. Bakker" },
    ],
  },
];

export const getCourse = (id: string) => courses.find((c) => c.id === id);
