import { asmDirectory, type ASMRecord } from "./asm-data";
import { thisMonthUnvisitedByASM, lastMonthArchiveByASM } from "./doctor-data";
import { getAsmInitials } from "./eow-reports";
import { jointVisitRecords } from "./joint-visit-reports";
import { mrRoster, type MRStatus } from "./mr-roster";
import {
  ASM_SALES_TARGETS,
  CURRENT_MONTH_INDEX,
  CURRENT_MONTH_LABEL,
  CURRENT_YEAR,
  getAsmMonthActual,
} from "./sales-data";

/**
 * ASM Roster aggregations — cards, profiles, and MR micro-views.
 * The page only renders DTOs from here so September 2026 figures stay
 * aligned with Overview / Sales Data (8 ASMs × 8 MRs, ₹ lakhs).
 */

const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sept", "Oct", "Nov", "Dec"];

const CURRENT_MONTH_PREFIX = `${CURRENT_YEAR}-${String(CURRENT_MONTH_INDEX + 1).padStart(2, "0")}`;

const SPECIALTIES = [
  "Cardiology",
  "Endocrinology",
  "General Physician",
  "Pediatrics",
  "Orthopedics",
  "Neurology",
  "Dermatology",
  "Gastroenterology",
  "ENT",
  "Pulmonology",
];

const TOP_DOCTOR_FIRST = [
  "Anil", "Kavya", "Suresh", "Meera", "Rakesh", "Deepa", "Vikram", "Sunita",
  "Arjun", "Nisha", "Ramesh", "Pooja", "Ashok", "Lata", "Manoj", "Geeta",
];
const TOP_DOCTOR_LAST = [
  "Shah", "Reddy", "Kulkarni", "Bhat", "Hegde", "Rao", "Menon", "Iyengar",
  "Gowda", "Shetty", "Naidu", "Krishnan", "Pillai", "Acharya",
];

const TERRITORY_ZONES: Record<string, string[]> = {
  "Bengaluru Central": ["MG Road", "Shivajinagar", "Richmond Town", "Cubbon Park"],
  "Bengaluru North": ["Hebbal", "Yelahanka", "RT Nagar", "Sahakara Nagar"],
  "Old Airport Road": ["Old Airport Road", "Domlur", "Indiranagar", "HAL"],
  "Outer Ring Road": ["Marathahalli", "Bellandur", "HSR Layout", "Sarjapur"],
  "Bengaluru South": ["Jayanagar", "JP Nagar", "Banashankari", "BTM Layout"],
  "Bengaluru West": ["Rajajinagar", "Vijayanagar", "Malleswaram", "Basaveshwaranagar"],
  "Electronic City": ["E-City Phase 1", "E-City Phase 2", "Bommanahalli", "Hulimavu"],
  "Bengaluru East (BLR)": ["Whitefield", "KR Puram", "CV Raman Nagar", "Mahadevapura"],
};

const ZONE_SLUGS: Record<string, string> = {
  "MG Road": "MG",
  Shivajinagar: "SHI",
  "Richmond Town": "RIC",
  "Cubbon Park": "CUB",
  Hebbal: "HEB",
  Yelahanka: "YEL",
  "RT Nagar": "RTN",
  "Sahakara Nagar": "SAH",
  "Old Airport Road": "OAR",
  Domlur: "DOM",
  Indiranagar: "IND",
  HAL: "HAL",
  Marathahalli: "MAR",
  Bellandur: "BEL",
  "HSR Layout": "HSR",
  Sarjapur: "SAR",
  Jayanagar: "JAY",
  "JP Nagar": "JP",
  Banashankari: "BNK",
  "BTM Layout": "BTM",
  Rajajinagar: "RAJ",
  Vijayanagar: "VIJ",
  Malleswaram: "MAL",
  Basaveshwaranagar: "BAS",
  "E-City Phase 1": "EC1",
  "E-City Phase 2": "EC2",
  Bommanahalli: "BOM",
  Hulimavu: "HUL",
  Whitefield: "WFD",
  "KR Puram": "KRP",
  "CV Raman Nagar": "CVR",
  Mahadevapura: "MDP",
};

/** Pharma field week through mock Sept 28 — Mon–Sat. */
const FIELD_WORKING_DAYS = 22;
export const ROSTER_SALES_MONTHS_BACK = 5;

interface AsmEmploymentSeed {
  employeeId: string;
  joiningIso: string;
  phone: string;
  status: "Active" | "On Leave";
}

const ASM_EMPLOYMENT: Record<string, AsmEmploymentSeed> = {
  "ASM-01": { employeeId: "DRA-ASM-01", joiningIso: "2019-03-12", phone: "+91 98450 11001", status: "Active" },
  "ASM-02": { employeeId: "DRA-ASM-02", joiningIso: "2018-06-04", phone: "+91 98450 11002", status: "Active" },
  "ASM-03": { employeeId: "DRA-ASM-03", joiningIso: "2020-01-21", phone: "+91 98450 11003", status: "Active" },
  "ASM-04": { employeeId: "DRA-ASM-04", joiningIso: "2019-09-15", phone: "+91 98450 11004", status: "Active" },
  "ASM-05": { employeeId: "DRA-ASM-05", joiningIso: "2021-02-08", phone: "+91 98450 11005", status: "Active" },
  "ASM-06": { employeeId: "DRA-ASM-06", joiningIso: "2020-07-19", phone: "+91 98450 11006", status: "Active" },
  "ASM-07": { employeeId: "DRA-ASM-07", joiningIso: "2022-11-03", phone: "+91 98450 11007", status: "Active" },
  "ASM-08": { employeeId: "DRA-ASM-08", joiningIso: "2021-04-28", phone: "+91 98450 11008", status: "Active" },
};

export interface AsmRosterCard {
  id: string;
  name: string;
  initials: string;
  territory: string;
  code: string;
  activeMrCount: number;
  teamSize: number;
  mtdPct: number;
}

export interface AsmEmployment {
  employeeId: string;
  joiningDate: string;
  phone: string;
  email: string;
  status: "Active" | "On Leave";
}

export interface RosterMonth {
  monthsAgo: number;
  year: number;
  monthIndex: number;
  label: string;
  shortLabel: string;
}

export interface MrRosterRow {
  id: string;
  name: string;
  territoryCode: string;
  subLocalities: string[];
  doctorCount: number;
  lastMonthAchieved: number | null;
  isTopPerformer: boolean;
}

export interface MrMonthSales {
  target: number | null;
  achieved: number | null;
}

export interface AsmProfileView {
  id: string;
  name: string;
  initials: string;
  territory: string;
  code: string;
  employment: AsmEmployment;
  microAreaCodes: string[];
  coveragePct: number;
  mtdPct: number;
  teamSize: number;
  activeMrCount: number;
  doctorsVisited: number;
  doctorsTotal: number;
  mrRows: MrRosterRow[];
  jointFieldDays: number;
}

export interface MrTopDoctor {
  name: string;
  specialty: string;
  contribution: number | null;
}

export interface MrSalesPoint {
  label: string;
  amount: number | null;
}

export interface MrDetailView {
  id: string;
  name: string;
  initials: string;
  dhcCode: string;
  asmId: string;
  asmName: string;
  territoryCode: string;
  specialty: string;
  status: MRStatus;
  subLocalities: string[];
  doctorCount: number;
  doctorsVisited: number;
  coveragePct: number;
  chemistCount: number;
  topDoctors: MrTopDoctor[];
  salesTrend: MrSalesPoint[];
  dailyCallAverage: number;
  daysActive: number;
  fieldWorkingDays: number;
  jointDaysWithAsm: number;
}

interface TeamBundle {
  card: AsmRosterCard;
  profile: AsmProfileView;
  details: Record<string, MrDetailView>;
}

function hash(n: number) {
  return Math.abs((n * 9301 + 49297) % 233280);
}

function emailFor(name: string) {
  return `${name.trim().toLowerCase().replace(/\s+/g, ".")}@dravya.health`;
}

function formatJoining(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
}

function splitAmount(total: number, count: number, seed: number): number[] {
  if (count <= 0) return [];
  const weights = Array.from({ length: count }, (_, i) => 0.9 + (hash(seed + i * 7) % 21) / 100);
  const weightSum = weights.reduce((sum, w) => sum + w, 0);
  const raw = weights.map((w) => Math.round((total * w) / weightSum / 500) * 500);
  raw[raw.length - 1] += total - raw.reduce((sum, n) => sum + n, 0);
  return raw;
}

function splitInt(total: number, count: number): number[] {
  if (count <= 0) return [];
  const base = Math.floor(total / count);
  const remainder = total - base * count;
  return Array.from({ length: count }, (_, i) => base + (i < remainder ? 1 : 0));
}

function zonesFor(territory: string) {
  return TERRITORY_ZONES[territory] ?? [territory];
}

function subLocalitiesFor(territory: string, index: number) {
  const zones = zonesFor(territory);
  const first = zones[index % zones.length];
  const second = zones[(index + 1) % zones.length];
  if (index % 3 === 0) return [first, second, zones[(index + 2) % zones.length]];
  return [first, second];
}

function specialtyFor(index: number) {
  const a = SPECIALTIES[index % SPECIALTIES.length];
  const b = SPECIALTIES[(index + 3) % SPECIALTIES.length];
  return `${a} · ${b}`;
}

function zoneSlug(zone: string) {
  return ZONE_SLUGS[zone] ?? zone.slice(0, 3).toUpperCase();
}

function territoryCodeFor(territory: string, index: number) {
  const zones = zonesFor(territory);
  const slug = zoneSlug(zones[index % zones.length]);
  return `BLR/${slug}/${String(index + 1).padStart(2, "0")}`;
}

function initialsFor(name: string) {
  return getAsmInitials(name);
}

export function getRosterMonth(monthsAgo: number): RosterMonth {
  const clamped = Math.max(0, Math.min(ROSTER_SALES_MONTHS_BACK, monthsAgo));
  const d = new Date(CURRENT_YEAR, CURRENT_MONTH_INDEX - clamped, 1);
  return {
    monthsAgo: clamped,
    year: d.getFullYear(),
    monthIndex: d.getMonth(),
    label: `${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`.replace("Sept", "September"),
    shortLabel: `${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`,
  };
}

export function shiftRosterMonth(monthsAgo: number, direction: -1 | 1) {
  return Math.max(0, Math.min(ROSTER_SALES_MONTHS_BACK, monthsAgo + direction));
}

function derivedMonthTarget(asm: ASMRecord, monthsAgo: number, achieved: number | null): number | null {
  if (monthsAgo === 0) return ASM_SALES_TARGETS[asm.id]?.amount ?? 0;
  if (achieved == null || achieved <= 0) return null;
  const pct = Math.max(asm.sales, 50) / 100;
  return Math.round(achieved / pct / 500) * 500;
}

function monthSalesForTeam(asm: ASMRecord, mrs: { id: string }[], monthsAgo: number): Record<string, MrMonthSales> {
  const month = getRosterMonth(monthsAgo);
  const achievedAsm = getAsmMonthActual(asm.id, month.monthIndex, month.year);
  const targetAsm = derivedMonthTarget(asm, monthsAgo, achievedAsm);
  const seed = Number(asm.id.replace(/\D/g, "")) * 17 + monthsAgo * 11;
  const targets = targetAsm == null ? mrs.map(() => null) : splitAmount(targetAsm, mrs.length, seed);
  const achieveds = achievedAsm == null ? mrs.map(() => null) : splitAmount(achievedAsm, mrs.length, seed + 5);
  return Object.fromEntries(
    mrs.map((mr, index) => [mr.id, { target: targets[index] ?? null, achieved: achieveds[index] ?? null }])
  );
}

function topDoctorsFor(asmId: string, mrId: string, mrIndex: number, achieved: number | null): MrTopDoctor[] {
  const seen = new Set<string>();
  const named = [...(lastMonthArchiveByASM[asmId] ?? []), ...(thisMonthUnvisitedByASM[asmId] ?? [])].filter((doctor) => {
    if (doctor.mrId !== mrId || seen.has(doctor.id)) return false;
    seen.add(doctor.id);
    return true;
  });
  const shares = [0.28, 0.21, 0.16];
  return [0, 1, 2].map((slot) => {
    const existing = named[slot];
    const contribution =
      achieved == null ? null : Math.round((achieved * shares[slot]) / 500) * 500;
    if (existing) {
      return { name: existing.name, specialty: existing.specialty, contribution };
    }
    const first = TOP_DOCTOR_FIRST[(mrIndex * 3 + slot * 5) % TOP_DOCTOR_FIRST.length];
    const last = TOP_DOCTOR_LAST[(mrIndex * 7 + slot * 3) % TOP_DOCTOR_LAST.length];
    return {
      name: `Dr. ${first} ${last}`,
      specialty: SPECIALTIES[(mrIndex + slot) % SPECIALTIES.length],
      contribution,
    };
  });
}

function jointFieldDaysThisMonth(asmId: string) {
  const dates = new Set(
    jointVisitRecords
      .filter((visit) => visit.asmId === asmId && visit.date.startsWith(CURRENT_MONTH_PREFIX))
      .map((visit) => visit.date)
  );
  return dates.size;
}

function jointDaysWithMr(asmId: string, mrId: string) {
  return new Set(
    jointVisitRecords
      .filter((visit) => visit.asmId === asmId && visit.mrId === mrId && visit.date.startsWith(CURRENT_MONTH_PREFIX))
      .map((visit) => visit.date)
  ).size;
}

function chemistCountFor(asmIndex: number, mrIndex: number) {
  return 8 + ((asmIndex * 3 + mrIndex * 5) % 7);
}

function employmentFor(asm: ASMRecord): AsmEmployment {
  const seed = ASM_EMPLOYMENT[asm.id];
  return {
    employeeId: seed?.employeeId ?? `DRA-${asm.id}`,
    joiningDate: seed ? formatJoining(seed.joiningIso) : "—",
    phone: seed?.phone ?? "—",
    email: emailFor(asm.name),
    status: seed?.status ?? "Active",
  };
}

function buildTeam(asm: ASMRecord, asmIndex: number): TeamBundle {
  const mrs = mrRoster.filter((mr) => mr.asmId === asm.id);
  const teamSize = mrs.length;
  const activeMrCount = mrs.filter((mr) => mr.status === "active").length;
  const doctorCounts = splitInt(asm.doctorsTotal, teamSize);
  const visitedCounts = splitInt(asm.doctorsVisited, teamSize);
  const lastMonthSales = monthSalesForTeam(asm, mrs, 1);
  const currentSales = monthSalesForTeam(asm, mrs, 0);
  const ranked = [...mrs].sort((a, b) => (lastMonthSales[b.id]?.achieved ?? -1) - (lastMonthSales[a.id]?.achieved ?? -1));
  const topIds = new Set(
    ranked.filter((mr) => lastMonthSales[mr.id]?.achieved != null).slice(0, 3).map((mr) => mr.id)
  );
  const details: Record<string, MrDetailView> = {};

  const mrRows: MrRosterRow[] = mrs.map((mr, index) => {
    const territoryCode = territoryCodeFor(asm.territory, index);
    const subLocalities = subLocalitiesFor(asm.territory, index);
    const doctorCount = doctorCounts[index] ?? 0;
    const doctorsVisited = visitedCounts[index] ?? 0;
    const seed = asmIndex * 8 + index;
    const daysActive =
      mr.status === "offline" ? 14 + (hash(seed + 3) % 4) : FIELD_WORKING_DAYS - (hash(seed + 9) % 3);
    const dailyCallAverage = Number((3.8 + (hash(seed + 21) % 14) / 10).toFixed(1));
    const trend = [2, 1, 0].map((ago) => {
      const point = monthSalesForTeam(asm, mrs, ago)[mr.id];
      return { label: getRosterMonth(ago).shortLabel, amount: point?.achieved ?? null };
    });

    details[mr.id] = {
      id: mr.id,
      name: mr.name,
      initials: initialsFor(mr.name),
      dhcCode: mr.dhcCode,
      asmId: asm.id,
      asmName: asm.name,
      territoryCode,
      specialty: specialtyFor(index),
      status: mr.status,
      subLocalities,
      doctorCount,
      doctorsVisited,
      coveragePct: doctorCount > 0 ? Math.round((doctorsVisited / doctorCount) * 100) : 0,
      chemistCount: chemistCountFor(asmIndex, index),
      topDoctors: topDoctorsFor(asm.id, mr.id, seed, currentSales[mr.id]?.achieved ?? null),
      salesTrend: trend,
      dailyCallAverage,
      daysActive,
      fieldWorkingDays: FIELD_WORKING_DAYS,
      jointDaysWithAsm: jointDaysWithMr(asm.id, mr.id),
    };

    return {
      id: mr.id,
      name: mr.name,
      territoryCode,
      subLocalities,
      doctorCount,
      lastMonthAchieved: lastMonthSales[mr.id]?.achieved ?? null,
      isTopPerformer: topIds.has(mr.id),
    };
  });

  mrRows.sort((a, b) => (b.lastMonthAchieved ?? -1) - (a.lastMonthAchieved ?? -1) || a.name.localeCompare(b.name));

  const card: AsmRosterCard = {
    id: asm.id,
    name: asm.name,
    initials: getAsmInitials(asm.name),
    territory: asm.territory,
    code: asm.code,
    activeMrCount,
    teamSize,
    mtdPct: asm.sales,
  };

  const profile: AsmProfileView = {
    ...card,
    employment: employmentFor(asm),
    microAreaCodes: [...mrRows]
      .sort((a, b) => a.territoryCode.localeCompare(b.territoryCode))
      .map((row) => row.territoryCode),
    coveragePct: asm.doctorsTotal > 0 ? Math.round((asm.doctorsVisited / asm.doctorsTotal) * 100) : 0,
    doctorsVisited: asm.doctorsVisited,
    doctorsTotal: asm.doctorsTotal,
    mrRows,
    jointFieldDays: jointFieldDaysThisMonth(asm.id),
  };

  return { card, profile, details };
}

const TEAMS: Record<string, TeamBundle> = Object.fromEntries(
  asmDirectory.map((asm, index) => [asm.id, buildTeam(asm, index)])
);

export const ASM_ROSTER_MONTH_LABEL = CURRENT_MONTH_LABEL;

export function getAsmRosterCards(): AsmRosterCard[] {
  return asmDirectory.map((asm) => TEAMS[asm.id].card);
}

/** Treat slashes, hyphens, and extra spaces as the same so DHC/MR/001 matches DHC-MR-001. */
function normalizeSearch(value: string) {
  return value.toLowerCase().replace(/[/\-]+/g, "/").replace(/\s+/g, " ").trim();
}

function haystackForAsm(asmId: string): string {
  const asm = asmDirectory.find((row) => row.id === asmId);
  const team = TEAMS[asmId];
  if (!asm || !team) return "";

  const parts: string[] = [asm.name, asm.territory, asm.code, asm.id];

  mrRoster
    .filter((mr) => mr.asmId === asmId)
    .forEach((mr) => {
      parts.push(mr.name, mr.dhcCode, mr.id, mr.microArea);
    });
  team.profile.mrRows.forEach((row) => {
    parts.push(row.territoryCode);
  });

  const doctors = [...(thisMonthUnvisitedByASM[asmId] ?? []), ...(lastMonthArchiveByASM[asmId] ?? [])];
  doctors.forEach((doctor) => {
    parts.push(doctor.name, doctor.dhcCode, doctor.id);
  });

  Object.values(team.details).forEach((detail) => {
    detail.topDoctors.forEach((doctor) => parts.push(doctor.name));
  });

  return normalizeSearch(parts.join(" "));
}

function haystackMatches(haystack: string, needle: string) {
  if (!needle) return true;
  if (needle.includes("/")) return haystack.includes(needle);

  const tokens = haystack.split(" ").filter(Boolean);
  const words = needle.split(" ").filter(Boolean);
  return words.every((word) => tokens.some((token) => token === word));
}

const ROSTER_SEARCH_HAYSTACK: Record<string, string> = Object.fromEntries(
  asmDirectory.map((asm) => [asm.id, haystackForAsm(asm.id)])
);

/**
 * Reverse-lookup for the landing grid. Matches ASM name/territory/code,
 * any MR under that ASM (name or DHC/MR/…), or any doctor under those MRs
 * (name or DHC/HCP/…). Empty query returns the full roster.
 */
export function filterRosterCards(query: string): AsmRosterCard[] {
  const cards = getAsmRosterCards();
  const needle = normalizeSearch(query);
  if (!needle) return cards;
  return cards.filter((card) => haystackMatches(ROSTER_SEARCH_HAYSTACK[card.id] ?? "", needle));
}

export function getAsmProfile(asmId: string): AsmProfileView | null {
  return TEAMS[asmId]?.profile ?? null;
}

export function getMrMonthSales(asmId: string, monthsAgo: number): Record<string, MrMonthSales> {
  const mrs = mrRoster.filter((mr) => mr.asmId === asmId);
  const asm = asmDirectory.find((row) => row.id === asmId);
  if (!asm || mrs.length === 0) return {};
  return monthSalesForTeam(asm, mrs, monthsAgo);
}

export function getMrDetail(mrId: string): MrDetailView | null {
  for (const team of Object.values(TEAMS)) {
    if (team.details[mrId]) return team.details[mrId];
  }
  return null;
}

export function findAsmFromRosterQuery(asmParam: string | null) {
  if (!asmParam) return null;
  const decoded = decodeURIComponent(asmParam.replace(/\+/g, " ")).trim().toLowerCase();
  return (
    asmDirectory.find((asm) => asm.name.toLowerCase() === decoded) ??
    asmDirectory.find((asm) => asm.id.toLowerCase() === decoded) ??
    null
  );
}
