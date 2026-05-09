import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { LogOut, Settings, type LucideIcon } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";
import { ZennMark } from "@/components/zenn-mark";
import { useAuth } from "@/lib/auth-context";

export type NavItem = { title: string; url: string; icon: LucideIcon };
export type NavGroup = { label: string; items: NavItem[] };

export function AppShell({
  brandSubtitle,
  groupLabel,
  items,
  groups,
  topItems,
  topLabel = "Daily",
  children,
}: {
  brandSubtitle: string;
  groupLabel: string;
  items: NavItem[];
  groups?: NavGroup[];
  topItems?: NavItem[];
  topLabel?: string;
  children?: React.ReactNode;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isStudent = pathname.startsWith("/student");
  const isTeacher = pathname.startsWith("/teacher");

  const renderItems = (list: NavItem[]) => (
    <SidebarMenu className="gap-0.5">
      {list.map((item) => {
        const active = pathname === item.url || pathname.startsWith(item.url + "/");
        return (
          <SidebarMenuItem key={item.url}>
            <NavLinkItem item={item} active={active} />
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <Sidebar
          collapsible="icon"
          className="border-r border-border bg-background [&>div]:bg-background"
        >
          <SidebarHeader className="bg-background">
            <Link to="/" className="flex items-center gap-2.5 px-2 py-3">
              <ZennMark size={32} className="text-foreground" />
              <div className="flex flex-col leading-tight group-data-[collapsible=icon]:hidden">
                <span className="font-serif text-base italic text-foreground">Zenn</span>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  {brandSubtitle}
                </span>
              </div>
            </Link>
          </SidebarHeader>

          <SidebarContent className="bg-background">
            {topItems && topItems.length > 0 && (
              <SidebarGroup>
                <GroupLabel label={topLabel} />
                <SidebarGroupContent>{renderItems(topItems)}</SidebarGroupContent>
              </SidebarGroup>
            )}
            {groups && groups.length > 0 ? (
              groups.map((g) => (
                <SidebarGroup key={g.label}>
                  <GroupLabel label={g.label} />
                  <SidebarGroupContent>{renderItems(g.items)}</SidebarGroupContent>
                </SidebarGroup>
              ))
            ) : (
              <SidebarGroup>
                <GroupLabel label={groupLabel} />
                <SidebarGroupContent>{renderItems(items)}</SidebarGroupContent>
              </SidebarGroup>
            )}
          </SidebarContent>

          <SidebarFooter className="bg-background">
            <SidebarUserBlock />
            <SettingsLink />
          </SidebarFooter>
        </Sidebar>

        <div className="flex flex-1 flex-col">
          <header className="sticky top-0 z-10 flex h-12 items-center gap-4 border-b border-border bg-background/85 px-4 backdrop-blur">
            <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
            <nav className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em]">
              <Link
                to="/student/courses"
                className={cn(
                  "transition-colors",
                  isStudent ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                Student
              </Link>
              <span className="text-muted-foreground/60">/</span>
              <Link
                to="/teacher/courses"
                className={cn(
                  "transition-colors",
                  isTeacher ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                Teacher
              </Link>
            </nav>
            <div className="ml-auto">
              <ThemeToggle />
            </div>
          </header>
          <main className="flex-1 px-6 py-8 sm:px-10 sm:py-10">
            <div className="mx-auto w-full max-w-6xl">
              {children ?? <Outlet />}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function GroupLabel({ label }: { label: string }) {
  const { state } = useSidebar();
  if (state === "collapsed") return null;
  return (
    <div className="mt-2 flex items-center gap-2 px-3 pb-2">
      <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
        {label}
      </span>
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

function NavLinkItem({ item, active }: { item: NavItem; active: boolean }) {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const Icon = item.icon;
  return (
    <Link
      to={item.url}
      className={cn(
        "group/link relative flex items-center gap-3 px-3 py-2 text-sm transition-colors",
        "before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-[2px] before:bg-primary before:transition-opacity",
        active
          ? "font-medium text-foreground before:opacity-100"
          : "text-muted-foreground before:opacity-0 hover:text-foreground",
      )}
    >
      <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
      {!collapsed && <span className="truncate">{item.title}</span>}
    </Link>
  );
}

export function PageHeader({
  title,
  subtitle,
  eyebrow = "// SEMESTER 2 · 2025–2026",
}: {
  title: string;
  subtitle?: string;
  eyebrow?: string;
}) {
  return (
    <div className="mb-8 border-b border-border pb-6">
      {eyebrow && (
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
          {eyebrow}
        </p>
      )}
      <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
        {title}
      </h1>
      {subtitle && (
        <p className="mt-3 max-w-prose text-base text-muted-foreground">{subtitle}</p>
      )}
    </div>
  );
}

function SidebarUserBlock() {
  const { state } = useSidebar();
  const { profile, user, signOut } = useAuth();
  if (state === "collapsed") {
    return (
      <button
        onClick={signOut}
        className="mx-auto my-2 grid h-8 w-8 place-items-center text-muted-foreground hover:text-foreground"
        title="Sign out"
        aria-label="Sign out"
      >
        <LogOut className="h-4 w-4" strokeWidth={1.5} />
      </button>
    );
  }
  const firstName = (profile?.full_name ?? user?.email ?? "").split(" ")[0] || "—";
  return (
    <div className="mt-2 border-t border-border px-3 pb-3 pt-3">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">{firstName}</p>
          {profile?.role && (
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              {profile.role}
            </p>
          )}
        </div>
        <button
          onClick={signOut}
          className="inline-flex h-7 items-center gap-1.5 rounded-sm border border-border px-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
        >
          <LogOut className="h-3 w-3" strokeWidth={1.5} />
          Sign out
        </button>
      </div>
    </div>
  );
}

function SettingsLink() {
  const { state } = useSidebar();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const active = pathname === "/settings" || pathname.startsWith("/settings/");
  const collapsed = state === "collapsed";
  return (
    <div className={cn("mt-2 border-t border-border pt-2", collapsed && "px-0")}>
      <Link
        to="/settings"
        className={cn(
          "group/link relative flex items-center gap-3 px-3 py-2 text-sm transition-colors",
          "before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-[2px] before:bg-primary before:transition-opacity",
          active
            ? "font-medium text-foreground before:opacity-100"
            : "text-muted-foreground before:opacity-0 hover:text-foreground",
        )}
      >
        <Settings className="h-4 w-4 shrink-0" strokeWidth={1.5} />
        {!collapsed && <span className="truncate">Settings</span>}
      </Link>
    </div>
  );
}
