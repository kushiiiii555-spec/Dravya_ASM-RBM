import { asmDirectory } from "./asm-data";
import { mrRoster } from "./mr-roster";
import { eowReports } from "./eow-reports";

export interface MrVisitLog {
  checkIn: string;
  checkOut: string;
  doctorAvailable: boolean;
  samples: string;
  pob: string;
  discussion: string;
  nextFollowUp: string;
  location: string;
}

export interface JointVisitRecord {
  id: string;
  weekId: string;
  asmId: string;
  date: string;
  doctorName: string;
  specialty: string;
  mrId: string;
  mrName: string;
  log: MrVisitLog;
}

export interface ReportWeek {
  id: string;
  label: string;
  rangeLabel: string;
  start: Date;
}

const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sept", "Oct", "Nov", "Dec"];
const SPECIALTIES = [
  "Cardiology", "Orthopedics", "Neurology", "General Physician", "ENT",
  "Dermatology", "Pediatrics", "Gastroenterology",
];
const DOCTORS = [
  "Dr. Kapoor", "Dr. Mehta", "Dr. Iyer", "Dr. Reddy", "Dr. Nambiar",
  "Dr. Banerjee", "Dr. Shetty", "Dr. Khanna", "Dr. Deshpande", "Dr. Bhat",
];
const SAMPLES = [
  "CardioFlex 10mg × 4", "Dravya-Cardio 20mg × 6", "NeuroCalm 5mg × 3",
  "OrthoPlus sachets × 8", "PulmoClear MDI × 2",
];
const DISCUSSIONS = [
  "Reviewed titration protocol and left literature pack.",
  "Discussed month-end POB target and stockist fill rates.",
  "KOL round — confirmed two upcoming CME slots.",
  "Follow-up on last week's sample consumption; clinic requested more demos.",
  "New indication briefing; doctor asked for a comparative detail aid.",
];

/** Mock "today" aligned with the EOW KPI week (Sat 5 Sep 2026). */
const REPORTS_TODAY = new Date(2026, 8, 5);

function startOfMondayWeek(date: Date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay();
  d.setDate(d.getDate() - (day === 0 ? 6 : day - 1));
  return d;
}

function addDays(date: Date, n: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

function isoDay(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function weekOfMonth(date: Date) {
  return Math.ceil(date.getDate() / 7);
}

function formatRange(start: Date) {
  const end = addDays(start, 6);
  if (start.getMonth() === end.getMonth()) {
    return `${MONTHS_SHORT[start.getMonth()]} ${start.getDate()}–${end.getDate()}`;
  }
  return `${MONTHS_SHORT[start.getMonth()]} ${start.getDate()} – ${MONTHS_SHORT[end.getMonth()]} ${end.getDate()}`;
}

function weekLabel(start: Date) {
  const thursday = addDays(start, 3);
  return `${MONTHS_SHORT[thursday.getMonth()]} Week ${weekOfMonth(thursday)}`;
}

export const reportWeeks: ReportWeek[] = Array.from({ length: 12 }, (_, i) => {
  const start = addDays(startOfMondayWeek(REPORTS_TODAY), -7 * i);
  return {
    id: isoDay(start),
    label: weekLabel(start),
    rangeLabel: formatRange(start),
    start,
  };
});

export const currentReportWeekId = reportWeeks[0].id;

function hash(n: number) {
  return Math.abs((n * 9301 + 49297) % 233280);
}

function buildVisits(): JointVisitRecord[] {
  const visits: JointVisitRecord[] = [];

  reportWeeks.forEach((week, weekIndex) => {
    asmDirectory.forEach((asm, asmIndex) => {
      const eow = eowReports.find((r) => r.asmId === asm.id);
      const isCurrent = week.id === currentReportWeekId;
      if (isCurrent && eow && eow.status !== "submitted") return;

      const mrs = mrRoster.filter((m) => m.asmId === asm.id);
      const visitCount = 3 + (hash(asmIndex + weekIndex * 9) % 3);

      for (let i = 0; i < visitCount; i++) {
        const dayOffset = hash(asmIndex * 11 + weekIndex * 5 + i) % 5;
        const visitDate = addDays(week.start, dayOffset);
        const mr = mrs[i % Math.max(mrs.length, 1)] ?? mrs[0];
        const seed = hash(asmIndex * 17 + weekIndex * 13 + i * 7);

        visits.push({
          id: `${asm.id}-${week.id}-V${i + 1}`,
          weekId: week.id,
          asmId: asm.id,
          date: isoDay(visitDate),
          doctorName: DOCTORS[seed % DOCTORS.length],
          specialty: SPECIALTIES[seed % SPECIALTIES.length],
          mrId: mr?.id ?? "MR-UNKNOWN",
          mrName: mr?.name ?? "Field MR",
          log: {
            checkIn: `${8 + (seed % 3)}:${seed % 2 === 0 ? "15" : "40"} AM`,
            checkOut: `${1 + (seed % 3)}:${seed % 2 === 0 ? "05" : "30"} PM`,
            doctorAvailable: seed % 9 !== 0,
            samples: SAMPLES[seed % SAMPLES.length],
            pob: `₹${(8 + (seed % 18)).toLocaleString("en-IN")},${seed % 2 === 0 ? "400" : "850"}`,
            discussion: DISCUSSIONS[seed % DISCUSSIONS.length],
            nextFollowUp: isoDay(addDays(visitDate, 7 + (seed % 7))),
            location: `${asm.territory} · ${mr?.microArea ?? asm.code}`,
          },
        });
      }
    });
  });

  return visits.sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
}

export const jointVisitRecords: JointVisitRecord[] = buildVisits();

export function getVisitsForAsmWeek(asmId: string, weekId: string): JointVisitRecord[] {
  return jointVisitRecords.filter((v) => v.asmId === asmId && v.weekId === weekId);
}

export function formatVisitDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  return `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}`;
}

export function findAsmFromQuery(asmParam: string | null) {
  if (!asmParam) return null;
  const decoded = decodeURIComponent(asmParam.replace(/\+/g, " ")).trim().toLowerCase();
  return (
    asmDirectory.find((a) => a.name.toLowerCase() === decoded) ??
    asmDirectory.find((a) => a.id.toLowerCase() === decoded) ??
    null
  );
}

const TERRITORY_SLUG: Record<string, string> = {
  "Bengaluru Central": "cen",
  "Bengaluru North": "nor",
  "Old Airport Road": "oar",
  "Outer Ring Road": "orr",
  "Bengaluru South": "sou",
  "Bengaluru West": "wes",
  "Electronic City": "elc",
  "Bengaluru East (BLR)": "eas",
};

/** e.g. BLR/cen/01 — used under the ASM name on the master report. */
export function formatTerritoryCode(asmId: string): string {
  const asm = asmDirectory.find((a) => a.id === asmId);
  if (!asm) return "BLR/unk/00";
  const region = asm.code.split("-")[0] ?? "BLR";
  const slug = TERRITORY_SLUG[asm.territory] ?? asm.code.split("-")[1]?.toLowerCase() ?? "unk";
  const num = asm.id.split("-")[1] ?? "00";
  return `${region}/${slug}/${num}`;
}

export function mrFirstName(mrName: string) {
  return mrName.split(" ")[0] ?? mrName;
}

export function buildWeekNarrative(
  asmName: string,
  territory: string,
  weekLabel: string,
  visits: JointVisitRecord[]
): string[] {
  if (visits.length === 0) return [];

  const lead = visits[0];
  const second = visits[1];
  const third = visits[2];
  const paragraphs = [
    `This week I accompanied MR ${mrFirstName(lead.mrName)} to visit ${lead.doctorName} (${lead.specialty}) in ${territory}. The call covered protocol adherence and stock visibility on the shelf; the clinic was receptive and we left a focused literature pack for the consulting room.`,
  ];

  if (second) {
    paragraphs.push(
      `On ${formatVisitDate(second.date)} I joined MR ${mrFirstName(second.mrName)} for ${second.doctorName}. We reviewed last week's sample consumption and locked a follow-up for the coming cycle. Joint presence helped close a few open questions the MR could not settle alone.`
    );
  }

  if (third) {
    paragraphs.push(
      `${weekLabel} also included a stop with MR ${mrFirstName(third.mrName)} at ${third.doctorName}. Overall coverage across the micro-areas stayed on plan; I have flagged any thin pockets to the MRs for next week's route. Full field logs from each accompanied day are attached below as internal records.`
    );
  } else {
    paragraphs.push(
      `Coverage in ${territory} stayed on plan for ${weekLabel}. I have asked the remaining MRs to close any thin pockets on next week's route. Field logs from the accompanied days are attached below as internal records.`
    );
  }

  return paragraphs;
}
