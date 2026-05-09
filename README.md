# Zenn

Zenn is a student platform built as an alternative to Canvas, extending the standard study environment with features students actually want.

Built during the **KICKOFF Eindhoven** hackathon, powered by [Lovable](https://lovable.dev).

## Features

| Area | What it does |
|---|---|
| **Courses** | Browse enrolled courses, view materials, track weekly to-dos and upcoming deadlines |
| **Schedule** | Weekly and day-view timetable; teachers can edit their own schedule |
| **Assignments** | Deadline tracker and submission checker |
| **Campus Map** | Interactive map of the university campus |
| **Marketplace** | Buy, sell, and save second-hand listings; message sellers in-thread |
| **Communities** | Leisure groups with a news/post feed |
| **News** | Campus-wide announcements and articles |
| **Notes** | Personal note-taking space |
| **Teacher panel** | Course management, material uploads, and submission review |

## Tech stack

- **Frontend** — React 19, TanStack Router, Tailwind CSS v4, shadcn/ui
- **Backend / Auth** — Supabase
- **Deployment** — Cloudflare Workers (via Wrangler)
- **Build tool** — Vite

## Getting started

```bash
bun install
bun dev
```

Requires a Supabase project. Copy `.env.example` to `.env.local` and fill in your `SUPABASE_URL` and `SUPABASE_ANON_KEY`.

## Authors

- [mtvlgnv](https://github.com/mtvlgnv)
- [Gia Hy Mai](https://github.com/giahy26) — fellow CS student and co-author
