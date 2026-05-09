import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Camera, Pencil, Plus, Save, X } from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/lib/auth-context";
import { UserAvatar } from "@/components/user-avatar";
import { updateProfile, uploadAvatar } from "@/lib/profile-store";
import { courses } from "@/lib/courses-data";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/student/profile")({
  component: StudentProfilePage,
});

type Form = {
  full_name: string;
  student_id: string;
  year_of_study: string;
  programme: string;
  bio: string;
  skills: string[];
};

function StudentProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [skillDraft, setSkillDraft] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<Form>({
    full_name: "",
    student_id: "",
    year_of_study: "",
    programme: "",
    bio: "",
    skills: [],
  });

  useEffect(() => {
    if (!profile) return;
    setForm({
      full_name: profile.full_name ?? "",
      student_id: profile.student_id ?? "",
      year_of_study: profile.year_of_study ?? "",
      programme: profile.programme ?? "",
      bio: profile.bio ?? "",
      skills: profile.skills ?? [],
    });
  }, [profile]);

  if (!user || !profile) {
    return <p className="font-mono text-xs uppercase text-muted-foreground">Loading…</p>;
  }

  const handleAvatar = async (file: File) => {
    setUploading(true);
    try {
      const url = await uploadAvatar(user.id, file);
      await updateProfile(user.id, { avatar_url: url });
      await refreshProfile();
      toast.success("Profile photo updated");
    } catch (e) {
      toast.error("Couldn't upload photo", { description: (e as Error).message });
    } finally {
      setUploading(false);
    }
  };

  const addSkill = () => {
    const s = skillDraft.trim();
    if (!s) return;
    if (form.skills.includes(s)) return;
    setForm((f) => ({ ...f, skills: [...f.skills, s] }));
    setSkillDraft("");
  };

  const removeSkill = (s: string) =>
    setForm((f) => ({ ...f, skills: f.skills.filter((x) => x !== s) }));

  const save = async () => {
    setSaving(true);
    try {
      await updateProfile(user.id, {
        full_name: form.full_name.trim() || null,
        student_id: form.student_id.trim() || null,
        year_of_study: form.year_of_study.trim() || null,
        programme: form.programme.trim() || null,
        bio: form.bio.trim() || null,
        skills: form.skills,
      });
      await refreshProfile();
      setEditing(false);
      toast.success("Profile saved");
    } catch (e) {
      toast.error("Couldn't save", { description: (e as Error).message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader title="My Profile" subtitle="How teammates and teachers see you on Zenn." />

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        {/* Left: avatar */}
        <div className="flex flex-col items-center gap-3">
          <div className="relative">
            <UserAvatar
              name={form.full_name || profile.full_name}
              src={profile.avatar_url}
              className="h-40 w-40 text-3xl"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="absolute bottom-1 right-1 grid h-9 w-9 place-items-center rounded-full border border-border bg-background text-foreground shadow hover:bg-accent"
              aria-label="Change photo"
            >
              <Camera className="h-4 w-4" />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleAvatar(f);
                e.target.value = "";
              }}
            />
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            {uploading ? "UPLOADING…" : "STUDENT"}
          </p>
        </div>

        {/* Right: details */}
        <div className="space-y-8">
          <section className="flex items-start justify-between gap-4">
            <div className="flex-1">
              {editing ? (
                <div className="space-y-3">
                  <div className="grid gap-1.5">
                    <Label>Full name</Label>
                    <Input
                      value={form.full_name}
                      onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    />
                  </div>
                </div>
              ) : (
                <h2 className="font-serif text-3xl font-semibold tracking-tight text-foreground">
                  {profile.full_name || "Add your name"}
                </h2>
              )}
              <p className="mt-1 text-sm text-muted-foreground">{user.email}</p>
            </div>
            {editing ? (
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setEditing(false)} disabled={saving}>
                  <X className="mr-1 h-4 w-4" /> Cancel
                </Button>
                <Button onClick={save} disabled={saving}>
                  <Save className="mr-1 h-4 w-4" /> {saving ? "Saving…" : "Save"}
                </Button>
              </div>
            ) : (
              <Button variant="outline" onClick={() => setEditing(true)}>
                <Pencil className="mr-1 h-4 w-4" /> Edit profile
              </Button>
            )}
          </section>

          <section className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Student ID"
              value={form.student_id}
              editing={editing}
              placeholder="e.g. 1234567"
              display={profile.student_id}
              onChange={(v) => setForm({ ...form, student_id: v })}
            />
            <Field
              label="Year of study"
              value={form.year_of_study}
              editing={editing}
              placeholder="e.g. Year 2 / Bachelor"
              display={profile.year_of_study}
              onChange={(v) => setForm({ ...form, year_of_study: v })}
            />
            <Field
              label="Programme"
              value={form.programme}
              editing={editing}
              placeholder="e.g. Computer Science"
              display={profile.programme}
              onChange={(v) => setForm({ ...form, programme: v })}
            />
            <Field label="University email" value={user.email ?? ""} editing={false} display={user.email ?? null} onChange={() => {}} />
          </section>

          <section>
            <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              Short bio
            </p>
            {editing ? (
              <Textarea
                rows={4}
                value={form.bio}
                placeholder="Tell teammates about yourself…"
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
              />
            ) : (
              <p className="font-serif text-base leading-relaxed text-foreground">
                {profile.bio || (
                  <span className="text-muted-foreground italic">
                    Tell teammates about yourself…
                  </span>
                )}
              </p>
            )}
          </section>

          <section>
            <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              Skills · shown on your Find a Team card
            </p>
            <div className="flex flex-wrap gap-1.5">
              {form.skills.length === 0 && !editing && (
                <span className="text-sm italic text-muted-foreground">
                  No skills yet. Edit your profile to add some.
                </span>
              )}
              {form.skills.map((s) => (
                <Badge
                  key={s}
                  variant="secondary"
                  className="border border-primary/20 bg-primary/10 text-primary"
                >
                  {s}
                  {editing && (
                    <button
                      onClick={() => removeSkill(s)}
                      className="ml-1.5 -mr-0.5 inline-flex h-3.5 w-3.5 items-center justify-center rounded-full hover:bg-primary/20"
                      aria-label={`Remove ${s}`}
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  )}
                </Badge>
              ))}
            </div>
            {editing && (
              <div className="mt-3 flex gap-2">
                <Input
                  value={skillDraft}
                  onChange={(e) => setSkillDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addSkill();
                    }
                  }}
                  placeholder="Add a skill (e.g. Python, Figma, Data Analysis)"
                  className="max-w-sm"
                />
                <Button type="button" variant="outline" onClick={addSkill}>
                  <Plus className="mr-1 h-4 w-4" /> Add
                </Button>
              </div>
            )}
          </section>

          <section>
            <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              Enrolled courses
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {courses.map((c) => (
                <Card key={c.id} className="border-border">
                  <CardContent className="flex items-center justify-between gap-3 p-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{c.name}</p>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        {c.code} · {c.teacher}
                      </p>
                    </div>
                    <Button asChild size="sm" variant="ghost">
                      <Link to="/student/courses">Open</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  display,
  editing,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  display: string | null;
  editing: boolean;
  placeholder?: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
        {label}
      </p>
      {editing ? (
        <Input value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <p className="text-sm text-foreground">
          {display || <span className="text-muted-foreground italic">Not set</span>}
        </p>
      )}
    </div>
  );
}
