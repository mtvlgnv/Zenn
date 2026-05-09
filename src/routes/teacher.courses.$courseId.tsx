import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, UploadCloud, FileText, Presentation, File as FileIcon, Megaphone, Send } from "lucide-react";
import { getCourse, type Course, type CourseFile, type Announcement } from "@/lib/courses-data";
import { toast } from "sonner";

export const Route = createFileRoute("/teacher/courses/$courseId")({
  loader: ({ params }): { course: Course } => {
    const course = getCourse(params.courseId);
    if (!course) throw notFound();
    return { course };
  },
  component: TeacherCourseDetail,
  notFoundComponent: () => (
    <div className="p-8">
      <p className="text-muted-foreground">Course not found.</p>
      <Link to="/teacher/courses" className="text-primary underline">Back to courses</Link>
    </div>
  ),
  errorComponent: ({ error }) => <div className="p-8 text-destructive">{error.message}</div>,
});

const fileIcon = (t: CourseFile["type"]) =>
  t === "pdf" ? FileText : t === "slides" ? Presentation : FileIcon;

function TeacherCourseDetail() {
  const { course } = Route.useLoaderData();
  const [files, setFiles] = useState<CourseFile[]>(course.files);
  const [announcements, setAnnouncements] = useState<Announcement[]>(course.announcements);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const handleUpload = () => {
    const newFile: CourseFile = {
      id: Date.now().toString(),
      name: `New material ${files.length + 1}.pdf`,
      type: "pdf",
      size: "1.5 MB",
      uploaded: "Just now",
      summary: [],
    };
    setFiles([newFile, ...files]);
    toast.success("Material uploaded", { description: newFile.name });
  };

  const handlePost = () => {
    if (!title.trim() || !body.trim()) {
      toast.error("Add a title and message before posting");
      return;
    }
    setAnnouncements([
      { id: Date.now().toString(), title, body, date: "Just now", author: course.teacher },
      ...announcements,
    ]);
    setTitle("");
    setBody("");
    toast.success("Announcement posted");
  };

  return (
    <div>
      <Link to="/teacher/courses" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to courses
      </Link>

      <div className="mb-8 border-b border-border pb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
          {course.code} · Teaching as {course.teacher} · {course.ects} ECTS
        </p>
        <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          {course.name}
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Materials</h2>
            <Button onClick={handleUpload}>
              <UploadCloud className="mr-1 h-4 w-4" /> Upload material
            </Button>
          </div>
          <Card>
            <CardContent className="p-0">
              <ul className="divide-y divide-border">
                {files.map((f: CourseFile) => {
                  const Icon = fileIcon(f.type);
                  return (
                    <li key={f.id} className="flex items-center gap-3 p-4">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">{f.name}</p>
                        <p className="text-xs text-muted-foreground">{f.size} · {f.uploaded}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-foreground">Post an announcement</h2>
          <Card>
            <CardContent className="space-y-3 p-4">
              <Input
                placeholder="Title (e.g. Lecture moved to Hall B)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <Textarea
                placeholder="Write your message to students…"
                rows={5}
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
              <Button onClick={handlePost} className="w-full">
                <Send className="mr-1 h-4 w-4" /> Post announcement
              </Button>
            </CardContent>
          </Card>

          <h3 className="mb-3 mt-6 text-sm font-semibold text-muted-foreground">Recent announcements</h3>
          <div className="space-y-3">
            {announcements.map((a: Announcement) => (
              <Card key={a.id}>
                <CardContent className="p-4">
                  <div className="mb-2 flex items-start gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                      <Megaphone className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-foreground">{a.title}</h4>
                      <p className="text-xs text-muted-foreground">{a.date}</p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">{a.body}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
