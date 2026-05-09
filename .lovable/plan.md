# Per-course detail page

A real, tabbed course detail experience that replaces the current minimal `/student/courses/:courseId` page, with a clean Supabase schema and seed data.

## Scope clarification

The current routes use `/student/courses` (sidebar item "Courses"), with detail at `/student/courses/$courseId`. To honor "don't break /courses index" while also matching the requested `/courses/RM2010` URL shape, I'll:

- Keep `/student/courses` as the index (unchanged visually, only cards become clickable to the new detail route).
- Add a new top-level route **`/courses/$courseCode`** (e.g. `/courses/RM2010`) for the detail page. The existing `/student/courses/$courseId` detail file is retired.
- Sidebar nav stays unchanged.

If you'd rather have everything live under `/student/courses/$courseCode`, say the word and I'll move it.

## Database

Four new tables with RLS — only `course_grades` is per-user; the rest are world-readable so any signed-in student can browse.

- `courses` — code (PK), title, instructor, ects, semester, description, weeks, current_week, syllabus_url
- `course_materials` — course_code FK, week, type (slides/reading/video/code/dataset), title, url, pages/duration metadata, uploaded_at
- `course_announcements` — course_code, author_id, title, body (markdown), pinned, created_at
- `course_grades` — (course_code, user_id) PK, current_grade numeric, breakdown jsonb (array of { name, weight, score|null, status })

RLS:
- `courses`, `course_materials`, `course_announcements`: anyone authenticated can SELECT.
- `course_announcements` INSERT/UPDATE/DELETE: only the author (auth.uid() = author_id).
- `course_grades`: SELECT/INSERT/UPDATE only when auth.uid() = user_id.

Seed:
- 4 courses (RM2010, DS3050, MK2200, UX1500) with realistic descriptions, instructors, ECTS, current_week 13/20.
- 12–15 materials per course spread over weeks 1–13 (mix of slide decks, papers, videos, notebooks, datasets), plus a couple of upcoming-week placeholders.
- 4–6 announcements per course (1 pinned each), spread over recent days.
- Grades are seeded on first visit by the signed-in student (not at SQL-seed time, since they're per-user) — a small idempotent helper inserts a row with a realistic mocked breakdown if missing.

## New / changed files

```text
supabase/migrations/<ts>_courses_schema.sql        new — schema + RLS + seed data
src/routes/courses.$courseCode.tsx                 new — page shell, tab routing, 404
src/components/course/course-header.tsx            new — back link, eyebrow, title, 4 stat cards
src/components/course/course-tabs.tsx              new — sticky tab bar w/ animated underline
src/components/course/tab-overview.tsx             new
src/components/course/tab-materials.tsx            new — filter pills, search, weekly accordion, file dialog
src/components/course/tab-assignments.tsx          new — wraps existing AssignmentList scoped to course_code
src/components/course/tab-grades.tsx               new — current grade, breakdown, what-if, SVG histogram
src/components/course/tab-announcements.tsx        new — feed + (instructor) post form
src/components/course/tab-team.tsx                 new — your team / open groups / classmates
src/components/course/course-not-found.tsx         new — editorial 404
src/lib/courses.ts                                 new — query hooks (useCourse, useMaterials, …)
src/routes/student.courses.tsx                     edit — wrap each card in <Link to="/courses/$courseCode"> + hover "→ OPEN" hint
src/routes/student.courses.$courseId.tsx           delete — replaced by /courses/$courseCode
src/lib/assignments-store.ts                       edit — expose `getAssignmentsByCourseCode` (map slug ⇆ code)
src/styles.css                                     edit — add `fade-up-stagger` animation if not already present
```

Stack notes:
- Tab state in `?tab=` search param via `validateSearch` (zod), default `overview`. Shareable URL like `/courses/RM2010?tab=materials`.
- Animated underline uses `framer-motion` `layoutId` (already in deps).
- Markdown rendering via `react-markdown` (already in deps from News).
- SVG histogram: ~30-line component, no chart lib.
- Materials open in a Dialog: PDFs in `<iframe>`, videos in `<video>`/youtube embed, datasets/code link out.

## Tab implementation highlights

- **Overview**: 60/40 grid; right column `lg:sticky lg:top-20`. Weekly timeline pulls week titles from materials (groups by week, picks the first item's title, or shows "Reading week" if empty).
- **Materials**: client-side filter by type + fuzzy includes search; current week expanded by default, others collapsed.
- **Assignments**: feeds existing `AssignmentList` filtered by `courseCode → courseId` mapping; same submit dialog and Checker link as before.
- **Grades**: reads/seeds the user's row in `course_grades`. What-if recomputes the weighted sum live; reset clears local-only projection state. Histogram is a deterministic mock (seeded by course code) with a "YOU" marker on the user's grade bucket.
- **Announcements**: list query ordered by pinned desc, then created_at desc. Pinned items get a `border-l-2 border-primary`. If `profile.role === 'teacher'`, show "Post announcement" inline form (title, markdown textarea, pin checkbox); insert via the authenticated browser client.
- **Team**: stub for now — uses mocked teams (5 per course) with JOIN buttons that flip local state. "FIND A TEAM →" links to `/student/team?course=RM2010`.

## Shared UX

- Tab content wrapped in a small `<TabPanel>` that runs a 250ms fade+translate-up on key change, with 40ms stagger for direct children grids via CSS `animation-delay`.
- Sticky tab bar: `sticky top-0 z-10 bg-background/80 backdrop-blur-sm`.
- All numbers `tabular-nums`.
- 404: full-page serif headline + mono caption + back link to `/student/courses`.

## Verification

- Build passes.
- Visit `/student/courses` → click a card → land on `/courses/RM2010?tab=overview`.
- Switch all 6 tabs; refresh on each → state persists via URL.
- As a student account, post-announcement form is hidden; as a teacher, it appears and saves.
- Submit an assignment from the Assignments tab; status flips to "Submitted" (existing flow still works).
- `/courses/NOPE` renders the editorial 404.

Approve and I'll implement.
