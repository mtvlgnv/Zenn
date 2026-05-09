import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  createScheduleEntry,
  deleteScheduleEntry,
  updateScheduleEntry,
  useTeacherSchedule,
  COURSE_COLORS,
  colorFor,
  fmtTime,
  DAY_LABELS,
  ScheduleEntry,
  ScheduleType,
} from "@/lib/schedule-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Trash2, Pencil, Save, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const TYPES: ScheduleType[] = ["lecture", "tutorial", "lab"];

type DraftRow = {
  id?: string;
  course_code: string;
  course_name: string;
  course_color: string;
  type: ScheduleType;
  day_of_week: number;
  start_time: string; // HH:MM
  end_time: string;
  room: string;
};

const blankDraft = (): DraftRow => ({
  course_code: "",
  course_name: "",
  course_color: "blue",
  type: "lecture",
  day_of_week: 1,
  start_time: "09:00",
  end_time: "10:45",
  room: "",
});

export function TeacherScheduleEditor() {
  const { user, profile } = useAuth();
  const qc = useQueryClient();
  const { data: entries } = useTeacherSchedule(user?.id);
  const [draft, setDraft] = useState<DraftRow | null>(null);
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const refresh = () => qc.invalidateQueries({ queryKey: ["schedule"] });

  const startNew = () => setDraft(blankDraft());

  const startEdit = (e: ScheduleEntry) =>
    setDraft({
      id: e.id,
      course_code: e.course_code,
      course_name: e.course_name,
      course_color: e.course_color,
      type: e.type,
      day_of_week: e.day_of_week,
      start_time: fmtTime(e.start_time),
      end_time: fmtTime(e.end_time),
      room: e.room,
    });

  const save = async () => {
    if (!draft) return;
    if (!draft.course_code.trim() || !draft.course_name.trim() || !draft.room.trim()) {
      toast.error("Course code, name, and room are required.");
      return;
    }
    if (draft.end_time <= draft.start_time) {
      toast.error("End time must be after start time.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        course_code: draft.course_code.trim().toUpperCase(),
        course_name: draft.course_name.trim(),
        course_color: draft.course_color,
        type: draft.type,
        day_of_week: draft.day_of_week,
        start_time: draft.start_time + ":00",
        end_time: draft.end_time + ":00",
        room: draft.room.trim(),
        building_id: null,
        teacher_id: user.id,
        teacher_name: profile?.full_name ?? null,
        notes: null,
      };
      if (draft.id) {
        await updateScheduleEntry(draft.id, payload);
      } else {
        await createScheduleEntry(payload);
      }
      toast.success(draft.id ? "Slot updated" : "Slot added");
      setDraft(null);
      refresh();
    } catch (e) {
      toast.error("Couldn't save", { description: (e as Error).message });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    try {
      await deleteScheduleEntry(id);
      toast.success("Slot removed");
      refresh();
    } catch (e) {
      toast.error("Couldn't delete", { description: (e as Error).message });
    }
  };

  return (
    <div className="space-y-3">
      {/* List of slots */}
      {(entries ?? []).length === 0 && !draft && (
        <p className="text-sm text-muted-foreground italic">
          You haven't added any teaching slots yet.
        </p>
      )}

      <div className="space-y-2">
        {(entries ?? []).map((e) => {
          const c = colorFor(e.course_color);
          return (
            <Card key={e.id} className="border-border">
              <CardContent className="flex items-center gap-3 p-3">
                <span className={`h-2 w-2 shrink-0 rounded-full ${c.dot}`} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">
                    {e.course_name}{" "}
                    <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      · {e.course_code}
                    </span>
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    {DAY_LABELS[e.day_of_week - 1]} · {fmtTime(e.start_time)}–
                    {fmtTime(e.end_time)} · {e.room} · {e.type}
                  </p>
                </div>
                <Button size="icon" variant="ghost" onClick={() => startEdit(e)}>
                  <Pencil className="h-4 w-4" strokeWidth={1.5} />
                </Button>
                <Button size="icon" variant="ghost" onClick={() => remove(e.id)}>
                  <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Editor */}
      {draft ? (
        <Card className="border-border bg-secondary/40">
          <CardContent className="space-y-3 p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label>Course code</Label>
                <Input
                  value={draft.course_code}
                  placeholder="e.g. CS1110"
                  onChange={(e) => setDraft({ ...draft, course_code: e.target.value })}
                />
              </div>
              <div className="grid gap-1.5">
                <Label>Course name</Label>
                <Input
                  value={draft.course_name}
                  placeholder="e.g. Intro to Programming"
                  onChange={(e) => setDraft({ ...draft, course_name: e.target.value })}
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="grid gap-1.5">
                <Label>Type</Label>
                <Select
                  value={draft.type}
                  onValueChange={(v) => setDraft({ ...draft, type: v as ScheduleType })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TYPES.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t[0].toUpperCase() + t.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label>Day</Label>
                <Select
                  value={String(draft.day_of_week)}
                  onValueChange={(v) => setDraft({ ...draft, day_of_week: Number(v) })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DAY_LABELS.map((d, i) => (
                      <SelectItem key={d} value={String(i + 1)}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label>Color</Label>
                <Select
                  value={draft.course_color}
                  onValueChange={(v) => setDraft({ ...draft, course_color: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(COURSE_COLORS).map(([slug, meta]) => (
                      <SelectItem key={slug} value={slug}>
                        <span className="inline-flex items-center gap-2">
                          <span className={`inline-block h-2 w-2 rounded-full ${meta.dot}`} />
                          {meta.label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="grid gap-1.5">
                <Label>Start</Label>
                <Input
                  type="time"
                  value={draft.start_time}
                  onChange={(e) => setDraft({ ...draft, start_time: e.target.value })}
                />
              </div>
              <div className="grid gap-1.5">
                <Label>End</Label>
                <Input
                  type="time"
                  value={draft.end_time}
                  onChange={(e) => setDraft({ ...draft, end_time: e.target.value })}
                />
              </div>
              <div className="grid gap-1.5">
                <Label>Room</Label>
                <Input
                  value={draft.room}
                  placeholder="e.g. Atlas 0.710"
                  onChange={(e) => setDraft({ ...draft, room: e.target.value })}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <Button variant="outline" onClick={() => setDraft(null)} disabled={saving}>
                <X className="mr-1 h-4 w-4" /> Cancel
              </Button>
              <Button onClick={save} disabled={saving}>
                <Save className="mr-1 h-4 w-4" /> {saving ? "Saving…" : "Save slot"}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Button variant="outline" onClick={startNew}>
          <Plus className="mr-1 h-4 w-4" /> Add teaching slot
        </Button>
      )}
    </div>
  );
}
