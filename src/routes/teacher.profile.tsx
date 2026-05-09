import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Camera, Pencil, Save, X } from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/lib/auth-context";
import { UserAvatar } from "@/components/user-avatar";
import { updateProfile, uploadAvatar } from "@/lib/profile-store";
import { courses } from "@/lib/courses-data";
import { TeacherScheduleEditor } from "@/components/schedule/teacher-schedule-editor";
import { toast } from "sonner";

export const Route = createFileRoute("/teacher/profile")({
  component: TeacherProfilePage,
});

type Form = {
  full_name: string;
  title: string;
  department: string;
  office_hours: string;
};

function TeacherProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<Form>({
    full_name: "",
    title: "",
    department: "",
    office_hours: "",
  });

  useEffect(() => {
    if (!profile) return;
    setForm({
      full_name: profile.full_name ?? "",
      title: profile.title ?? "",
      department: profile.department ?? "",
      office_hours: profile.office_hours ?? "",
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

  const save = async () => {
    setSaving(true);
    try {
      await updateProfile(user.id, {
        full_name: form.full_name.trim() || null,
        title: form.title.trim() || null,
        department: form.department.trim() || null,
        office_hours: form.office_hours.trim() || null,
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

  // Mock: the courses this teacher teaches (could later filter by teacher name)
  const taught = courses.slice(0, 3);

  return (
    <div>
      <PageHeader title="My Profile" subtitle="How students and colleagues see you on Zenn." />

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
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
            {uploading ? "UPLOADING…" : "FACULTY"}
          </p>
        </div>

        <div className="space-y-8">
          <section className="flex items-start justify-between gap-4">
            <div className="flex-1">
              {editing ? (
                <div className="grid gap-3 sm:grid-cols-[120px_1fr]">
                  <div className="grid gap-1.5">
                    <Label>Title</Label>
                    <Input
                      value={form.title}
                      placeholder="Dr. / Prof."
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                    />
                  </div>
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
                  {[profile.title, profile.full_name].filter(Boolean).join(" ") ||
                    "Add your name"}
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
            <div>
              <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                Department
              </p>
              {editing ? (
                <Input
                  value={form.department}
                  placeholder="e.g. Computer Science"
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                />
              ) : (
                <p className="text-sm text-foreground">
                  {profile.department || (
                    <span className="text-muted-foreground italic">Not set</span>
                  )}
                </p>
              )}
            </div>
            <div>
              <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                University email
              </p>
              <p className="text-sm text-foreground">{user.email}</p>
            </div>
            <div className="sm:col-span-2">
              <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                Office hours
              </p>
              {editing ? (
                <Input
                  value={form.office_hours}
                  placeholder="e.g. Tuesday 14:00–16:00, Room 204"
                  onChange={(e) => setForm({ ...form, office_hours: e.target.value })}
                />
              ) : (
                <p className="text-sm text-foreground">
                  {profile.office_hours || (
                    <span className="text-muted-foreground italic">Not set</span>
                  )}
                </p>
              )}
            </div>
          </section>

          <section>
            <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              Courses you teach
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {taught.map((c) => (
                <Card key={c.id} className="border-border">
                  <CardContent className="flex items-center justify-between gap-3 p-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{c.name}</p>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        {c.code} · {c.ects} ECTS
                      </p>
                    </div>
                    <Button asChild size="sm" variant="ghost">
                      <Link to="/teacher/courses">Open</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          <section>
            <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              Schedule
            </p>
            <p className="mb-3 text-sm text-muted-foreground">
              Add the days, times, and rooms where you teach. These slots show up in students' weekly timetable.
            </p>
            <TeacherScheduleEditor />
          </section>
        </div>
      </div>
    </div>
  );
}
