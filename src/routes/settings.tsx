import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import {
  ArrowRight,
  Check,
  Download,
  Github,
  GraduationCap,
  Mail,
  Monitor,
  Moon,
  Sun,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell, PageHeader } from "@/components/app-shell";
import { dailyNavItems, studentNavItems, teacherNavItems, studentNavGroups, teacherNavGroups } from "@/lib/nav-items";
import { AuthGuard } from "@/components/auth-guard";
import { UserAvatar } from "@/components/user-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/integrations/supabase/client";
import {
  fetchNotificationPrefs,
  fetchPrivacyPrefs,
  updateNotificationPrefs,
  updatePrivacyPrefs,
  updateProfile,
  type PrefsRecord,
} from "@/lib/profile-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/settings")({
  component: SettingsPageWrapper,
});

function SettingsPageWrapper() {
  return (
    <AuthGuard>
      <SettingsShell />
    </AuthGuard>
  );
}

function SettingsShell() {
  const { profile } = useAuth();
  const isTeacher = profile?.role === "teacher";
  return (
    <AppShell
      brandSubtitle={isTeacher ? "Teacher dashboard" : "Student dashboard"}
      groupLabel={isTeacher ? "Teacher" : "Student"}
      items={isTeacher ? teacherNavItems : studentNavItems}
      groups={isTeacher ? teacherNavGroups : studentNavGroups}
      topItems={dailyNavItems}
    >
      <SettingsPage />
    </AppShell>
  );
}

// ─────────────────────────────────────────────── constants ─────────────

const SECTIONS = [
  { id: "account", label: "ACCOUNT", num: "01" },
  { id: "appearance", label: "APPEARANCE", num: "02" },
  { id: "notifications", label: "NOTIFICATIONS", num: "03" },
  { id: "language", label: "LANGUAGE & REGION", num: "04" },
  { id: "privacy", label: "PRIVACY", num: "05" },
  { id: "data", label: "DATA", num: "06" },
  { id: "danger", label: "DANGER ZONE", num: "07" },
] as const;

const ACCENTS = [
  { id: "orange", label: "Burnt Orange", hsl: "82 75% 60%" },
  { id: "blue", label: "Ink Blue", hsl: "225 60% 50%" },
  { id: "forest", label: "Forest", hsl: "145 45% 35%" },
  { id: "plum", label: "Plum", hsl: "300 35% 40%" },
  { id: "slate", label: "Slate", hsl: "215 20% 40%" },
  { id: "crimson", label: "Crimson", hsl: "350 70% 45%" },
] as const;

type AccentId = typeof ACCENTS[number]["id"];

const NOTIF_CATEGORIES: { key: string; label: string }[] = [
  { key: "new_article_followed", label: "New article from publishers I follow" },
  { key: "new_event_followed", label: "New event from publishers I follow" },
  { key: "assignment_due_48h", label: "Assignment due in 48 hours" },
  { key: "assignment_due_24h", label: "Assignment due in 24 hours" },
  { key: "grade_posted", label: "Grade posted" },
  { key: "announcement", label: "New announcement in my courses" },
  { key: "team_invite", label: "Team invitations" },
  { key: "direct_message", label: "Direct messages" },
  { key: "weekly_digest", label: "Weekly digest (Sunday evening)" },
];

const COMMON_TZ = [
  "Europe/Amsterdam",
  "Europe/London",
  "Europe/Berlin",
  "Europe/Paris",
  "Europe/Madrid",
  "Europe/Moscow",
];

const LANGS = [
  { v: "en", label: "English" },
  { v: "nl", label: "Nederlands" },
  { v: "de", label: "Deutsch" },
  { v: "es", label: "Español" },
  { v: "ru", label: "Русский" },
  { v: "zh", label: "中文" },
];

// ─────────────────────────────────────────────── apply helpers ─────────

function applyTheme(t: "system" | "light" | "dark") {
  const root = document.documentElement;
  const dark =
    t === "dark" || (t === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  root.classList.toggle("dark", dark);
}

function applyAccent(id: AccentId) {
  const a = ACCENTS.find((x) => x.id === id);
  if (!a) return;
  const root = document.documentElement;
  root.style.setProperty("--primary", `hsl(${a.hsl})`);
  root.style.setProperty("--accent", `hsl(${a.hsl})`);
}

function applyDensity(d: "comfortable" | "compact") {
  document.documentElement.setAttribute("data-density", d);
}

function applyFontScale(pct: number) {
  document.documentElement.style.fontSize = `${(pct * 16) / 100}px`;
}

function applyReduceMotion(on: boolean) {
  if (on) document.documentElement.setAttribute("data-reduce-motion", "true");
  else document.documentElement.removeAttribute("data-reduce-motion");
}

// ─────────────────────────────────────────────── shared building blocks

function SectionHeader({ num, title, subtitle }: { num: string; title: string; subtitle?: string }) {
  return (
    <div className="mb-6">
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
        {`// ${num} — ${title.toUpperCase()}`}
      </p>
      <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-foreground">
        {title}.
      </h2>
      {subtitle && <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>}
    </div>
  );
}

function Row({
  label,
  hint,
  children,
  saved,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  saved?: boolean;
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-border py-5 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
      <div className="min-w-0 sm:max-w-xs">
        <p className="font-sans text-sm font-medium text-foreground">{label}</p>
        {hint && <p className="mt-1 font-sans text-sm text-muted-foreground">{hint}</p>}
      </div>
      <div className="flex items-center gap-2 sm:flex-shrink-0">
        {children}
        <SavedPing visible={!!saved} />
      </div>
    </div>
  );
}

function SavedPing({ visible }: { visible: boolean }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.span
          initial={{ opacity: 0, x: -4 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary"
        >
          ✓ Saved
        </motion.span>
      )}
    </AnimatePresence>
  );
}

function MonoLink({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.2em] text-primary transition-colors hover:text-foreground"
    >
      {children}
    </button>
  );
}

// ─────────────────────────────────────────────── page ─────────────

function SettingsPage() {
  const { user, profile, signOut, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [active, setActive] = useState<string>("account");

  // Appearance state
  const [theme, setTheme] = useState<"system" | "light" | "dark">("system");
  const [accent, setAccent] = useState<AccentId>("orange");
  const [density, setDensity] = useState<"comfortable" | "compact">("comfortable");
  const [fontScale, setFontScale] = useState(100);
  const [reduceMotion, setReduceMotion] = useState(false);

  // Prefs
  const [notif, setNotif] = useState<PrefsRecord>({});
  const [privacy, setPrivacy] = useState<PrefsRecord>({});
  const [savedKey, setSavedKey] = useState<string | null>(null);
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Dialog state
  const [emailOpen, setEmailOpen] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  // Hydrate from localStorage on mount
  useEffect(() => {
    setTheme(((localStorage.getItem("theme") as "system" | "light" | "dark") ?? "system"));
    setAccent(((localStorage.getItem("accent") as AccentId) ?? "orange"));
    setDensity(((localStorage.getItem("density") as "comfortable" | "compact") ?? "comfortable"));
    const fs = parseFloat(localStorage.getItem("fontScale") ?? "100");
    setFontScale(Number.isFinite(fs) ? fs : 100);
    setReduceMotion(localStorage.getItem("reduceMotion") === "true");
  }, []);

  // System theme listener
  useEffect(() => {
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => applyTheme("system");
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [theme]);

  // Load prefs
  useEffect(() => {
    if (!user) return;
    fetchNotificationPrefs(user.id).then(setNotif).catch(() => {});
    fetchPrivacyPrefs(user.id).then(setPrivacy).catch(() => {});
  }, [user]);

  // IntersectionObserver for active section
  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  function flashSaved(key: string) {
    setSavedKey(key);
    if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    savedTimerRef.current = setTimeout(() => setSavedKey(null), 2000);
  }

  // ────── Notification update (debounced 400ms)
  const notifTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  function updateNotif(key: string, value: unknown) {
    const next = { ...notif, [key]: value };
    setNotif(next);
    if (notifTimerRef.current) clearTimeout(notifTimerRef.current);
    notifTimerRef.current = setTimeout(async () => {
      if (!user) return;
      try {
        await updateNotificationPrefs(user.id, next);
        flashSaved(`notif:${key}`);
      } catch (e) {
        toast.error("Couldn't save notification preference");
      }
    }, 400);
  }

  // ────── Privacy update (debounced 400ms)
  const privTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  function updatePriv(key: string, value: unknown) {
    const next = { ...privacy, [key]: value };
    setPrivacy(next);
    if (privTimerRef.current) clearTimeout(privTimerRef.current);
    privTimerRef.current = setTimeout(async () => {
      if (!user) return;
      try {
        await updatePrivacyPrefs(user.id, next);
        flashSaved(`priv:${key}`);
      } catch {
        toast.error("Couldn't save privacy preference");
      }
    }, 400);
  }

  // ────── Profile (locale/region) update (debounced 400ms)
  const profileTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  function updateProfileField<K extends string>(key: K, value: unknown) {
    if (!user) return;
    if (profileTimerRef.current) clearTimeout(profileTimerRef.current);
    profileTimerRef.current = setTimeout(async () => {
      try {
        await updateProfile(user.id, { [key]: value } as never);
        await refreshProfile();
        flashSaved(`profile:${key}`);
      } catch {
        toast.error("Couldn't save preference");
      }
    }, 400);
  }

  if (!user || !profile) {
    return (
      <p className="font-mono text-xs uppercase text-muted-foreground">Loading…</p>
    );
  }

  const profileHref = profile.role === "teacher" ? "/teacher/profile" : "/student/profile";

  return (
    <MotionConfig reducedMotion={reduceMotion ? "always" : "never"}>
      <PageHeader
        eyebrow="// PREFERENCES"
        title="Settings."
        subtitle="Make Zenn feel like yours. Changes save automatically."
      />

      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-12 md:grid-cols-[240px_1fr]">
        {/* ───────────── Sidebar / mobile tab strip ───────────── */}
        <aside className="md:sticky md:top-24 md:self-start">
          <nav
            className={cn(
              "flex gap-1 overflow-x-auto pb-2 md:flex-col md:gap-0 md:overflow-visible md:pb-0",
            )}
          >
            {SECTIONS.map((s) => {
              const isActive = active === s.id;
              return (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className={cn(
                    "shrink-0 whitespace-nowrap border-l-2 px-3 py-2 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors",
                    isActive
                      ? "border-primary text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  {s.label}
                </a>
              );
            })}
          </nav>
        </aside>

        {/* ───────────── Content ───────────── */}
        <div className="max-w-2xl tabular-nums">
          {/* ACCOUNT */}
          <SettingsSection id="account" delay={0}>
            <SectionHeader
              num="01"
              title="Account"
              subtitle="Your identity on Zenn. Profile content lives on your profile page."
            />

            <Row
              label="Profile"
              hint="Photo, bio, skills, programme — all on your profile page."
            >
              <div className="flex items-center gap-3">
                <UserAvatar name={profile.full_name ?? user.email ?? ""} src={profile.avatar_url} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">
                    {profile.full_name ?? "—"}
                  </p>
                  <span className="inline-flex items-center rounded-sm border border-border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                    {profile.role}
                  </span>
                </div>
                <Link
                  to={profileHref}
                  className="ml-3 inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.2em] text-primary hover:text-foreground"
                >
                  Edit profile <ArrowRight className="h-3 w-3" strokeWidth={1.5} />
                </Link>
              </div>
            </Row>

            <Row label="Email" hint="Used for sign-in and notifications.">
              <div className="flex flex-col items-end gap-1">
                <span className="font-mono text-xs text-foreground">{user.email}</span>
                <MonoLink onClick={() => setEmailOpen(true)}>
                  Change email →
                </MonoLink>
              </div>
            </Row>

            <Row label="Password" hint="Use a unique password — at least 12 characters.">
              <MonoLink onClick={() => setPwOpen(true)}>Change password →</MonoLink>
            </Row>

            <Row label="University" hint="Your home institution.">
              <div className="flex flex-col items-end gap-1">
                <span className="font-mono text-xs text-foreground">
                  {profile.university ?? "TU/e"}
                </span>
                <MonoLink
                  onClick={() =>
                    toast.info(
                      "Coming soon — Zenn will support more universities later this year.",
                    )
                  }
                >
                  Switch institution →
                </MonoLink>
              </div>
            </Row>
          </SettingsSection>

          {/* APPEARANCE */}
          <SettingsSection id="appearance" delay={0.08}>
            <SectionHeader
              num="02"
              title="Appearance"
              subtitle="Tune the look without leaving the page."
            />

            {/* Theme */}
            <Row label="Theme" hint="Light, dark, or follow your OS.">
              <div className="flex gap-2">
                {(["system", "light", "dark"] as const).map((t) => {
                  const Icon = t === "system" ? Monitor : t === "light" ? Sun : Moon;
                  const isActive = theme === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        setTheme(t);
                        localStorage.setItem("theme", t);
                        applyTheme(t);
                        flashSaved("appearance:theme");
                      }}
                      className={cn(
                        "flex h-16 w-20 flex-col items-center justify-center gap-1 rounded-sm border transition-all",
                        isActive
                          ? "border-foreground/40 bg-secondary"
                          : "border-border text-muted-foreground hover:border-foreground/20",
                      )}
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.5} />
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
                        {t}
                      </span>
                    </button>
                  );
                })}
                <SavedPing visible={savedKey === "appearance:theme"} />
              </div>
            </Row>

            {/* Accent */}
            <Row label="Accent color" hint="Used across links, focus rings, and highlights.">
              <div className="flex items-center gap-2">
                {ACCENTS.map((a) => {
                  const isActive = accent === a.id;
                  return (
                    <button
                      key={a.id}
                      type="button"
                      title={a.label}
                      aria-label={a.label}
                      onClick={() => {
                        setAccent(a.id);
                        localStorage.setItem("accent", a.id);
                        applyAccent(a.id);
                        flashSaved("appearance:accent");
                      }}
                      className={cn(
                        "h-8 w-8 rounded-full border transition-all",
                        isActive
                          ? "ring-2 ring-foreground ring-offset-2 ring-offset-background"
                          : "border-border hover:scale-105",
                      )}
                      style={{ backgroundColor: `hsl(${a.hsl})` }}
                    />
                  );
                })}
                <SavedPing visible={savedKey === "appearance:accent"} />
              </div>
            </Row>

            {/* Density */}
            <Row label="Density" hint="Reduce vertical spacing if you want to see more at once.">
              <ToggleGroup
                type="single"
                value={density}
                onValueChange={(v) => {
                  if (!v) return;
                  const d = v as "comfortable" | "compact";
                  setDensity(d);
                  localStorage.setItem("density", d);
                  applyDensity(d);
                  flashSaved("appearance:density");
                }}
                className="font-mono text-[10px] uppercase tracking-[0.18em]"
              >
                <ToggleGroupItem value="comfortable">COMFORTABLE</ToggleGroupItem>
                <ToggleGroupItem value="compact">COMPACT</ToggleGroupItem>
              </ToggleGroup>
            </Row>

            {/* Font scale */}
            <Row label="Font size" hint="Scale the entire interface text.">
              <div className="flex w-56 items-center gap-3">
                <Slider
                  min={90}
                  max={110}
                  step={5}
                  value={[fontScale]}
                  onValueChange={(v) => {
                    const val = v[0] ?? 100;
                    setFontScale(val);
                    applyFontScale(val);
                  }}
                  onValueCommit={(v) => {
                    const val = v[0] ?? 100;
                    localStorage.setItem("fontScale", String(val));
                    flashSaved("appearance:font");
                  }}
                  className="flex-1"
                />
                <span className="w-12 text-right font-mono text-xs tabular-nums text-foreground">
                  {fontScale}%
                </span>
              </div>
            </Row>

            {/* Reduce motion */}
            <Row label="Reduce motion" hint="Minimise animation across the app.">
              <Switch
                checked={reduceMotion}
                onCheckedChange={(v) => {
                  setReduceMotion(v);
                  localStorage.setItem("reduceMotion", String(v));
                  applyReduceMotion(v);
                  flashSaved("appearance:motion");
                }}
              />
            </Row>
          </SettingsSection>

          {/* NOTIFICATIONS */}
          <SettingsSection id="notifications" delay={0.16}>
            <SectionHeader
              num="03"
              title="Notifications"
              subtitle="Choose what we send and when. Saves automatically."
            />

            <Row label="Email notifications" hint="Master switch for everything sent to your inbox.">
              <Switch
                checked={notif.email_master !== false}
                onCheckedChange={(v) => updateNotif("email_master", v)}
              />
            </Row>

            <Row label="Push notifications" hint="Browser push — coming soon.">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  BROWSER PUSH — COMING SOON
                </span>
                <Switch checked={false} disabled />
              </div>
            </Row>

            <div className="pt-4">
              <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                // CATEGORIES
              </p>
            </div>

            {NOTIF_CATEGORIES.map((c) => (
              <Row key={c.key} label={c.label} saved={savedKey === `notif:${c.key}`}>
                <Switch
                  checked={notif[c.key] !== false}
                  onCheckedChange={(v) => updateNotif(c.key, v)}
                />
              </Row>
            ))}

            <div className="pt-4">
              <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                // QUIET HOURS
              </p>
            </div>

            <Row label="Enable quiet hours" hint="Pause non-urgent notifications during these hours.">
              <Switch
                checked={notif.quiet_enabled === true}
                onCheckedChange={(v) => updateNotif("quiet_enabled", v)}
              />
            </Row>

            {notif.quiet_enabled === true && (
              <Row label="Quiet window">
                <div className="flex items-center gap-2 font-mono tabular-nums">
                  <Input
                    type="time"
                    value={(notif.quiet_from as string) ?? "22:00"}
                    onChange={(e) => updateNotif("quiet_from", e.target.value)}
                    className="h-8 w-28 font-mono text-xs tabular-nums"
                  />
                  <span className="text-muted-foreground">→</span>
                  <Input
                    type="time"
                    value={(notif.quiet_to as string) ?? "08:00"}
                    onChange={(e) => updateNotif("quiet_to", e.target.value)}
                    className="h-8 w-28 font-mono text-xs tabular-nums"
                  />
                </div>
              </Row>
            )}
          </SettingsSection>

          {/* LANGUAGE */}
          <SettingsSection id="language" delay={0.24}>
            <SectionHeader
              num="04"
              title="Language & Region"
              subtitle="How dates, times, and copy are presented."
            />

            <Row label="Interface language" hint="Some content stays in its original language.">
              <Select
                value={profile.locale ?? "en"}
                onValueChange={(v) => updateProfileField("locale", v)}
              >
                <SelectTrigger className="w-44 font-mono text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LANGS.map((l) => (
                    <SelectItem key={l.v} value={l.v}>
                      {l.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Row>

            <Row label="Translate articles automatically" hint="Use AI to translate articles into your interface language.">
              <Switch
                checked={profile.auto_translate === true}
                onCheckedChange={(v) => updateProfileField("auto_translate", v)}
              />
            </Row>

            <Row label="Date format">
              <ToggleGroup
                type="single"
                value={profile.date_format ?? "long"}
                onValueChange={(v) => v && updateProfileField("date_format", v)}
                className="font-mono text-[10px] uppercase tracking-[0.18em]"
              >
                <ToggleGroupItem value="long">9 MAY 2026</ToggleGroupItem>
                <ToggleGroupItem value="slash">05/09/2026</ToggleGroupItem>
                <ToggleGroupItem value="iso">2026-05-09</ToggleGroupItem>
              </ToggleGroup>
            </Row>

            <Row label="Time format">
              <ToggleGroup
                type="single"
                value={profile.time_format ?? "24h"}
                onValueChange={(v) => v && updateProfileField("time_format", v)}
                className="font-mono text-[10px] uppercase tracking-[0.18em]"
              >
                <ToggleGroupItem value="24h">24-HOUR</ToggleGroupItem>
                <ToggleGroupItem value="12h">12-HOUR</ToggleGroupItem>
              </ToggleGroup>
            </Row>

            <Row label="First day of week">
              <ToggleGroup
                type="single"
                value={profile.week_start ?? "monday"}
                onValueChange={(v) => v && updateProfileField("week_start", v)}
                className="font-mono text-[10px] uppercase tracking-[0.18em]"
              >
                <ToggleGroupItem value="monday">MONDAY</ToggleGroupItem>
                <ToggleGroupItem value="sunday">SUNDAY</ToggleGroupItem>
              </ToggleGroup>
            </Row>

            <TimezoneRow
              value={profile.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone}
              onChange={(v) => updateProfileField("timezone", v)}
            />
          </SettingsSection>

          {/* PRIVACY */}
          <SettingsSection id="privacy" delay={0.32}>
            <SectionHeader
              num="05"
              title="Privacy"
              subtitle="Decide who can see what about you."
            />

            <Row label="Profile visibility" hint="Who can see your full profile.">
              <ToggleGroup
                type="single"
                value={(privacy.visibility as string) ?? "classmates"}
                onValueChange={(v) => v && updatePriv("visibility", v)}
                className="font-mono text-[10px] uppercase tracking-[0.18em]"
              >
                <ToggleGroupItem value="public">PUBLIC</ToggleGroupItem>
                <ToggleGroupItem value="classmates">CLASSMATES</ToggleGroupItem>
                <ToggleGroupItem value="private">PRIVATE</ToggleGroupItem>
              </ToggleGroup>
            </Row>

            <Row label="Show my courses on profile">
              <Switch
                checked={privacy.show_courses !== false}
                onCheckedChange={(v) => updatePriv("show_courses", v)}
              />
            </Row>

            <Row label="Show events I'm attending on profile">
              <Switch
                checked={privacy.show_events !== false}
                onCheckedChange={(v) => updatePriv("show_events", v)}
              />
            </Row>

            <Row label="Show my notes on profile">
              <Switch
                checked={privacy.show_notes === true}
                onCheckedChange={(v) => updatePriv("show_notes", v)}
              />
            </Row>

            <Row label="Allow direct messages from">
              <ToggleGroup
                type="single"
                value={(privacy.dm_from as string) ?? "classmates"}
                onValueChange={(v) => v && updatePriv("dm_from", v)}
                className="font-mono text-[10px] uppercase tracking-[0.18em]"
              >
                <ToggleGroupItem value="everyone">EVERYONE</ToggleGroupItem>
                <ToggleGroupItem value="classmates">CLASSMATES</ToggleGroupItem>
                <ToggleGroupItem value="none">NO ONE</ToggleGroupItem>
              </ToggleGroup>
            </Row>

            <Row label="Searchable by email" hint="Let others find you by entering your email.">
              <Switch
                checked={privacy.searchable_email === true}
                onCheckedChange={(v) => updatePriv("searchable_email", v)}
              />
            </Row>

            <Row label="Activity status" hint="Show others when I'm online.">
              <Switch
                checked={privacy.show_online === true}
                onCheckedChange={(v) => updatePriv("show_online", v)}
              />
            </Row>
          </SettingsSection>

          {/* DATA */}
          <SettingsSection id="data" delay={0.4}>
            <SectionHeader
              num="06"
              title="Data"
              subtitle="Export your information or manage connected accounts."
            />

            <ConnectedAccountsRows />

            <Row label="Export data" hint="Download a JSON file with your profile, grades, and event RSVPs.">
              <Button
                variant="outline"
                size="sm"
                className="font-mono text-[11px] uppercase tracking-[0.18em]"
                onClick={() => exportData(user.id, profile.full_name ?? user.email ?? user.id)}
              >
                <Download className="mr-1 h-3 w-3" strokeWidth={1.5} />
                Export data →
              </Button>
            </Row>

            <Row label="Storage usage" hint="// MOCK — REAL USAGE COMING SOON">
              <div className="flex w-56 flex-col gap-1.5">
                <Progress value={1.24} className="h-1" />
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] tabular-nums text-muted-foreground">
                  USED 12.4 MB OF 1 GB
                </span>
              </div>
            </Row>
          </SettingsSection>

          {/* DANGER ZONE */}
          <SettingsSection id="danger" delay={0.48}>
            <SectionHeader num="07" title="Danger zone" subtitle="Irreversible — proceed carefully." />

            <div className="rounded-md border border-destructive/30 bg-destructive/5 p-6">
              <div className="flex items-start gap-3 border-b border-destructive/20 pb-5">
                <AlertTriangle className="mt-0.5 h-4 w-4 text-destructive" strokeWidth={1.5} />
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">Sign out everywhere</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Ends every active session for your account on every device.
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="font-mono text-[11px] uppercase tracking-[0.18em]"
                  onClick={async () => {
                    try {
                      await supabase.auth.signOut({ scope: "global" });
                      toast.success("Signed out everywhere");
                      navigate({ to: "/login" });
                    } catch {
                      toast.error("Couldn't sign out everywhere");
                    }
                  }}
                >
                  Sign out all devices →
                </Button>
              </div>

              <div className="flex items-start gap-3 pt-5">
                <AlertTriangle className="mt-0.5 h-4 w-4 text-destructive" strokeWidth={1.5} />
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">Delete account</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Permanently remove your account and all associated data.
                  </p>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  className="font-mono text-[11px] uppercase tracking-[0.18em]"
                  onClick={() => setDeleteOpen(true)}
                >
                  Delete my account →
                </Button>
              </div>
            </div>
          </SettingsSection>
        </div>
      </div>

      {/* ────── Dialogs ────── */}
      <ChangeEmailDialog open={emailOpen} onOpenChange={setEmailOpen} />
      <ChangePasswordDialog open={pwOpen} onOpenChange={setPwOpen} />
      <DeleteAccountDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        confirmEmail={user.email ?? ""}
      />
    </MotionConfig>
  );
}

// ─────────────────────────────────────────────── Section wrapper ─────

function SettingsSection({
  id,
  delay,
  children,
}: {
  id: string;
  delay: number;
  children: ReactNode;
}) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.25, ease: "easeOut", delay }}
      className="scroll-mt-24 py-12"
    >
      {children}
    </motion.section>
  );
}

// ─────────────────────────────────────────────── Timezone Row ────

function TimezoneRow({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const allZones = useMemo<string[]>(() => {
    try {
      const fn = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] })
        .supportedValuesOf;
      return fn ? fn("timeZone") : [];
    } catch {
      return [];
    }
  }, []);
  const others = allZones.filter((z) => !COMMON_TZ.includes(z));

  return (
    <Row label="Timezone" hint="Used for displaying times across the app.">
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="w-60 font-mono text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="max-h-80">
          <SelectGroup>
            <SelectLabel className="font-mono text-[10px] uppercase tracking-[0.2em]">
              Europe
            </SelectLabel>
            {COMMON_TZ.map((z) => (
              <SelectItem key={z} value={z}>
                {z}
              </SelectItem>
            ))}
          </SelectGroup>
          {others.length > 0 && (
            <>
              <SelectSeparator />
              <SelectGroup>
                <SelectLabel className="font-mono text-[10px] uppercase tracking-[0.2em]">
                  All timezones
                </SelectLabel>
                {others.map((z) => (
                  <SelectItem key={z} value={z}>
                    {z}
                  </SelectItem>
                ))}
              </SelectGroup>
            </>
          )}
        </SelectContent>
      </Select>
    </Row>
  );
}

// ─────────────────────────────────────────────── Connected accounts ────

function ConnectedAccountsRows() {
  const { user } = useAuth();
  const providers = (user?.identities ?? []).map((i) => i.provider);
  const items = [
    { id: "google", label: "Google", Icon: Mail },
    { id: "github", label: "GitHub", Icon: Github },
    { id: "tue", label: "TU/e SSO", Icon: GraduationCap },
  ];
  return (
    <>
      {items.map((it) => {
        const connected = providers.includes(it.id);
        return (
          <Row
            key={it.id}
            label={it.label}
            hint={connected ? "Linked to your account." : "Sign in faster by connecting."}
          >
            <div className="flex items-center gap-3">
              <span
                className={cn(
                  "font-mono text-[10px] uppercase tracking-[0.2em]",
                  connected ? "text-primary" : "text-muted-foreground",
                )}
              >
                {connected ? "CONNECTED" : "NOT CONNECTED"}
              </span>
              <Button
                size="sm"
                variant="outline"
                className="font-mono text-[11px] uppercase tracking-[0.18em]"
                onClick={() =>
                  toast.info(`${it.label} connection — coming soon.`)
                }
              >
                {connected ? "Manage" : "Connect"}
              </Button>
            </div>
          </Row>
        );
      })}
    </>
  );
}

// ─────────────────────────────────────────────── Export data ─────

async function exportData(userId: string, name: string) {
  try {
    const [profileRes, gradesRes, eventsRes] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
      supabase.from("course_grades").select("*").eq("user_id", userId),
      supabase.from("event_attendees").select("*").eq("user_id", userId),
    ]);
    const payload = {
      exported_at: new Date().toISOString(),
      profile: profileRes.data,
      course_grades: gradesRes.data ?? [],
      event_attendees: eventsRes.data ?? [],
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `campster-${name.toLowerCase().replace(/\s+/g, "-")}-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Data exported");
  } catch {
    toast.error("Couldn't export your data");
  }
}

// ─────────────────────────────────────────────── Dialogs ─────

function ChangeEmailDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!email) return;
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ email });
      if (error) throw error;
      toast.success("Check your new inbox to confirm the change.");
      onOpenChange(false);
      setEmail("");
      setPw("");
    } catch (e) {
      toast.error((e as Error).message ?? "Couldn't update email");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">Change email</DialogTitle>
          <DialogDescription>
            We'll send a confirmation link to your new address.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="new-email">New email</Label>
            <Input
              id="new-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="cur-pw">Current password</Label>
            <Input
              id="cur-pw"
              type="password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={busy || !email}>
            Update email
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ChangePasswordDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!next || next !== confirm) {
      toast.error("Passwords don't match");
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: next });
      if (error) throw error;
      toast.success("Password updated");
      onOpenChange(false);
      setCur("");
      setNext("");
      setConfirm("");
    } catch (e) {
      toast.error((e as Error).message ?? "Couldn't update password");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">Change password</DialogTitle>
          <DialogDescription>Choose something at least 12 characters long.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="cur-pw2">Current password</Label>
            <Input id="cur-pw2" type="password" value={cur} onChange={(e) => setCur(e.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="new-pw">New password</Label>
            <Input id="new-pw" type="password" value={next} onChange={(e) => setNext(e.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="conf-pw">Confirm new password</Label>
            <Input
              id="conf-pw"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={busy || !next}>
            Update password
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DeleteAccountDialog({
  open,
  onOpenChange,
  confirmEmail,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  confirmEmail: string;
}) {
  const [typed, setTyped] = useState("");
  const matches = typed === confirmEmail && typed.length > 0;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="font-serif text-2xl">Are you sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This is permanent and cannot be undone. To confirm, type your email:{" "}
            <span className="font-mono text-foreground">{confirmEmail}</span>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <Input
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          placeholder="Type your email to confirm"
          className="font-mono"
        />
        <AlertDialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            disabled={!matches}
            onClick={() => {
              // TODO: real implementation should call a `delete_user_account`
              // RPC with security definer that cascades through user-owned rows
              // and removes the auth.users record.
              toast.info("Coming soon — contact support to delete your account.");
              onOpenChange(false);
              setTyped("");
            }}
          >
            <Check className="mr-1 h-3 w-3" /> Permanently delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
