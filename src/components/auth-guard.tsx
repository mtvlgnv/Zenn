import { useEffect, type ReactNode } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth-context";

export function AuthGuard({
  children,
  requireRole,
}: {
  children: ReactNode;
  requireRole?: "student" | "teacher";
}) {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (loading) return;
    if (!user) {
      navigate({ to: "/login", search: { redirect: pathname } as never });
      return;
    }
    if (requireRole && profile && profile.role !== requireRole) {
      navigate({
        to: profile.role === "teacher" ? "/teacher/courses" : "/student/courses",
      });
    }
  }, [loading, user, profile, requireRole, navigate, pathname]);

  if (loading || !user || (requireRole && !profile)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-muted-foreground">
            Loading…
          </span>
          <span className="block h-px w-16 overflow-hidden bg-border">
            <span className="block h-full w-1/2 animate-pulse bg-foreground" />
          </span>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
