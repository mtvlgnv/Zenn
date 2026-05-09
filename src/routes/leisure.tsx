import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { AuthGuard } from "@/components/auth-guard";
import { studentNavItems, teacherNavItems, studentNavGroups, teacherNavGroups, dailyNavItems } from "@/lib/nav-items";
import { useAuth } from "@/lib/auth-context";

function LeisureShell() {
  const { profile } = useAuth();
  const isTeacher = profile?.role === "teacher";
  return (
    <AppShell
      brandSubtitle="What's on"
      groupLabel={isTeacher ? "Teacher" : "Student"}
      items={isTeacher ? teacherNavItems : studentNavItems}
      groups={isTeacher ? teacherNavGroups : studentNavGroups}
      topItems={dailyNavItems}
    />
  );
}

export const Route = createFileRoute("/leisure")({
  component: () => (
    <AuthGuard>
      <LeisureShell />
    </AuthGuard>
  ),
});
