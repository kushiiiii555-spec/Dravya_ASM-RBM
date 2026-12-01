// Single source of truth for every ASM referenced across the RBM dashboard —
// leaderboard, coverage sheet, sales dialog, and the active-MR roster all
// read from this same list so numbers cross-reference correctly everywhere.

export interface ASMRecord {
  id: string;
  name: string;
  territory: string;
  /** Short micro-area style code, used to build MR micro-area tags. */
  code: string;
  /** % Sales Achievement (used by the leaderboard chart). */
  sales: number;
  /** % Visit Compliance (used by the leaderboard chart). */
  compliance: number;
  /** Doctors physically visited at least once this month. */
  doctorsVisited: number;
  /** Total doctors registered under this ASM's micro-areas. */
  doctorsTotal: number;
  /**
   * Doctors visited by the time LAST month closed. Small gaps here (vs.
   * doctorsTotal) represent the handful that genuinely fell through the
   * cracks by month-end — that gap is what gets archived into Approvals &
   * Alerts. Always <= doctorsVisited-this-month's equivalent gap, since a
   * closed month has had its full 30 days to catch up, unlike the live
   * in-progress current month.
   */
  doctorsVisitedLastMonth: number;
}

// doctorsVisited sums to 820, doctorsTotal sums to 1000 → 82% regional
// coverage, matching the KPI card headline exactly.
export const asmDirectory: ASMRecord[] = [
  { id: "ASM-01", name: "Priya Nair", territory: "Bengaluru Central", code: "BLR-C", sales: 94, compliance: 91, doctorsVisited: 133, doctorsTotal: 140, doctorsVisitedLastMonth: 138 },
  { id: "ASM-02", name: "Kavita Iyer", territory: "Bengaluru North", code: "BLR-N", sales: 88, compliance: 95, doctorsVisited: 147, doctorsTotal: 160, doctorsVisitedLastMonth: 157 },
  { id: "ASM-03", name: "Farhan Sheikh", territory: "Old Airport Road", code: "BLR-OAR", sales: 90, compliance: 85, doctorsVisited: 97, doctorsTotal: 110, doctorsVisitedLastMonth: 107 },
  { id: "ASM-04", name: "Deepak Verma", territory: "Outer Ring Road", code: "BLR-ORR", sales: 83, compliance: 79, doctorsVisited: 109, doctorsTotal: 130, doctorsVisitedLastMonth: 125 },
  { id: "ASM-05", name: "Suresh Pillai", territory: "Bengaluru South", code: "BLR-S", sales: 76, compliance: 82, doctorsVisited: 120, doctorsTotal: 150, doctorsVisitedLastMonth: 141 },
  { id: "ASM-06", name: "Ananya Rao", territory: "Bengaluru West", code: "BLR-W", sales: 71, compliance: 74, doctorsVisited: 91, doctorsTotal: 120, doctorsVisitedLastMonth: 110 },
  { id: "ASM-07", name: "Meenal Joshi", territory: "Electronic City", code: "BLR-EC", sales: 67, compliance: 71, doctorsVisited: 68, doctorsTotal: 100, doctorsVisitedLastMonth: 87 },
  { id: "ASM-08", name: "Rajeev Menon", territory: "Bengaluru East (BLR)", code: "BLR-E", sales: 58, compliance: 66, doctorsVisited: 55, doctorsTotal: 90, doctorsVisitedLastMonth: 89 },
];

export const totalDoctorsVisited = asmDirectory.reduce((sum, a) => sum + a.doctorsVisited, 0);
export const totalDoctorsRegistered = asmDirectory.reduce((sum, a) => sum + a.doctorsTotal, 0);
export const regionalCoveragePct = Math.round((totalDoctorsVisited / totalDoctorsRegistered) * 100);

// Overall rank = weighted average of Sales Achievement (60%) and Visit
// Compliance (40%) — sales performance carries more weight than pure
// activity/compliance when ranking ASMs region-wide.
export function weightedAsmScore(a: { sales: number; compliance: number }) {
  return a.sales * 0.6 + a.compliance * 0.4;
}

export const rankedASMs = [...asmDirectory].sort(
  (a, b) => weightedAsmScore(b) - weightedAsmScore(a)
);
