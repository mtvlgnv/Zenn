import { format, formatDistanceToNowStrict, isToday, isTomorrow, isThisWeek, isThisMonth } from "date-fns";

export const longMasthead = (d: Date | string) =>
  format(new Date(d), "EEEE · d MMMM yyyy").toUpperCase();

export const shortDay = (d: Date | string) => format(new Date(d), "EEE").toUpperCase();
export const dayNum = (d: Date | string) => format(new Date(d), "dd");
export const monthShort = (d: Date | string) => format(new Date(d), "MMM").toUpperCase();
export const timeRange = (start: Date | string, end?: Date | string | null) => {
  const s = format(new Date(start), "HH:mm");
  if (!end) return s;
  return `${s} — ${format(new Date(end), "HH:mm")}`;
};
export const longCardDate = (d: Date | string) =>
  format(new Date(d), "d MMM").toUpperCase();
export const relative = (d: Date | string) =>
  formatDistanceToNowStrict(new Date(d), { addSuffix: true });

export type TimeFilter = "all" | "today" | "tomorrow" | "week" | "month";
export function matchesTime(d: Date | string, f: TimeFilter) {
  const date = new Date(d);
  if (f === "all") return true;
  if (f === "today") return isToday(date);
  if (f === "tomorrow") return isTomorrow(date);
  if (f === "week") return isThisWeek(date, { weekStartsOn: 1 });
  if (f === "month") return isThisMonth(date);
  return true;
}
