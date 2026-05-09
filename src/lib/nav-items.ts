import { BookOpen, Users, Map, Newspaper, Sparkles, NotebookPen, CalendarClock, Sparkle, Upload, Megaphone, FileCheck, UserCircle, Store, CalendarDays } from "lucide-react";
import type { NavItem } from "@/components/app-shell";

export const dailyNavItems: NavItem[] = [
  { title: "News", url: "/news", icon: Newspaper },
  { title: "Leisure", url: "/leisure", icon: Sparkles },
];

export type NavGroup = { label: string; items: NavItem[] };

export const studentNavItems: NavItem[] = [
  { title: "Courses", url: "/student/courses", icon: BookOpen },
  { title: "My Schedule", url: "/student/schedule", icon: CalendarDays },
  { title: "Find a Team", url: "/student/team", icon: Users },
  { title: "Deadlines", url: "/student/deadlines", icon: CalendarClock },
  { title: "Assignment Checker", url: "/student/checker", icon: Sparkle },
  { title: "My Notes", url: "/student/notes", icon: NotebookPen },
  { title: "Campus Map", url: "/student/map", icon: Map },
  { title: "Marketplace", url: "/market", icon: Store },
  { title: "My Profile", url: "/student/profile", icon: UserCircle },
];

export const studentNavGroups: NavGroup[] = [
  {
    label: "// COURSEWORK",
    items: [
      { title: "Courses", url: "/student/courses", icon: BookOpen },
      { title: "My Schedule", url: "/student/schedule", icon: CalendarDays },
      { title: "Find a Team", url: "/student/team", icon: Users },
      { title: "Deadlines", url: "/student/deadlines", icon: CalendarClock },
      { title: "Assignment Checker", url: "/student/checker", icon: Sparkle },
      { title: "My Notes", url: "/student/notes", icon: NotebookPen },
    ],
  },
  {
    label: "// CAMPUS",
    items: [
      { title: "Campus Map", url: "/student/map", icon: Map },
      { title: "Marketplace", url: "/market", icon: Store },
    ],
  },
  {
    label: "// ME",
    items: [{ title: "My Profile", url: "/student/profile", icon: UserCircle }],
  },
];

export const teacherNavItems: NavItem[] = [
  { title: "My Courses", url: "/teacher/courses", icon: BookOpen },
  { title: "Upload Materials", url: "/teacher/upload", icon: Upload },
  { title: "Announcements", url: "/teacher/announcements", icon: Megaphone },
  { title: "Marketplace", url: "/market", icon: Store },
  { title: "Submissions", url: "/teacher/submissions", icon: FileCheck },
  { title: "My Profile", url: "/teacher/profile", icon: UserCircle },
];

export const teacherNavGroups: NavGroup[] = [
  {
    label: "// TEACHING",
    items: [
      { title: "My Courses", url: "/teacher/courses", icon: BookOpen },
      { title: "Upload Materials", url: "/teacher/upload", icon: Upload },
      { title: "Announcements", url: "/teacher/announcements", icon: Megaphone },
      { title: "Submissions", url: "/teacher/submissions", icon: FileCheck },
    ],
  },
  {
    label: "// CAMPUS",
    items: [{ title: "Marketplace", url: "/market", icon: Store }],
  },
  {
    label: "// ME",
    items: [{ title: "My Profile", url: "/teacher/profile", icon: UserCircle }],
  },
];
