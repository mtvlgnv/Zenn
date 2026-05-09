import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { ZennMark } from "@/components/zenn-mark";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Zenn — University Super App for Dutch Students" },
      { name: "description", content: "Zenn brings courses, teams, campus and deadlines into one app for Dutch university life." },
      { property: "og:title", content: "Zenn — University Super App" },
      { property: "og:description", content: "All your university essentials in one place." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto w-full max-w-5xl px-6 py-10 sm:py-16">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ZennMark size={36} className="text-foreground" />
            <span className="font-serif text-xl italic text-foreground">Zenn</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground sm:block">
              Built for Dutch university life
            </span>
            <ThemeToggle />
          </div>
        </header>

        <div className="mt-16 max-w-3xl sm:mt-24">
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-muted-foreground">
            // EST. 2026 · UNIVERSITY SUPER APP
          </p>
          <h1 className="mt-5 font-serif text-5xl font-semibold tracking-tight text-foreground sm:text-7xl">
            Make your uni life better.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Classes, clubs, friends, housing, the marketplace, and everything in between —
            your whole uni life in one calm, editorial workspace. Choose how you'd like to continue.
          </p>
        </div>

      </div>

      {/* Full-bleed cinematic plate */}
      <section className="relative left-1/2 right-1/2 -mx-[50vw] w-screen py-12 sm:py-20">
        <figure className="border-y border-foreground/15 relative overflow-hidden">
          <div className="relative aspect-[4/3] sm:aspect-[16/9] lg:aspect-[21/9] overflow-hidden">
            <img
              src="/atlas-campus.jpg"
              alt="Atlas building at TU/e campus, Eindhoven, with flags in the foreground"
              className="atlas-plate h-full w-full object-cover"
              style={{
                objectPosition: "center 60%",
                filter: "contrast(1.05) saturate(0.92) brightness(0.98)",
              }}
              loading="eager"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background/20 via-transparent to-background/30" />

          </div>
        </figure>
        <figcaption className="atlas-caption grid grid-cols-3 border-b border-border font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          <span className="px-6 py-3">// PLATE 01</span>
          <span className="border-l border-border px-6 py-3 text-center">ATLAS · TU/E CAMPUS · EINDHOVEN</span>
          <span className="border-l border-border px-6 py-3 text-right">51.4486° N, 5.4901° E</span>
        </figcaption>
      </section>

      <div className="mx-auto w-full max-w-5xl px-6">
        <div className="grid gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-2">
          <RoleCard
            to="/register"
            search={{ role: "student" }}
            label="01"
            title="I'm a Student"
            desc="Track courses, join teams, find your way around campus, and stay on top of deadlines."
          />
          <RoleCard
            to="/register"
            search={{ role: "teacher" }}
            label="02"
            title="I'm a Teacher"
            desc="Manage your courses, share materials, post announcements, and review submissions."
          />
        </div>

        <p className="mt-auto pt-16 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          // Already have an account?{" "}
          <Link to="/login" className="underline hover:text-foreground">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

function RoleCard({
  to,
  search,
  label,
  title,
  desc,
}: {
  to: string;
  search?: Record<string, string>;
  label: string;
  title: string;
  desc: string;
}) {
  return (
    <Link
      to={to}
      search={search as never}
      className="group relative flex flex-col gap-4 bg-card p-8 transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/20 before:absolute before:left-0 before:top-0 before:h-full before:w-0 before:bg-primary before:transition-all before:duration-200 hover:before:w-[3px] sm:p-10"
    >
      <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
        {label}
      </span>
      <h2 className="font-serif text-3xl font-semibold tracking-tight text-foreground">
        {title}
      </h2>
      <p className="text-sm leading-relaxed text-muted-foreground">{desc}</p>
      <span className="mt-2 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-foreground">
        Continue
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" strokeWidth={1.5} />
      </span>
    </Link>
  );
}
