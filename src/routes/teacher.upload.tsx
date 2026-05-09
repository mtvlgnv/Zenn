import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UploadCloud, FileText, File } from "lucide-react";

export const Route = createFileRoute("/teacher/upload")({
  component: Upload,
});

const COURSES = ["CS1110", "CS2200", "CS3400"] as const;
type CourseCode = (typeof COURSES)[number];

type UploadItem = { name: string; course: CourseCode; size: string; date: string };

const initial: UploadItem[] = [
  { name: "Lecture 5 — Recursion.pdf", course: "CS1110", size: "2.4 MB", date: "12 Sep" },
  { name: "Slides — Sorting algorithms.pptx", course: "CS2200", size: "8.1 MB", date: "10 Sep" },
  { name: "Lab handout 3.docx", course: "CS1110", size: "320 KB", date: "08 Sep" },
  { name: "Sprint brief.pdf", course: "CS3400", size: "1.1 MB", date: "06 Sep" },
];

function Upload() {
  const [files, setFiles] = useState<UploadItem[]>(initial);
  const [drag, setDrag] = useState(false);
  const [course, setCourse] = useState<CourseCode>("CS1110");

  const visible = useMemo(() => files.filter((f) => f.course === course), [files, course]);

  const fakeUpload = () => {
    setFiles([
      { name: `New material — ${course}.pdf`, course, size: "1.2 MB", date: "Today" },
      ...files,
    ]);
  };

  return (
    <div>
      <PageHeader
        title="Upload Materials"
        subtitle="Share lecture notes, slides and assignments. Pick a course to scope every upload below."
      />

      <Tabs value={course} onValueChange={(v) => setCourse(v as CourseCode)} className="mb-6">
        <TabsList className="bg-muted/40">
          {COURSES.map((c) => {
            const count = files.filter((f) => f.course === c).length;
            return (
              <TabsTrigger key={c} value={c} className="font-mono text-xs uppercase tracking-wider tabular-nums">
                {c}
                <span className="ml-2 text-[10px] text-muted-foreground">{count}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Card>
          <CardContent className="p-4">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                fakeUpload();
              }}
              className={`flex flex-col items-center justify-center rounded-md border-2 border-dashed p-10 text-center transition-colors ${
                drag ? "border-primary bg-primary/5" : "border-border"
              }`}
            >
              <div className="mb-3 grid h-12 w-12 place-items-center rounded-md border border-border text-foreground">
                <UploadCloud className="h-5 w-5" strokeWidth={1.5} />
              </div>
              <p className="font-serif text-lg font-semibold text-foreground">Drop files to upload</p>
              <p className="mt-1 text-sm text-muted-foreground">PDF, DOCX, PPTX up to 50 MB</p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                Uploading to <span className="text-foreground">{course}</span>
              </p>
              <Button onClick={fakeUpload} className="mt-4">
                Browse files
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="mb-3 flex items-baseline justify-between">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                Recent uploads · {course}
              </h3>
              <span className="font-mono text-xs tabular-nums text-muted-foreground">
                {visible.length} files
              </span>
            </div>
            {visible.length === 0 ? (
              <div className="rounded-md border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                No uploads yet for {course}.
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {visible.map((f) => (
                  <li key={f.name + f.date} className="flex items-center gap-3 py-3">
                    <div className="grid h-9 w-9 place-items-center rounded-md border border-border text-foreground">
                      {f.name.endsWith(".pdf") ? (
                        <FileText className="h-4 w-4" strokeWidth={1.5} />
                      ) : (
                        <File className="h-4 w-4" strokeWidth={1.5} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{f.name}</p>
                      <p className="font-mono text-[11px] uppercase tracking-wider tabular-nums text-muted-foreground">
                        {f.size} · {f.date}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
