import { createFileRoute, redirect } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { AuthGuard } from "@/components/auth-guard";
import { studentNavItems, studentNavGroups, dailyNavItems } from "@/lib/nav-items";

export const Route = createFileRoute("/student")({
  beforeLoad: ({ location }) => {
    if (location.pathname === "/student" || location.pathname === "/student/") {
      throw redirect({ to: "/student/courses" });
    }
  },
  component: () => (
    <AuthGuard requireRole="student">
      <AppShell
        brandSubtitle="Student dashboard"
        groupLabel="Student"
        items={studentNavItems}
        groups={studentNavGroups}
        topItems={dailyNavItems}
      />
    </AuthGuard>
  ),
});
