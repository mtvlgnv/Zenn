import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/student/notes")({
  component: Notes,
});

type Note = { id: string; title: string; course: string; body: string; date: string };

const initial: Note[] = [
  { id: "1", title: "Recursion patterns", course: "CS1110", body: "Base case + recursive case. Tail recursion optimised in some languages.", date: "12 Sep" },
  { id: "2", title: "Eigenvalues recap", course: "MA2030", body: "det(A − λI) = 0. Use for diagonalisation.", date: "10 Sep" },
  { id: "3", title: "Popper vs Kuhn", course: "PH1020", body: "Falsifiability vs paradigm shifts. Compare on essay.", date: "08 Sep" },
];

function Notes() {
  const [notes, setNotes] = useState<Note[]>(initial);
  const [title, setTitle] = useState("");
  const [course, setCourse] = useState("");
  const [body, setBody] = useState("");

  const add = () => {
    if (!title.trim()) return;
    setNotes([{ id: Date.now().toString(), title, course: course || "General", body, date: "Today" }, ...notes]);
    setTitle(""); setCourse(""); setBody("");
  };

  return (
    <div>
      <PageHeader title="My Notes" subtitle="Quick notes from lectures and study sessions" />
      <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
        <Card>
          <CardContent className="space-y-3 p-4">
            <h3 className="text-sm font-semibold">New note</h3>
            <Input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <Input placeholder="Course (e.g. CS1110)" value={course} onChange={(e) => setCourse(e.target.value)} />
            <Textarea placeholder="Write your note…" rows={5} value={body} onChange={(e) => setBody(e.target.value)} />
            <Button onClick={add} className="w-full"><Plus className="mr-1 h-4 w-4" />Add note</Button>
          </CardContent>
        </Card>
        <div className="grid gap-3 sm:grid-cols-2">
          {notes.map((n) => (
            <Card key={n.id} className="group">
              <CardContent className="p-4">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <h4 className="font-medium text-foreground">{n.title}</h4>
                  <button onClick={() => setNotes(notes.filter((x) => x.id !== n.id))} className="text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="mb-2 flex items-center gap-2">
                  <Badge variant="secondary">{n.course}</Badge>
                  <span className="text-xs text-muted-foreground">{n.date}</span>
                </div>
                <p className="text-sm text-muted-foreground">{n.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
