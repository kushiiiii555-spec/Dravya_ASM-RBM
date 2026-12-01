import { mrRoster } from "./mr-roster";
import { productCatalog } from "./product-data";
import { asmDirectory } from "./asm-data";
import {
  CURRENT_MONTH_INDEX,
  CURRENT_YEAR,
  PLANNING_MONTHS,
  getAsmMonthActual,
  isPlanMonthReadOnly,
  shiftPlanningMonth,
  type MonthPlanCell,
  type PlanningMonth,
  type TargetPlanRow,
} from "./sales-data";

/**
 * Mock backend for Target Planning.
 * MR ledgers and product-mover counts are aggregated here — the React
 * planner only reads `previousMonthAchieved`, never raw MR arrays.
 */

interface MrSalesLine {
  mrId: string;
  asmId: string;
  amount: number;
}

export interface AsmPlanningBaseline {
  asmId: string;
  previousMonthAchieved: number | null;
  productMoverCount: number;
}

/** Server-side MR ledger for one ASM-month. Future months have no actuals. */
function fetchMrSalesLedger(asmId: string, year: number, monthIndex: number): MrSalesLine[] | null {
  const total = getAsmMonthActual(asmId, monthIndex, year);
  if (total == null || total <= 0) return null;

  const mrs = mrRoster.filter((mr) => mr.asmId === asmId);
  if (mrs.length === 0) return [{ mrId: asmId, asmId, amount: total }];

  const base = Math.floor(total / mrs.length);
  const remainder = total - base * mrs.length;
  return mrs.map((mr, index) => ({
    mrId: mr.id,
    asmId,
    amount: base + (index < remainder ? 1 : 0),
  }));
}

function aggregateAsmAchievedFromMrLines(asmId: string, year: number, monthIndex: number): number | null {
  const lines = fetchMrSalesLedger(asmId, year, monthIndex);
  if (!lines) return null;
  const sum = lines.reduce((total, line) => total + line.amount, 0);
  return sum > 0 ? sum : null;
}

function aggregateProductMoverCount(asmId: string, year: number, monthIndex: number): number {
  const monthsAgo = (CURRENT_YEAR - year) * 12 + CURRENT_MONTH_INDEX - monthIndex;
  if (monthsAgo < 0 || monthsAgo > 5) return 0;
  const historyIndex = productCatalog[0]?.history.length - 1 - monthsAgo;
  const asmSeed = Number.parseInt(asmId.replace(/\D/g, ""), 10) || 1;
  return productCatalog.filter((product, index) => {
    const units = product.history[historyIndex] ?? 0;
    if (units <= 0) return false;
    return (asmSeed + index + monthIndex) % 5 !== 0;
  }).length;
}

/** Backend fetch: baseline for seeding Month X from Month X-1 achieved. */
export function fetchAsmPlanningBaseline(asmId: string, targetMonth: PlanningMonth): AsmPlanningBaseline {
  const previous = shiftPlanningMonth(targetMonth, -1);
  return {
    asmId,
    previousMonthAchieved: aggregateAsmAchievedFromMrLines(asmId, previous.year, previous.monthIndex),
    productMoverCount: aggregateProductMoverCount(asmId, previous.year, previous.monthIndex),
  };
}

export function seedCellForMonth(asmId: string, month: PlanningMonth): MonthPlanCell {
  const baseline = fetchAsmPlanningBaseline(asmId, month);
  const achieved = baseline.previousMonthAchieved;
  return {
    value: achieved,
    previousMonthAchieved: achieved,
    sent: isPlanMonthReadOnly(month) && achieved != null,
  };
}

export function ensurePlanMonths(rows: TargetPlanRow[], months: PlanningMonth[]): TargetPlanRow[] {
  let anyChanged = false;
  const nextRows = rows.map((row) => {
    let next = row.months;
    let changed = false;
    months.forEach((month) => {
      if (next[month.id]) return;
      if (!changed) next = { ...row.months };
      changed = true;
      next[month.id] = seedCellForMonth(row.asmId, month);
    });
    if (!changed) return row;
    anyChanged = true;
    return { ...row, months: next };
  });
  return anyChanged ? nextRows : rows;
}

export function buildTargetPlanRows(): TargetPlanRow[] {
  return asmDirectory.map((asm) => {
    const months: Record<string, MonthPlanCell> = {};
    PLANNING_MONTHS.forEach((month) => {
      months[month.id] = seedCellForMonth(asm.id, month);
    });
    return { asmId: asm.id, months };
  });
}
