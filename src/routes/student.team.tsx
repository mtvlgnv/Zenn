import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Users, MessageCircle, Check, X, Crown, Send, Sparkles, GraduationCap } from "lucide-react";
import { courses } from "@/lib/courses-data";
import { UserAvatar } from "@/components/user-avatar";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";

export const Route = createFileRoute("/student/team")({
  component: TeamPage,
});

const ME = { id: "me", name: "Sanne Jansen", initials: "SJ" };

type JoinRequest = {
  id: string;
  studentId: string;
  studentName: string;
  initials: string;
  message: string;
};

type TeamMember = { id: string; name: string; initials: string };

type ChatMessage = {
  id: string;
  authorId: string;
  authorName: string;
  initials: string;
  text: string;
  time: string;
};

type TeamRequest = {
  id: string;
  leaderId: string;
  leaderName: string;
  initials: string;
  avatarUrl?: string | null;
  year?: string;
  programme?: string;
  courseId: string;
  hasSkills: string[];
  needsSkills: string[];
  description: string;
  maxSize: number;
  members: TeamMember[];
  joinRequests: JoinRequest[];
  formed: boolean;
  myJoinStatus?: "pending" | "accepted";
  chat: ChatMessage[];
};

const initialChat = (course: string): ChatMessage[] => [
  { id: "c1", authorId: "u1", authorName: "Mark Klaassen", initials: "MK", text: `Hey team! Excited to work on ${course} together 👋`, time: "10:02" },
  { id: "c2", authorId: "u2", authorName: "Tessa Bakker", initials: "TB", text: "Same here! Should we meet in the library tomorrow?", time: "10:05" },
  { id: "c3", authorId: "u1", authorName: "Mark Klaassen", initials: "MK", text: "Works for me. Around 14:00?", time: "10:06" },
];

const seed: TeamRequest[] = [
  {
    id: "t1",
    leaderId: "u1",
    leaderName: "Mark Klaassen",
    initials: "MK",
    year: "Year 2 · Bachelor",
    programme: "Data Science",
    courseId: "data-science",
    hasSkills: ["Python", "pandas", "Statistics"],
    needsSkills: ["Frontend dev", "Data viz"],
    description: "Working on the Kaggle-style midterm project. Looking for someone who can build a small dashboard.",
    maxSize: 4,
    members: [{ id: "u1", name: "Mark Klaassen", initials: "MK" }, { id: "u4", name: "Lars Pieters", initials: "LP" }],
    joinRequests: [],
    formed: false,
    chat: [],
  },
  {
    id: "t2",
    leaderId: "u2",
    leaderName: "Eva Hendriks",
    initials: "EH",
    year: "Year 3 · Bachelor",
    programme: "Industrial Design",
    courseId: "ux-design",
    hasSkills: ["Figma", "User research"],
    needsSkills: ["Prototyper", "Copywriter"],
    description: "Redesigning a public-transport app for the final project. Aim for a polished case study.",
    maxSize: 3,
    members: [{ id: "u2", name: "Eva Hendriks", initials: "EH" }],
    joinRequests: [],
    formed: false,
    chat: [],
  },
  {
    id: "t3",
    leaderId: "u3",
    leaderName: "Daan Bos",
    initials: "DB",
    year: "Year 1 · Master",
    programme: "Strategic Marketing",
    courseId: "marketing-strategy",
    hasSkills: ["Brand strategy", "Presenting"],
    needsSkills: ["Researcher", "Designer"],
    description: "Heineken case competition group. Need teammates who like polished decks and qualitative research.",
    maxSize: 4,
    members: [{ id: "u3", name: "Daan Bos", initials: "DB" }, { id: "u5", name: "Fenna Nieuwenhuis", initials: "FN" }],
    joinRequests: [],
    formed: false,
    chat: [],
  },
  {
    id: "t4",
    leaderId: "u6",
    leaderName: "Tessa Bakker",
    initials: "TB",
    year: "Year 2 · Master",
    programme: "Psychology",
    courseId: "research-methods",
    hasSkills: ["Academic writing", "SPSS"],
    needsSkills: ["Survey design", "Note taker"],
    description: "Mixed-methods study on student wellbeing. Aiming for a publishable paper.",
    maxSize: 3,
    members: [{ id: "u6", name: "Tessa Bakker", initials: "TB" }],
    joinRequests: [],
    formed: false,
    chat: [],
  },
];

const courseName = (id: string) => courses.find((c) => c.id === id)?.name ?? id;
const courseCode = (id: string) => courses.find((c) => c.id === id)?.code ?? "";

function parseSkills(input: string): string[] {
  return input.split(",").map((s) => s.trim()).filter(Boolean);
}

function TeamPage() {
  const [teams, setTeams] = useState<TeamRequest[]>(seed);
  const [createOpen, setCreateOpen] = useState(false);
  const [chatTeamId, setChatTeamId] = useState<string | null>(null);

  // form state
  const [courseId, setCourseId] = useState<string>("");
  const [hasSkills, setHasSkills] = useState("");
  const [needsSkills, setNeedsSkills] = useState("");
  const [description, setDescription] = useState("");
  const [maxSize, setMaxSize] = useState("4");

  const myTeams = useMemo(() => teams.filter((t) => t.leaderId === ME.id), [teams]);
  const openTeams = useMemo(() => teams.filter((t) => t.leaderId !== ME.id && !t.formed), [teams]);
  const chatTeam = teams.find((t) => t.id === chatTeamId);

  const requestToJoin = (teamId: string) => {
    setTeams((prev) =>
      prev.map((t) =>
        t.id === teamId
          ? {
              ...t,
              myJoinStatus: "pending",
              joinRequests: [
                ...t.joinRequests,
                { id: `jr-${Date.now()}`, studentId: ME.id, studentName: ME.name, initials: ME.initials, message: "I'd love to join your team!" },
              ],
            }
          : t,
      ),
    );
    toast.success("Join request sent", { description: "The team leader will review your request." });
  };

  const acceptJoin = (teamId: string, joinId: string) => {
    setTeams((prev) =>
      prev.map((t) => {
        if (t.id !== teamId) return t;
        const jr = t.joinRequests.find((j) => j.id === joinId);
        if (!jr) return t;
        const newMembers = [...t.members, { id: jr.studentId, name: jr.studentName, initials: jr.initials }];
        const formed = newMembers.length >= t.maxSize;
        return {
          ...t,
          members: newMembers,
          joinRequests: t.joinRequests.filter((j) => j.id !== joinId),
          formed,
          chat: formed && t.chat.length === 0 ? initialChat(courseName(t.courseId)) : t.chat,
        };
      }),
    );
    toast.success("Member added");
  };

  const declineJoin = (teamId: string, joinId: string) => {
    setTeams((prev) =>
      prev.map((t) => (t.id === teamId ? { ...t, joinRequests: t.joinRequests.filter((j) => j.id !== joinId) } : t)),
    );
  };

  const markFormed = (teamId: string) => {
    setTeams((prev) =>
      prev.map((t) =>
        t.id === teamId
          ? { ...t, formed: true, chat: t.chat.length === 0 ? initialChat(courseName(t.courseId)) : t.chat }
          : t,
      ),
    );
    toast.success("Team formed!", { description: "Group chat is now open." });
  };

  const sendMessage = (teamId: string, text: string) => {
    if (!text.trim()) return;
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setTeams((prev) =>
      prev.map((t) =>
        t.id === teamId
          ? {
              ...t,
              chat: [...t.chat, { id: `m-${Date.now()}`, authorId: ME.id, authorName: ME.name, initials: ME.initials, text, time }],
            }
          : t,
      ),
    );
  };

  const submitCreate = () => {
    if (!courseId) return toast.error("Please select a course");
    if (!needsSkills.trim()) return toast.error("Add at least one skill you're looking for");
    const max = Math.max(2, Math.min(8, parseInt(maxSize) || 4));
    const newTeam: TeamRequest = {
      id: `t-${Date.now()}`,
      leaderId: ME.id,
      leaderName: ME.name,
      initials: ME.initials,
      courseId,
      hasSkills: parseSkills(hasSkills),
      needsSkills: parseSkills(needsSkills),
      description: description.trim() || "Looking for motivated teammates.",
      maxSize: max,
      members: [{ id: ME.id, name: ME.name, initials: ME.initials }],
      joinRequests: [
        // seed a couple of incoming requests so the leader flow is visible
        { id: `jr-${Date.now()}-1`, studentId: "u9", studentName: "Lotte van der Meer", initials: "LM", message: "Hey! I'd be a good fit — strong in research." },
        { id: `jr-${Date.now()}-2`, studentId: "u10", studentName: "Bram de Wit", initials: "BD", message: "Available evenings. Comfortable with the topic." },
      ],
      formed: false,
      chat: [],
    };
    setTeams((prev) => [newTeam, ...prev]);
    setCreateOpen(false);
    setCourseId(""); setHasSkills(""); setNeedsSkills(""); setDescription(""); setMaxSize("4");
    toast.success("Request created", { description: "You're now the team leader." });
  };

  return (
    <div>
      <div className="mb-6 flex items-start justify-between gap-4">
        <PageHeader title="Find a Team" subtitle="Join an existing team or post your own request" />
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-1 h-4 w-4" /> Create a request</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create a team request</DialogTitle>
              <DialogDescription>You'll become the team leader and review join requests.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Course</Label>
                <Select value={courseId} onValueChange={setCourseId}>
                  <SelectTrigger><SelectValue placeholder="Select a course" /></SelectTrigger>
                  <SelectContent>
                    {courses.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.code} — {c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Your skills <span className="text-muted-foreground">(comma separated)</span></Label>
                <Input placeholder="e.g. design, Figma, presenting" value={hasSkills} onChange={(e) => setHasSkills(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Looking for <span className="text-muted-foreground">(comma separated)</span></Label>
                <Input placeholder="e.g. developer, data analysis" value={needsSkills} onChange={(e) => setNeedsSkills(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea rows={3} placeholder="What are you working on? When do you meet?" value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Max team size</Label>
                <Select value={maxSize} onValueChange={setMaxSize}>
                  <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {[2, 3, 4, 5, 6].map((n) => <SelectItem key={n} value={String(n)}>{n} people</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button onClick={submitCreate}>Post request</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="open">
        <TabsList>
          <TabsTrigger value="open">Open Requests <Badge variant="secondary" className="ml-2">{openTeams.length}</Badge></TabsTrigger>
          <TabsTrigger value="mine">My Team {myTeams.length > 0 && <Badge variant="secondary" className="ml-2">{myTeams.length}</Badge>}</TabsTrigger>
        </TabsList>

        <TabsContent value="open" className="mt-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {openTeams.map((t) => (
              <Card key={t.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <UserAvatar name={t.leaderName} src={t.avatarUrl} className="h-11 w-11" />
                      <div className="min-w-0">
                        <CardTitle className="text-base">{t.leaderName}</CardTitle>
                        {(t.year || t.programme) && (
                          <p className="flex items-center gap-1 text-xs text-muted-foreground">
                            <GraduationCap className="h-3 w-3" />
                            {[t.programme, t.year].filter(Boolean).join(" · ")}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground">{courseCode(t.courseId)} · {courseName(t.courseId)}</p>
                      </div>
                    </div>
                    <Badge variant="secondary" className="shrink-0">
                      <Users className="mr-1 h-3 w-3" />{t.members.length}/{t.maxSize}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">{t.description}</p>
                  <SkillRow label="Has" items={t.hasSkills} tone="has" />
                  <SkillRow label="Needs" items={t.needsSkills} tone="needs" />
                  <Button
                    className="w-full"
                    disabled={t.myJoinStatus === "pending"}
                    onClick={() => requestToJoin(t.id)}
                  >
                    {t.myJoinStatus === "pending" ? "Request sent" : "Request to Join"}
                  </Button>
                </CardContent>
              </Card>
            ))}
            {openTeams.length === 0 && (
              <Card className="sm:col-span-2"><CardContent className="p-8 text-center text-sm text-muted-foreground">No open requests right now. Be the first to post one!</CardContent></Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="mine" className="mt-4">
          {myTeams.length === 0 ? (
            <Card><CardContent className="p-8 text-center text-sm text-muted-foreground">You haven't created any team requests yet. Click "Create a request" to start.</CardContent></Card>
          ) : (
            <div className="space-y-4">
              {myTeams.map((t) => (
                <Card key={t.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <Crown className="h-4 w-4 text-primary" />
                          <CardTitle className="text-base">{courseName(t.courseId)}</CardTitle>
                          <Badge variant="secondary">{courseCode(t.courseId)}</Badge>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">You're the team leader · {t.members.length}/{t.maxSize} members</p>
                      </div>
                      <div className="flex gap-2">
                        {!t.formed && t.members.length >= 2 && (
                          <Button size="sm" variant="outline" onClick={() => markFormed(t.id)}>Mark as formed</Button>
                        )}
                        {t.formed && (
                          <Button size="sm" onClick={() => setChatTeamId(t.id)}>
                            <MessageCircle className="mr-1 h-4 w-4" /> Open chat
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">{t.description}</p>

                    <div>
                      <p className="mb-2 text-xs font-medium text-muted-foreground">Members</p>
                      <div className="flex flex-wrap gap-2">
                        {t.members.map((m) => (
                          <div key={m.id} className="flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-3">
                            <Avatar className="h-6 w-6"><AvatarFallback className="text-[10px]">{m.initials}</AvatarFallback></Avatar>
                            <span className="text-xs font-medium">{m.name}{m.id === ME.id && " (you)"}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="mb-2 text-xs font-medium text-muted-foreground">
                        Incoming requests {t.joinRequests.length > 0 && `(${t.joinRequests.length})`}
                      </p>
                      {t.joinRequests.length === 0 ? (
                        <p className="text-xs text-muted-foreground">No pending requests.</p>
                      ) : (
                        <ul className="space-y-2">
                          {t.joinRequests.map((jr) => (
                            <li key={jr.id} className="flex items-center gap-3 rounded-lg border border-border p-3">
                              <Avatar className="h-9 w-9"><AvatarFallback className="bg-accent text-accent-foreground">{jr.initials}</AvatarFallback></Avatar>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-foreground">{jr.studentName}</p>
                                <p className="truncate text-xs text-muted-foreground">{jr.message}</p>
                              </div>
                              <Button size="sm" variant="outline" onClick={() => declineJoin(t.id, jr.id)}>
                                <X className="h-4 w-4" />
                              </Button>
                              <Button size="sm" onClick={() => acceptJoin(t.id, jr.id)}>
                                <Check className="mr-1 h-4 w-4" /> Accept
                              </Button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Sheet open={!!chatTeamId} onOpenChange={(o) => !o && setChatTeamId(null)}>
        <SheetContent className="flex w-full flex-col p-0 sm:max-w-md">
          {chatTeam && (
            <ChatPanel team={chatTeam} onSend={(text) => sendMessage(chatTeam.id, text)} />
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function SkillRow({ label, items, tone }: { label: string; items: string[]; tone: "has" | "needs" }) {
  if (items.length === 0) return null;
  return (
    <div>
      <p className="mb-1.5 text-xs font-medium text-muted-foreground">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {items.map((s) => (
          <span
            key={s}
            className={
              tone === "has"
                ? "rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-700"
                : "rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700"
            }
          >
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}

function ChatPanel({ team, onSend }: { team: TeamRequest; onSend: (t: string) => void }) {
  const [text, setText] = useState("");
  return (
    <>
      <SheetHeader className="border-b border-border bg-muted/40 px-4 py-3 text-left">
        <SheetTitle className="flex items-center gap-2 text-base">
          <Sparkles className="h-4 w-4 text-primary" />
          {courseName(team.courseId)} team
        </SheetTitle>
        <SheetDescription className="text-xs">
          {team.members.length} members · {team.members.map((m) => m.name.split(" ")[0]).join(", ")}
        </SheetDescription>
      </SheetHeader>
      <div className="flex-1 space-y-3 overflow-y-auto bg-muted/30 p-4">
        {team.chat.map((m) => {
          const mine = m.authorId === ME.id;
          return (
            <div key={m.id} className={`flex gap-2 ${mine ? "flex-row-reverse" : ""}`}>
              <Avatar className="h-7 w-7 shrink-0">
                <AvatarFallback className="bg-accent text-[10px] text-accent-foreground">{m.initials}</AvatarFallback>
              </Avatar>
              <div className={`max-w-[75%] ${mine ? "items-end text-right" : ""}`}>
                <p className="mb-0.5 text-[10px] text-muted-foreground">{mine ? "You" : m.authorName} · {m.time}</p>
                <div className={`inline-block rounded-2xl px-3 py-2 text-sm ${mine ? "bg-primary text-primary-foreground" : "bg-card text-foreground border border-border"}`}>
                  {m.text}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <form
        className="flex items-center gap-2 border-t border-border bg-background p-3"
        onSubmit={(e) => { e.preventDefault(); onSend(text); setText(""); }}
      >
        <Input placeholder="Type a message…" value={text} onChange={(e) => setText(e.target.value)} />
        <Button type="submit" size="icon"><Send className="h-4 w-4" /></Button>
      </form>
    </>
  );
}
