import { asmDirectory } from "./asm-data";

export type MRStatus = "active" | "offline";

export interface MRRecord {
  id: string;
  name: string;
  asmId: string;
  asmName: string;
  microArea: string;
  status: MRStatus;
  lastSync: string;
  /** Demo search code, e.g. DHC/MR/001. Priya Nair's first MR is 001. */
  dhcCode: string;
}

function formatMrDhcCode(n: number) {
  return `DHC/MR/${String(n).padStart(3, "0")}`;
}

const FIRST_NAMES = [
  "Meera", "Rajesh", "Amit", "Sneha", "Vikram", "Anita", "Sunil", "Vivek",
  "Pooja", "Rohan", "Divya", "Karthik", "Priyanka", "Nikhil", "Shreya", "Manoj",
  "Ritu", "Sandeep", "Neha", "Gaurav", "Ishaan", "Tanya", "Aakash", "Ritika",
  "Yash", "Simran", "Om", "Radha", "Girish", "Pallavi", "Harish", "Komal",
  "Ajay", "Smita", "Prakash", "Juhi", "Rakesh", "Alka", "Sameer", "Payal",
  "Vishal", "Renu", "Manish", "Kiran", "Lakshmi", "Arjun M",
];
const LAST_INITIALS = ["V.", "K.", "B.", "R.", "S.", "D.", "M.", "P.", "N.", "G.", "T.", "J.", "H.", "L.", "C."];

// 8 MRs per ASM (64 total). The split skews toward "more offline" for
// lower-performing ASMs, on purpose — mirrors the compliance ranking already
// established on the leaderboard, so this cross-references cleanly too.
const ACTIVE_OFFLINE_SPLIT: Record<string, { active: number; offline: number }> = {
  "ASM-01": { active: 7, offline: 1 },
  "ASM-02": { active: 7, offline: 1 },
  "ASM-03": { active: 6, offline: 2 },
  "ASM-04": { active: 5, offline: 3 },
  "ASM-05": { active: 5, offline: 3 },
  "ASM-06": { active: 4, offline: 4 },
  "ASM-07": { active: 3, offline: 5 },
  "ASM-08": { active: 1, offline: 7 },
};

const OFFLINE_HOURS = [24, 26, 30, 33, 36, 40, 44, 48, 52];

function buildRoster(): MRRecord[] {
  const roster: MRRecord[] = [];
  let nameIdx = 0;
  let offlineCounter = 0;
  let codeIdx = 1;

  asmDirectory.forEach((asm) => {
    const split = ACTIVE_OFFLINE_SPLIT[asm.id] ?? { active: 4, offline: 4 };

    for (let i = 0; i < split.active; i++) {
      roster.push({
        id: `MR-${asm.id}-A${i}`,
        name: `${FIRST_NAMES[nameIdx % FIRST_NAMES.length]} ${LAST_INITIALS[nameIdx % LAST_INITIALS.length]}`,
        asmId: asm.id,
        asmName: asm.name,
        microArea: `${asm.code}-${String(i + 1).padStart(2, "0")}`,
        status: "active",
        lastSync: "Just now",
        dhcCode: formatMrDhcCode(codeIdx++),
      });
      nameIdx++;
    }

    for (let i = 0; i < split.offline; i++) {
      const hrs = OFFLINE_HOURS[offlineCounter % OFFLINE_HOURS.length];
      roster.push({
        id: `MR-${asm.id}-O${i}`,
        name: `${FIRST_NAMES[nameIdx % FIRST_NAMES.length]} ${LAST_INITIALS[nameIdx % LAST_INITIALS.length]}`,
        asmId: asm.id,
        asmName: asm.name,
        microArea: `${asm.code}-${String(split.active + i + 1).padStart(2, "0")}`,
        status: "offline",
        lastSync: `${hrs} hrs ago`,
        dhcCode: formatMrDhcCode(codeIdx++),
      });
      nameIdx++;
      offlineCounter++;
    }
  });

  return roster;
}

export const mrRoster: MRRecord[] = buildRoster();
export const activeMRCount = mrRoster.filter((m) => m.status === "active").length;
export const offlineMRCount = mrRoster.filter((m) => m.status === "offline").length;
export const totalMRCount = mrRoster.length;

export function getMrCountForAsm(asmId: string): number {
  return mrRoster.filter((m) => m.asmId === asmId).length;
}
