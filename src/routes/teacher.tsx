import { createFileRoute, redirect } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { AuthGuard } from "@/components/auth-guard";
import { teacherNavItems, teacherNavGroups, dailyNavItems } from "@/lib/nav-items";

export const Route = createFileRoute("/teacher")({
  beforeLoad: ({ location }) => {
    if (location.pathname === "/teacher" || location.pathname === "/teacher/") {
      throw redirect({ to: "/teacher/courses" });
    }
  },
  component: () => (
    <AuthGuard requireRole="teacher">
      <AppShell brandSubtitle="Teacher dashboard" groupLabel="Teacher" items={teacherNavItems} groups={teacherNavGroups} topItems={dailyNavItems} />
    </AuthGuard>
  ),
});
