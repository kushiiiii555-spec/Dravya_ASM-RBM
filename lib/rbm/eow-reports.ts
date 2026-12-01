import { asmDirectory } from "./asm-data";

export type EowReportStatus = "submitted" | "pending" | "overdue";

export interface EowReport {
  asmId: string;
  asmName: string;
  territory: string;
  status: EowReportStatus;
  /** ISO timestamp when the ASM filed the report. Null until submitted. */
  submittedAt: string | null;
}

function reportFor(
  asmId: string,
  status: EowReportStatus,
  submittedAt: string | null
): EowReport {
  const asm = asmDirectory.find((a) => a.id === asmId);
  if (!asm) throw new Error(`Unknown ASM id ${asmId} in EOW reports mock`);
  return { asmId, asmName: asm.name, territory: asm.territory, status, submittedAt };
}

/**
 * End-of-week joint-visit summaries for the current week.
 * 5 filed, 3 overdue — enough to show both states on the Overview KPI + modal.
 * Names and territories always come from asmDirectory so they cannot drift.
 */
export const eowReports: EowReport[] = [
  reportFor("ASM-01", "submitted", "2026-09-04T17:42:00+05:30"),
  reportFor("ASM-02", "submitted", "2026-09-04T18:05:00+05:30"),
  reportFor("ASM-03", "submitted", "2026-09-05T09:12:00+05:30"),
  reportFor("ASM-04", "submitted", "2026-09-04T19:30:00+05:30"),
  reportFor("ASM-05", "submitted", "2026-09-05T08:48:00+05:30"),
  reportFor("ASM-06", "overdue", null),
  reportFor("ASM-07", "overdue", null),
  reportFor("ASM-08", "overdue", null),
];

export const pendingEowCount = eowReports.filter(
  (r) => r.status === "pending" || r.status === "overdue"
).length;

export function getAsmInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
