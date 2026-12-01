import { CURRENT_MONTH_INDEX, CURRENT_YEAR, CURRENT_MONTH_LABEL } from "./sales-data";

// ---------------------------------------------------------------------------
// RBM PERSONAL SCHEDULE — shared by the Overview "Upcoming Regional Schedule"
// widget and the dedicated /rbm/planner page, so both always show the exact
// same events instead of drifting apart with separate mock objects.
//
// Scope is intentionally personal: the RBM's own 1:1s, region syncs, audits,
// and QBRs — NOT the wider ASM team's joint-visit logs or route-planning
// items (those live in Route Planning / Approvals instead).
// ---------------------------------------------------------------------------

export type ScheduleCategory = "meeting" | "audit" | "visit" | "task";

/** Quick-select options in the Add Event type field. Custom text is also allowed. */
export const ASSIGNABLE_EVENT_TYPES = ["Meeting", "Visit"] as const;
export type AssignableEventType = (typeof ASSIGNABLE_EVENT_TYPES)[number];

export function isAssignableEventType(type: string): type is AssignableEventType {
  return ASSIGNABLE_EVENT_TYPES.includes(type.trim() as AssignableEventType);
}

export interface ScheduleEvent {
  id: string;
  /** Day-of-month. Combined with month/year so events don't leak across months. */
  day: number;
  month?: number;
  year?: number;
  time: string;
  title: string;
  /** Freeform type label. Known values (Meeting, Visit, Audit, Task) get colored badges. */
  category: string;
  notes: string;
  attendees: string;
  asmAssigned: string;
  status: "Upcoming" | "Completed";
}

// This mock calendar's own "today" reference — deliberately independent of
// sales-data's MOCK_TODAY_DATE (28), which drives a different subsystem (the
// 48h sales window / KOL nudge timing). Kept at 5 to match the pre-existing
// "TODAY" badge already shown on the Overview widget.
export const MOCK_TODAY_DAY = 5;

export { CURRENT_MONTH_INDEX, CURRENT_YEAR, CURRENT_MONTH_LABEL };

export const CATEGORY_META: Record<ScheduleCategory, { label: string; badgeBg: string; badgeText: string; dot: string }> = {
  meeting: { label: "Meeting", badgeBg: "bg-purple-50 border-purple-200", badgeText: "text-purple-700", dot: "bg-purple-500" },
  audit: { label: "Audit", badgeBg: "bg-orange-50 border-orange-200", badgeText: "text-orange-700", dot: "bg-orange-500" },
  visit: { label: "Visit", badgeBg: "bg-blue-50 border-blue-200", badgeText: "text-blue-700", dot: "bg-blue-500" },
  task: { label: "Task", badgeBg: "bg-emerald-50 border-emerald-200", badgeText: "text-emerald-700", dot: "bg-emerald-500" },
};

const CUSTOM_TYPE_META = {
  label: "",
  badgeBg: "bg-slate-50 border-slate-200",
  badgeText: "text-slate-600",
  dot: "bg-slate-400",
};

export function getTypeMeta(type: string) {
  const key = type.trim().toLowerCase() as ScheduleCategory;
  if (key && key in CATEGORY_META) return CATEGORY_META[key];
  return { ...CUSTOM_TYPE_META, label: type.trim() };
}

export const seniorManagers = [
  { id: "SM-01", name: "Vikram Shah" },
  { id: "SM-02", name: "Nandita Krishnan" },
];

export const initialScheduleEvents: ScheduleEvent[] = [
  {
    id: "SCH-01",
    day: 4,
    time: "Full Day",
    title: "Regional Strategy Offsite",
    category: "Meeting",
    notes: "Leela Palace Convention Center, Bengaluru",
    attendees: "All 8 ASMs + RBM",
    asmAssigned: "All ASMs",
    status: "Completed",
  },
  {
    id: "SCH-02",
    day: 5,
    time: "11:00 AM – 12:30 PM",
    title: "ASM Performance Sync",
    category: "Meeting",
    notes: "Google Meet / Virtual Hub",
    attendees: "All 8 ASMs",
    asmAssigned: "All ASMs",
    status: "Upcoming",
  },
  {
    id: "SCH-03",
    day: 5,
    time: "02:00 PM – 03:00 PM",
    title: "Territory Audit — Bengaluru East",
    category: "Audit",
    notes: "Bengaluru East micro-territory",
    attendees: "ASM Rajeev Menon",
    asmAssigned: "Rajeev Menon",
    status: "Upcoming",
  },
  {
    id: "SCH-04",
    day: 9,
    time: "03:00 PM",
    title: "Quarterly Business Review with CEO",
    category: "Meeting",
    notes: "HQ Boardroom, Level 12",
    attendees: "CEO, Senior Manager",
    asmAssigned: "N/A",
    status: "Upcoming",
  },
  {
    id: "SCH-05",
    day: 14,
    time: "10:00 AM",
    title: "BLR-02 Boundary Verification Visit",
    category: "Visit",
    notes: "BLR-02, Jayanagar",
    attendees: "ASM Priya Nair",
    asmAssigned: "Priya Nair",
    status: "Upcoming",
  },
  {
    id: "SCH-06",
    day: 21,
    time: "04:00 PM",
    title: "ASM 1:1 — Rajeev Menon (Improvement Plan)",
    category: "Meeting",
    notes: "RBM Office, Cabin 3",
    attendees: "Rajeev Menon",
    asmAssigned: "Rajeev Menon",
    status: "Upcoming",
  },
  {
    id: "SCH-07",
    day: 28,
    time: "05:00 PM",
    title: "Month-End Sales Rollup Review",
    category: "Meeting",
    notes: "Google Meet / Virtual Hub",
    attendees: "All 8 ASMs",
    asmAssigned: "All ASMs",
    status: "Upcoming",
  },
];

export function eventMatchesDate(event: ScheduleEvent, date: Date): boolean {
  const month = event.month ?? CURRENT_MONTH_INDEX;
  const year = event.year ?? CURRENT_YEAR;
  return event.day === date.getDate() && month === date.getMonth() && year === date.getFullYear();
}

export function getEventsForDay(
  events: ScheduleEvent[],
  day: number,
  month = CURRENT_MONTH_INDEX,
  year = CURRENT_YEAR
): ScheduleEvent[] {
  return events.filter((e) => {
    const em = e.month ?? CURRENT_MONTH_INDEX;
    const ey = e.year ?? CURRENT_YEAR;
    return e.day === day && em === month && ey === year;
  });
}

export function getEventsForDate(events: ScheduleEvent[], date: Date): ScheduleEvent[] {
  return events.filter((e) => eventMatchesDate(e, date));
}

/** Mock wall-clock on MOCK_TODAY_DAY — 10:00 AM, so morning slots today are still bookable. */
export const MOCK_NOW_MINUTES = 10 * 60;

export function getMockToday(): Date {
  const d = new Date(CURRENT_YEAR, CURRENT_MONTH_INDEX, MOCK_TODAY_DAY);
  d.setHours(10, 0, 0, 0);
  return d;
}

export function startOfDayMs(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

export function isSameCalendarDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function isPastDate(date: Date, today = getMockToday()): boolean {
  return startOfDayMs(date) < startOfDayMs(today);
}

export function isTodayDate(date: Date, today = getMockToday()): boolean {
  return isSameCalendarDay(date, today);
}

/** Start of a window like "11:00 AM – 12:30 PM" or "03:00 PM", in minutes from midnight. */
export function parseTimeWindowStartMinutes(time: string): number | null {
  const cleaned = time.replace(/[–—]/g, "-");
  const match = cleaned.match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/i);
  if (!match) return null;
  let hours = parseInt(match[1], 10);
  const minutes = match[2] ? parseInt(match[2], 10) : 0;
  const mer = match[3].toUpperCase();
  if (mer === "PM" && hours !== 12) hours += 12;
  if (mer === "AM" && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

export function canScheduleAt(date: Date, time?: string): { ok: boolean; reason?: string } {
  if (isPastDate(date)) {
    return { ok: false, reason: "Past dates cannot be scheduled. Choose today or a future date." };
  }
  if (time && isTodayDate(date)) {
    const start = parseTimeWindowStartMinutes(time);
    if (start !== null && start < MOCK_NOW_MINUTES) {
      return { ok: false, reason: "That time has already passed today. Choose a later time window." };
    }
  }
  return { ok: true };
}

export function eventDate(event: ScheduleEvent): Date {
  return new Date(event.year ?? CURRENT_YEAR, event.month ?? CURRENT_MONTH_INDEX, event.day);
}

export function compareEventsByDateTime(a: ScheduleEvent, b: ScheduleEvent): number {
  const byDay = startOfDayMs(eventDate(a)) - startOfDayMs(eventDate(b));
  if (byDay !== 0) return byDay;
  return (parseTimeWindowStartMinutes(a.time) ?? 0) - (parseTimeWindowStartMinutes(b.time) ?? 0);
}

export function getTodayEvents(events: ScheduleEvent[]): ScheduleEvent[] {
  return getEventsForDate(events, getMockToday()).sort(compareEventsByDateTime);
}

function endOfSundayWeek(from = getMockToday()): Date {
  const d = new Date(from);
  const dayOfWeek = d.getDay();
  const add = dayOfWeek === 0 ? 0 : 7 - dayOfWeek;
  d.setDate(d.getDate() + add);
  d.setHours(23, 59, 59, 999);
  return d;
}

/** Events after today through Sunday of the current week. */
export function getRestOfWeekEvents(events: ScheduleEvent[]): ScheduleEvent[] {
  const todayMs = startOfDayMs(getMockToday());
  const weekEndMs = startOfDayMs(endOfSundayWeek());
  return events
    .filter((e) => {
      const ms = startOfDayMs(eventDate(e));
      return ms > todayMs && ms <= weekEndMs;
    })
    .sort(compareEventsByDateTime);
}

/** Upcoming events after today, earliest first. Used to fill the Overview "Coming up" list. */
export function getComingUpEvents(events: ScheduleEvent[], limit: number): ScheduleEvent[] {
  const todayMs = startOfDayMs(getMockToday());
  return events
    .filter((e) => startOfDayMs(eventDate(e)) > todayMs)
    .sort(compareEventsByDateTime)
    .slice(0, limit);
}

/** Distinct upcoming days (>= MOCK_TODAY_DAY), earliest first. */
export function getUpcomingDays(events: ScheduleEvent[], limit: number): number[] {
  const days = Array.from(
    new Set(
      events
        .filter((e) => {
          const month = e.month ?? CURRENT_MONTH_INDEX;
          const year = e.year ?? CURRENT_YEAR;
          return month === CURRENT_MONTH_INDEX && year === CURRENT_YEAR && e.day >= MOCK_TODAY_DAY;
        })
        .map((e) => e.day)
    )
  );
  return days.sort((a, b) => a - b).slice(0, limit);
}
