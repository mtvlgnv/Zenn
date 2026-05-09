import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Megaphone } from "lucide-react";

export const Route = createFileRoute("/teacher/announcements")({
  component: Announcements,
});

type A = { id: string; title: string; course: string; body: string; date: string };

const initial: A[] = [
  { id: "1", title: "Lecture moved to Hall B", course: "CS1110", body: "Tomorrow's lecture will take place in Auditorium B due to maintenance.", date: "2 hours ago" },
  { id: "2", title: "Assignment 3 deadline extended", course: "CS2200", body: "You now have until Sunday 23:59 to submit. Use the extra time wisely!", date: "Yesterday" },
  { id: "3", title: "Guest lecture next week", course: "CS3400", body: "Dr. Anna Smit from TU Delft will join us to talk about agile in practice.", date: "3 days ago" },
];

function Announcements() {
  const [items, setItems] = useState<A[]>(initial);
  const [title, setTitle] = useState("");
  const [course, setCourse] = useState("");
  const [body, setBody] = useState("");

  const post = () => {
    if (!title.trim()) return;
    setItems([{ id: Date.now().toString(), title, course: course || "All courses", body, date: "Just now" }, ...items]);
    setTitle(""); setCourse(""); setBody("");
  };

  return (
    <div>
      <PageHeader title="Announcements" subtitle="Post updates to your students" />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.6fr]">
        <Card>
          <CardContent className="space-y-3 p-4">
            <h3 className="text-sm font-semibold">New announcement</h3>
            <Input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <Input placeholder="Course code" value={course} onChange={(e) => setCourse(e.target.value)} />
            <Textarea placeholder="Message…" rows={5} value={body} onChange={(e) => setBody(e.target.value)} />
            <Button onClick={post} className="w-full"><Megaphone className="mr-1 h-4 w-4" />Post</Button>
          </CardContent>
        </Card>
        <div className="space-y-3">
          {items.map((a) => (
            <Card key={a.id}>
              <CardContent className="p-4">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <h4 className="font-semibold text-foreground">{a.title}</h4>
                  <Badge variant="secondary">{a.course}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{a.body}</p>
                <p className="mt-2 text-xs text-muted-foreground">{a.date}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
