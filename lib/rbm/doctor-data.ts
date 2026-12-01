import { asmDirectory } from "./asm-data";
import { mrRoster } from "./mr-roster";
import { getDaysLeftInMonth, isMidMonthOrLater, CURRENT_MONTH_LABEL, getMonthLabel } from "./sales-data";

// ---------------------------------------------------------------------------
// DOCTOR LIFECYCLE MODEL
// ---------------------------------------------------------------------------
// Every ASM's "doctors remaining" count is a monthly cycle:
//   Day 1        → resets to doctorsTotal (full slate).
//   Mid-month    → burns down as MRs check in (doctorsVisited climbs).
//   Month-end    → whatever's still unvisited gets frozen into an archive
//                  record for Approvals & Alerts, silently — no live alert.
//
// Two things can still surface on the LIVE dashboard while a doctor is
// unvisited, and they're mutually exclusive per doctor (chronic wins):
//   1. Chronic Failure — ANY doctor (KOL or not) who was ALSO unvisited
//      when last month closed AND is still unvisited now. Only evaluated
//      from day 15 of the current month onward (Days 1-14 = the MR's fair
//      grace period to fix last month's miss before this counts as
//      systemic). Genuinely rare by design — most of last month's misses
//      get caught up early this cycle; only a stubborn few don't.
//   2. 72-Hour KOL Nudge — exclusive to KOLs: still unvisited with <=3 days
//      left before month-end. A proactive "there's still time" warning.
//
// Doctor identity is stable: last month's archive and this month's live
// list are two independently-sized datasets, but the handful of genuinely
// "chronic" doctors are the exact same object/id in both — that's what
// makes the 2-months-running comparison real instead of coincidental.

export interface Doctor {
  id: string;
  asmId: string;
  name: string;
  specialty: string;
  mrName: string;
  mrId: string;
  isKOL: boolean;
  /** This exact doctor was ALSO unvisited when last month closed — the "2 months running" flag. */
  isChronic: boolean;
  /** ASM has approved this clinic to go live. RBM still has 7 days to audit. */
  isAsmApproved: boolean;
  /** RBM has verified physical authenticity. Unlocks the network Verified badge. */
  isRbmVerified: boolean;
  /** ISO date (YYYY-MM-DD) the ASM approved this entity. */
  asmApprovalDate: string;
  /** Demo search code, e.g. DHC/HCP/001. Reserved for Dr. Meena Kapoor. */
  dhcCode: string;
}

function formatHcpDhcCode(n: number) {
  return `DHC/HCP/${String(n).padStart(3, "0")}`;
}

/** Flagship reverse-lookup: DHC/HCP/001 → Dr. Meena Kapoor (Rajeev Menon). */
const DOCTOR_DHC_OVERRIDES: Record<string, string> = {
  "ASM-08-DOC-1": "DHC/HCP/001",
};

let nextHcpNumber = 2;

function assignHcpCode(id: string) {
  if (DOCTOR_DHC_OVERRIDES[id]) return DOCTOR_DHC_OVERRIDES[id];
  return formatHcpDhcCode(nextHcpNumber++);
}

/** Mock "today" for the 7-day RBM verification SLA. Independent of sales lock-window dating. */
export const VERIFICATION_TODAY = new Date(2026, 8, 5); // 5 Sep 2026

export function isoDateDaysAgo(days: number, today = VERIFICATION_TODAY): string {
  const d = new Date(today);
  d.setDate(d.getDate() - days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function daysSinceAsmApproval(isoDate: string, today = VERIFICATION_TODAY): number {
  const approved = new Date(`${isoDate}T00:00:00`);
  const startToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const startApproved = new Date(approved.getFullYear(), approved.getMonth(), approved.getDate()).getTime();
  return Math.max(0, Math.round((startToday - startApproved) / 86_400_000));
}

/**
 * ASM-approved but not yet RBM-verified. `daysAgo` is relative to VERIFICATION_TODAY.
 * One+ entries are older than 7 days so the queue can show an SLA escalation.
 */
const PENDING_VERIFICATION: Record<string, number> = {
  "ASM-01-DOC-1": 3,
  "ASM-01-DOC-2": 2,
  "ASM-02-DOC-1": 5,
  "ASM-02-DOC-2": 1,
  "ASM-03-DOC-1": 4,
  "ASM-04-DOC-1": 6,
  "ASM-04-DOC-2": 2,
  "ASM-05-DOC-1": 9, // escalated — past the 7-day SLA
  "ASM-06-DOC-1": 3,
  "ASM-07-DOC-1": 11, // escalated
  "ASM-07-DOC-2": 1,
  "ASM-08-DOC-2": 4,
};

function verificationFields(id: string, fallbackDaysAgo: number) {
  const pendingDays = PENDING_VERIFICATION[id];
  if (pendingDays != null) {
    return {
      isAsmApproved: true,
      isRbmVerified: false,
      asmApprovalDate: isoDateDaysAgo(pendingDays),
    };
  }
  return {
    isAsmApproved: true,
    isRbmVerified: true,
    asmApprovalDate: isoDateDaysAgo(fallbackDaysAgo),
  };
}

const DOCTOR_FIRST_NAMES = [
  "Anil", "Kavya", "Suresh", "Meera", "Rakesh", "Deepa", "Vikram", "Sunita",
  "Arjun", "Nisha", "Ramesh", "Pooja", "Ashok", "Lata", "Manoj", "Geeta",
  "Sanjay", "Radhika", "Vinod", "Shalini", "Prakash", "Anjali", "Ravi", "Swati",
];
const DOCTOR_LAST_NAMES = [
  "Shah", "Reddy", "Kulkarni", "Bhat", "Hegde", "Rao", "Menon", "Iyengar",
  "Gowda", "Shetty", "Naidu", "Krishnan", "Pillai", "Acharya", "Desai", "Kamath",
];
const SPECIALTIES = [
  "Cardiology", "Orthopedics", "Neurology", "General Physician", "ENT",
  "Dermatology", "Pediatrics", "Gastroenterology", "Oncology", "Psychiatry",
  "Pulmonology", "Endocrinology",
];

// Hand-picked (not random-modulus), so the resulting alert feed stays
// readable: ~5 fresh KOL gaps region-wide getting a 72h nudge.
// Numbers are indices into that ASM's live "this month unvisited" list.
const KOL_POSITIONS: Record<string, number[]> = {
  "ASM-01": [],
  "ASM-02": [5],
  "ASM-03": [],
  "ASM-04": [],
  "ASM-05": [10],
  "ASM-06": [],
  "ASM-07": [14, 20],
  "ASM-08": [0, 6],
};

// Deliberately small/rare: which of THIS month's unvisited doctors were
// ALSO still unvisited when last month closed (= genuinely chronic). Most
// of last month's archive gets caught up early this cycle — these are the
// stubborn exceptions the RBM actually needs to hear about.
const CHRONIC_OVERLAP_POSITIONS: Record<string, number[]> = {
  "ASM-01": [],
  "ASM-02": [],
  "ASM-03": [],
  "ASM-04": [],
  "ASM-05": [],
  "ASM-06": [],
  "ASM-07": [3], // a regular (non-KOL) doctor — proves chronic isn't KOL-exclusive anymore
  "ASM-08": [0], // Dr. Meena Kapoor, a KOL — the "missed 2 months running" flagship example
};

// Narrative continuity with the (now-retired) static "missed 3 weeks
// running" alert that used to reference this doctor by name.
const DOCTOR_NAME_OVERRIDES: Record<string, string> = {
  "ASM-08-DOC-1": "Dr. Meena Kapoor",
};

function buildThisMonthUnvisited(): Record<string, Doctor[]> {
  const map: Record<string, Doctor[]> = {};

  asmDirectory.forEach((asm) => {
    const remaining = asm.doctorsTotal - asm.doctorsVisited;
    const kolPositions = new Set(KOL_POSITIONS[asm.id] ?? []);
    const chronicPositions = new Set(CHRONIC_OVERLAP_POSITIONS[asm.id] ?? []);
    const asmMRs = mrRoster.filter((m) => m.asmId === asm.id);
    const asmSeed = Number(asm.id.split("-")[1]) || asm.id.length;
    const list: Doctor[] = [];

    for (let i = 0; i < remaining; i++) {
      const mr = asmMRs[i % asmMRs.length] ?? mrRoster[0];
      const id = `${asm.id}-DOC-${i + 1}`;

      list.push({
        id,
        asmId: asm.id,
        name:
          DOCTOR_NAME_OVERRIDES[id] ??
          `Dr. ${DOCTOR_FIRST_NAMES[(i * 3 + asmSeed * 7) % DOCTOR_FIRST_NAMES.length]} ${
            DOCTOR_LAST_NAMES[(i * 5 + asmSeed * 11) % DOCTOR_LAST_NAMES.length]
          }`,
        specialty: SPECIALTIES[i % SPECIALTIES.length],
        mrName: mr.name,
        mrId: mr.id,
        isKOL: kolPositions.has(i),
        isChronic: chronicPositions.has(i),
        ...verificationFields(id, 45 + (i % 30)),
        dhcCode: assignHcpCode(id),
      });
    }

    map[asm.id] = list;
  });

  return map;
}

export const thisMonthUnvisitedByASM: Record<string, Doctor[]> = buildThisMonthUnvisited();

/** This month's live, still-unvisited doctors for one ASM. */
export function getUnvisitedDoctors(asmId: string): Doctor[] {
  return thisMonthUnvisitedByASM[asmId] ?? [];
}

export function cloneDoctorsByAsm(source = thisMonthUnvisitedByASM): Record<string, Doctor[]> {
  return Object.fromEntries(
    Object.entries(source).map(([asmId, list]) => [asmId, list.map((d) => ({ ...d }))])
  );
}

export function getPendingVerificationDoctors(byAsm: Record<string, Doctor[]>): Doctor[] {
  return Object.values(byAsm)
    .flat()
    .filter((d) => d.isAsmApproved && !d.isRbmVerified)
    .sort((a, b) => a.asmApprovalDate.localeCompare(b.asmApprovalDate));
}

export function markDoctorRbmVerified(
  byAsm: Record<string, Doctor[]>,
  doctorId: string
): Record<string, Doctor[]> {
  return Object.fromEntries(
    Object.entries(byAsm).map(([asmId, list]) => [
      asmId,
      list.map((d) => (d.id === doctorId ? { ...d, isRbmVerified: true } : d)),
    ])
  );
}

export const initialPendingVerificationCount = getPendingVerificationDoctors(thisMonthUnvisitedByASM).length;

// ---------------------------------------------------------------------------
// LAST MONTH'S FROZEN ARCHIVE
// ---------------------------------------------------------------------------
// Independent from this month's live list, except for the deliberate
// "chronic" overlaps above, which reuse the exact same Doctor object/id.
// Everyone else in last month's archive is treated as caught-up-on this
// cycle — realistic, since most gaps do get closed the following month.

function buildLastMonthArchive(): Record<string, Doctor[]> {
  const map: Record<string, Doctor[]> = {};

  asmDirectory.forEach((asm) => {
    const lastMonthRemaining = asm.doctorsTotal - asm.doctorsVisitedLastMonth;
    const chronicPositions = CHRONIC_OVERLAP_POSITIONS[asm.id] ?? [];
    const thisMonthList = thisMonthUnvisitedByASM[asm.id] ?? [];
    const asmMRs = mrRoster.filter((m) => m.asmId === asm.id);

    // The chronic ones share identity with this month's live list.
    const chronicDoctors = chronicPositions
      .map((pos) => thisMonthList[pos])
      .filter((d): d is Doctor => Boolean(d));

    // The remainder were missed last month but resolved this cycle — closed,
    // historical-only records; they don't appear in the live list above.
    const resolvedCount = Math.max(0, lastMonthRemaining - chronicDoctors.length);
    const resolvedDoctors: Doctor[] = [];
    for (let i = 0; i < resolvedCount; i++) {
      const mr = asmMRs[i % asmMRs.length] ?? mrRoster[0];
      const id = `${asm.id}-LM-${i + 1}`;
      resolvedDoctors.push({
        id,
        asmId: asm.id,
        name: `Dr. ${DOCTOR_FIRST_NAMES[(i * 7 + asm.id.length + 3) % DOCTOR_FIRST_NAMES.length]} ${
          DOCTOR_LAST_NAMES[(i * 9 + asm.id.length + 3) % DOCTOR_LAST_NAMES.length]
        }`,
        specialty: SPECIALTIES[(i + 4) % SPECIALTIES.length],
        mrName: mr.name,
        mrId: mr.id,
        isKOL: false,
        isChronic: false, // resolved by this cycle — no longer relevant retroactively
        isAsmApproved: true,
        isRbmVerified: true,
        asmApprovalDate: isoDateDaysAgo(60 + (i % 20)),
        dhcCode: assignHcpCode(id),
      });
    }

    map[asm.id] = [...chronicDoctors, ...resolvedDoctors];
  });

  return map;
}

export const lastMonthArchiveByASM: Record<string, Doctor[]> = buildLastMonthArchive();

// ---------------------------------------------------------------------------
// LIVE DASHBOARD ALERTS
// ---------------------------------------------------------------------------

export interface KOLNudgeAlert {
  asmId: string;
  asmName: string;
  territory: string;
  doctor: Doctor;
  daysLeft: number;
}

/**
 * Proactive nudge, KOL-exclusive: still unvisited with <=3 days left in the
 * month. Skips chronic doctors — those get the stronger Chronic Failure
 * alert instead, so the same doctor never fires two alerts at once.
 */
export function getKOLNudgeAlerts(): KOLNudgeAlert[] {
  const daysLeft = getDaysLeftInMonth();
  if (daysLeft > 3) return [];

  const alerts: KOLNudgeAlert[] = [];
  asmDirectory.forEach((asm) => {
    getUnvisitedDoctors(asm.id)
      .filter((d) => d.isKOL && !d.isChronic)
      .forEach((doctor) => {
        alerts.push({ asmId: asm.id, asmName: asm.name, territory: asm.territory, doctor, daysLeft });
      });
  });
  return alerts;
}

export interface ChronicFailureAlert {
  asmId: string;
  asmName: string;
  territory: string;
  doctor: Doctor;
}

/**
 * Highest-severity escalation: applies to ANY doctor now (not just KOLs).
 * This exact doctor was unvisited last month AND is still unvisited this
 * month — a systemic gap, not a timing issue. Only evaluated from day 15
 * of the current month onward, giving the MR a fair two-week grace period
 * at the start of the month to fix last month's miss before it escalates.
 */
export function getChronicFailureAlerts(): ChronicFailureAlert[] {
  if (!isMidMonthOrLater()) return [];

  const alerts: ChronicFailureAlert[] = [];
  asmDirectory.forEach((asm) => {
    getUnvisitedDoctors(asm.id)
      .filter((d) => d.isChronic)
      .forEach((doctor) => {
        alerts.push({ asmId: asm.id, asmName: asm.name, territory: asm.territory, doctor });
      });
  });
  return alerts;
}

// ---------------------------------------------------------------------------
// APPROVALS & ALERTS — MONTH-END ARCHIVE
// ---------------------------------------------------------------------------

export interface MissedVisitsGroup {
  asmId: string;
  asmName: string;
  territory: string;
  doctors: Doctor[];
  kolCount: number;
}

/**
 * Last month's closed, frozen "missed visits" record — normal and KOL
 * doctors alike, silently archived here (no live alert) once the month
 * ended. This is what the RBM reviews after the fact.
 */
export function getLastMonthArchive(): MissedVisitsGroup[] {
  return asmDirectory
    .map((asm) => {
      const doctors = lastMonthArchiveByASM[asm.id] ?? [];
      return {
        asmId: asm.id,
        asmName: asm.name,
        territory: asm.territory,
        doctors,
        kolCount: doctors.filter((d) => d.isKOL).length,
      };
    })
    .filter((g) => g.doctors.length > 0);
}

export const lastMonthArchiveLabel = getMonthLabel(1); // e.g. "August 2026"
export { CURRENT_MONTH_LABEL };
