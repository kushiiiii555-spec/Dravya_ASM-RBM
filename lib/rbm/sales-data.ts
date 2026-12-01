import { asmDirectory } from "./asm-data";

export type SalesStatus = "submitted" | "pending" | "locked" | "extended";

export interface SalesEntry {
  asmId: string;
  status: SalesStatus;
  amount: number | null;
  /** epoch ms — only set while status === "extended" */
  extensionDeadline?: number;
  /** consecutive months this ASM has ended in "locked" with no resolution */
  missedStreak: number;
}

export const CURRENT_MONTH_INDEX = 8; // September (0-indexed) — matches the rest of the app's Sept 2026 "today"
export const CURRENT_YEAR = 2026;

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const CURRENT_MONTH_LABEL = `${MONTH_NAMES[CURRENT_MONTH_INDEX]} ${CURRENT_YEAR}`;

// Mock "today" within the current month — pinned near month-end so
// month-end-proximity features (the 72h KOL nudge, the sales entry lock
// window) are visibly active in this demo without wiring a real live clock.
const MOCK_TODAY_DATE = 28; // Sept 28, 2026

/** Days remaining until the current month closes (0 on the last day). */
export function getDaysLeftInMonth(): number {
  const lastDayOfMonth = new Date(CURRENT_YEAR, CURRENT_MONTH_INDEX + 1, 0).getDate();
  return Math.max(0, lastDayOfMonth - MOCK_TODAY_DATE);
}

/**
 * True from day 15 of the current month onward. Gates the Chronic Failure
 * alert — an MR gets a fair two-week grace period at the start of a new
 * month to fix last month's miss before it counts as a systemic failure.
 */
export function isMidMonthOrLater(): boolean {
  return MOCK_TODAY_DATE >= 15;
}

// Mirrors the "Month-End Lock" banner shown in the Sales dialog — same
// constant reused so the Deadline Violation alert on the Overview dashboard
// never disagrees with the countdown shown inside the Sales dialog itself.
export const MOCK_WINDOW_HOURS_REMAINING = 14;

// Deliberately shows every badge state at once so the UI can be verified
// end-to-end: 5 submitted, 1 still pending (within window), 1 mid-extension,
// 1 locked + already flagged for a 2nd consecutive miss.
export const initialThisMonthSales: SalesEntry[] = [
  { asmId: "ASM-01", status: "submitted", amount: 310000, missedStreak: 0 },
  { asmId: "ASM-02", status: "submitted", amount: 280000, missedStreak: 0 },
  { asmId: "ASM-03", status: "submitted", amount: 255000, missedStreak: 0 },
  { asmId: "ASM-04", status: "submitted", amount: 230000, missedStreak: 0 },
  { asmId: "ASM-05", status: "submitted", amount: 205000, missedStreak: 0 },
  { asmId: "ASM-06", status: "pending", amount: null, missedStreak: 0 },
  { asmId: "ASM-07", status: "extended", amount: null, missedStreak: 0 },
  { asmId: "ASM-08", status: "locked", amount: null, missedStreak: 2 },
];

export const initialThisMonthTotal = initialThisMonthSales
  .filter((e) => e.status === "submitted")
  .reduce((sum, e) => sum + (e.amount ?? 0), 0);

export const initialSubmittedCount = initialThisMonthSales.filter((e) => e.status === "submitted").length;

export const MAX_MONTHS_BACK = 12;

/** e.g. getMonthLabel(1) → "August 2026" */
export function getMonthLabel(monthsAgo: number): string {
  const d = new Date(CURRENT_YEAR, CURRENT_MONTH_INDEX - monthsAgo, 1);
  return `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;
}

/** e.g. getMonthCloseDate(1) → "Aug 31, 2026" (last day of that month) */
export function getMonthCloseDate(monthsAgo: number): string {
  const d = new Date(CURRENT_YEAR, CURRENT_MONTH_INDEX - monthsAgo + 1, 0);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export interface HistoricalEntry {
  asmId: string;
  submitted: boolean;
  amount: number;
}

/**
 * Deterministic (not random on every call) pseudo-history generator so past
 * months look realistic without hand-authoring 96 data points. Lower
 * -compliance ASMs are more likely to show a missed month, same as real life.
 */
export function getHistoricalMonth(monthsAgo: number): HistoricalEntry[] {
  return asmDirectory.map((asm, i) => {
    const seed = (i * 11 + monthsAgo * 17) % 23;
    const missed = asm.compliance < 75 && seed % 6 === 0;
    const base = 140000 + asm.sales * 1700 + asm.compliance * 800;
    const swing = ((seed - 11) / 11) * 35000;
    const amount = missed ? 0 : Math.max(70000, Math.round((base + swing) / 5000) * 5000);
    return { asmId: asm.id, submitted: !missed, amount };
  });
}

export function formatRupees(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(2).replace(/\.00$/, "")}L`;
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function formatDurationMs(ms: number): string {
  if (ms <= 0) return "0m";
  const totalMinutes = Math.floor(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours <= 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

export function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`;
}

// ---------------------------------------------------------------------------
// SALES DATA COMMAND CENTER — audit / target / trend helpers
// ---------------------------------------------------------------------------
// Filing statuses on initialThisMonthSales stay the Overview source of truth
// (5 submitted / 1 pending / 1 extended / 1 locked, ₹12.80L). The command
// center clones those rows, then layers targets, units, and RBM audit state.

/** Average rupee value of one unit — keeps unit % in line with rupee %. */
export const UNIT_VALUE = 500;

export type SalesAuditStatus = "unreviewed" | "approved" | "rejected";

export interface AsmSalesTarget {
  amount: number;
  units: number;
}

/**
 * This-month targets. Sum = ₹17.75L / 3,550 units so current submitted
 * achievement (₹12.80L) lands at ~72% regionally, with Priya at ~112%.
 */
export const ASM_SALES_TARGETS: Record<string, AsmSalesTarget> = {
  "ASM-01": { amount: 277000, units: 554 },
  "ASM-02": { amount: 300000, units: 600 },
  "ASM-03": { amount: 280000, units: 560 },
  "ASM-04": { amount: 270000, units: 540 },
  "ASM-05": { amount: 260000, units: 520 },
  "ASM-06": { amount: 140000, units: 280 },
  "ASM-07": { amount: 130000, units: 260 },
  "ASM-08": { amount: 118000, units: 236 },
};

/** Fixed regional target for the current month — KPI % always uses this, not next-month edits. */
export const REGIONAL_MONTHLY_TARGET = Object.values(ASM_SALES_TARGETS).reduce(
  (sum, target) => sum + target.amount,
  0
);

export interface SalesCommandRow {
  asmId: string;
  filingStatus: SalesStatus;
  amount: number | null;
  units: number | null;
  targetAmount: number;
  targetUnits: number;
  nextTargetAmount: number;
  nextTargetUnits: number;
  auditStatus: SalesAuditStatus;
  rejectReason: string;
}

const PRE_APPROVED_ASM_IDS = new Set(["ASM-01", "ASM-02", "ASM-03"]);

export function unitsFromAmount(amount: number | null): number | null {
  if (amount == null) return null;
  return Math.round(amount / UNIT_VALUE);
}

export function buildSalesCommandRows(): SalesCommandRow[] {
  return initialThisMonthSales.map((entry) => {
    const target = ASM_SALES_TARGETS[entry.asmId] ?? { amount: 0, units: 0 };
    const approved = entry.status === "submitted" && PRE_APPROVED_ASM_IDS.has(entry.asmId);
    return {
      asmId: entry.asmId,
      filingStatus: entry.status,
      amount: entry.amount,
      units: unitsFromAmount(entry.amount),
      targetAmount: target.amount,
      targetUnits: target.units,
      nextTargetAmount: target.amount,
      nextTargetUnits: target.units,
      auditStatus: approved ? "approved" : "unreviewed",
      rejectReason: "",
    };
  });
}

export interface PlanningMonth {
  id: string;
  year: number;
  monthIndex: number;
  label: string;
  shortLabel: string;
}

export function makePlanningMonth(year: number, monthIndex: number): PlanningMonth {
  const d = new Date(year, monthIndex, 1);
  return {
    id: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
    year: d.getFullYear(),
    monthIndex: d.getMonth(),
    label: `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`,
    shortLabel: MONTH_NAMES[d.getMonth()].slice(0, 3),
  };
}

export function shiftPlanningMonth(month: PlanningMonth, delta: number): PlanningMonth {
  return makePlanningMonth(month.year, month.monthIndex + delta);
}

/** First month the RBM can still edit — October 2026, after the live Sept mock. */
export const FIRST_EDITABLE_PLAN_MONTH = makePlanningMonth(CURRENT_YEAR, CURRENT_MONTH_INDEX + 1);

export function isPlanMonthReadOnly(month: PlanningMonth): boolean {
  if (month.year < FIRST_EDITABLE_PLAN_MONTH.year) return true;
  if (month.year > FIRST_EDITABLE_PLAN_MONTH.year) return false;
  return month.monthIndex < FIRST_EDITABLE_PLAN_MONTH.monthIndex;
}

export function getOverviewMonths(cursor: PlanningMonth): PlanningMonth[] {
  return [0, 1, 2, 3, 4, 5].map((offset) => shiftPlanningMonth(cursor, offset));
}

/** First month in the planner; later months lazy-load from previous-month actuals. */
export const PLANNING_MONTHS: PlanningMonth[] = [0, 1, 2].map((offset) =>
  shiftPlanningMonth(FIRST_EDITABLE_PLAN_MONTH, offset)
);

export interface MonthPlanCell {
  value: number | null;
  previousMonthAchieved: number | null;
  sent: boolean;
}

export interface TargetPlanRow {
  asmId: string;
  months: Record<string, MonthPlanCell>;
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

/** Actuals for a calendar month. Live Sept uses filed sales; other past months use history. */
export function getAsmMonthActual(asmId: string, monthIndex: number, year: number): number | null {
  if (year === CURRENT_YEAR && monthIndex === CURRENT_MONTH_INDEX) {
    return initialThisMonthSales.find((entry) => entry.asmId === asmId)?.amount ?? null;
  }
  const monthsAgo = (CURRENT_YEAR - year) * 12 + CURRENT_MONTH_INDEX - monthIndex;
  if (monthsAgo < 0) return null;
  const hist = getHistoricalMonth(monthsAgo).find((row) => row.asmId === asmId);
  if (!hist?.submitted || hist.amount <= 0) return null;
  return hist.amount;
}

export function achievementPct(achieved: number | null, target: number): number | null {
  if (achieved == null || target <= 0) return null;
  return (achieved / target) * 100;
}

export function variancePct(achieved: number | null, target: number): number | null {
  if (achieved == null || target <= 0) return null;
  return ((achieved - target) / target) * 100;
}

export function formatPct(value: number, digits = 0): string {
  const abs = Math.abs(value).toFixed(digits);
  return `${abs.replace(/\.0$/, "")}%`;
}

export function formatSignedPct(value: number, digits = 0): string {
  const prefix = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${prefix}${formatPct(value, digits)}`;
}

export function formatUnits(units: number): string {
  return `${units.toLocaleString("en-IN")} u`;
}

export function parseLakhInput(raw: string): number | null {
  const n = Number.parseFloat(raw);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100000);
}

export function toLakhInput(amount: number): string {
  const lakhs = amount / 100000;
  return lakhs.toFixed(2).replace(/\.00$/, "");
}

export interface RegionalTrendPoint {
  month: string;
  targetRevenue: number;
  achievedRevenue: number;
  targetUnits: number;
  achievedUnits: number;
}

/** Apr–Aug from historical mock; September is filled from live command rows. */
export function getPastRegionalTrend(): RegionalTrendPoint[] {
  return [5, 4, 3, 2, 1].map((monthsAgo) => {
    const hist = getHistoricalMonth(monthsAgo);
    const achievedRevenue = hist.reduce((sum, row) => sum + row.amount, 0);
    const pace = 0.86 + (5 - monthsAgo) * 0.02;
    const targetRevenue = Math.round(achievedRevenue / pace / 5000) * 5000;
    return {
      month: MONTH_NAMES[new Date(CURRENT_YEAR, CURRENT_MONTH_INDEX - monthsAgo, 1).getMonth()].slice(0, 3),
      targetRevenue,
      achievedRevenue,
      targetUnits: unitsFromAmount(targetRevenue) ?? 0,
      achievedUnits: unitsFromAmount(achievedRevenue) ?? 0,
    };
  });
}

// ---------------------------------------------------------------------------
// DEADLINE VIOLATION ALERTS — feeds the "Escalated to You" widget
// ---------------------------------------------------------------------------
// The 48-hour month-end sales entry window is a hard, time-boxed deadline.
// Anyone still "pending" gets a proactive warning (there's still time);
// anyone already "locked" (window expired, unresolved) is a harder failure.
// ASMs who got an RBM-granted extension are excluded — the RBM already
// knows about and acted on those, so re-alerting would be noise.

export interface DeadlineViolationAlert {
  asmId: string;
  asmName: string;
  territory: string;
  kind: "pending" | "locked";
  hoursRemaining?: number;
  missedStreak?: number;
}

export function getDeadlineViolationAlerts(): DeadlineViolationAlert[] {
  const alerts: DeadlineViolationAlert[] = [];

  initialThisMonthSales.forEach((entry) => {
    const asm = asmDirectory.find((a) => a.id === entry.asmId);
    if (!asm) return;

    if (entry.status === "pending") {
      alerts.push({
        asmId: asm.id,
        asmName: asm.name,
        territory: asm.territory,
        kind: "pending",
        hoursRemaining: MOCK_WINDOW_HOURS_REMAINING,
      });
    } else if (entry.status === "locked") {
      alerts.push({
        asmId: asm.id,
        asmName: asm.name,
        territory: asm.territory,
        kind: "locked",
        missedStreak: entry.missedStreak,
      });
    }
  });

  return alerts;
}
