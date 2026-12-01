import { CURRENT_MONTH_INDEX } from "./sales-data";

// ---------------------------------------------------------------------------
// PRODUCT MOVERS — PURE UNIT TRACKING
// ---------------------------------------------------------------------------
// No pricing/revenue math per the blueprint — everything here is derived
// strictly from raw unit counts an ASM typed in. `history` is the last 6
// months of that raw number, oldest -> newest; unitsThisMonth/unitsLastMonth
// are never hand-typed, they're always read off the array itself.

export interface ProductMoverEntry {
  name: string;
  pack: string;
  /** Last 6 months of raw units sold, oldest -> newest. Last item = this month. */
  history: number[];
}

export const productCatalog: ProductMoverEntry[] = [
  // Top performers — steady/accelerating climbs.
  { name: "Dravya-Cardio 20mg", pack: "5×2 ml Injection", history: [210, 230, 265, 310, 356, 420] },
  { name: "ImmunoBoost Forte", pack: "10×1 Tablet Strip", history: [280, 295, 305, 318, 335, 365] },
  { name: "RespireEase Syrup", pack: "100 ml Bottle", history: [250, 255, 260, 268, 276, 290] },
  // Stalling SKUs — steady/accelerating declines.
  { name: "CardioFlex 10mg", pack: "5×2 ml Injection", history: [180, 175, 160, 140, 103, 60] },
  { name: "GastroCalm 40mg", pack: "10×1 Tablet Strip", history: [140, 135, 125, 115, 100, 85] },
  { name: "NeuroVit Plus", pack: "30 ml Bottle", history: [130, 128, 122, 118, 111, 102] },
  // Flat/neutral SKUs — round out the catalog without displacing the
  // top-3 / bottom-3 cutoffs above (all sit strictly between them).
  { name: "PainRelief Gel 2%", pack: "30 g Tube", history: [150, 148, 152, 149, 151, 152] },
  { name: "VitaBoost Multivit", pack: "15×1 Tablet Strip", history: [95, 98, 94, 97, 93, 95] },
  { name: "DermaCare Cream 1%", pack: "20 g Tube", history: [70, 72, 69, 71, 68, 70] },
  { name: "AllerStop 10mg", pack: "10×1 Tablet Strip", history: [110, 108, 109, 106, 108, 105] },
];

export function getUnitsThisMonth(p: ProductMoverEntry): number {
  return p.history[p.history.length - 1];
}

export function getUnitsLastMonth(p: ProductMoverEntry): number {
  return p.history[p.history.length - 2];
}

/**
 * Month-over-month % change, rounded to the nearest whole number. Guards
 * against a brand-new product launch (unitsLastMonth === 0) which would
 * otherwise divide-by-zero into NaN/Infinity — treated as a flat +100%
 * "new to the market" growth instead of crashing the sort/render below.
 */
export function getMoMGrowth(p: ProductMoverEntry): number {
  const thisMonth = getUnitsThisMonth(p);
  const lastMonth = getUnitsLastMonth(p);
  if (lastMonth === 0) return 100;
  return Math.round(((thisMonth - lastMonth) / lastMonth) * 100);
}

export interface ProductMoverWithGrowth extends ProductMoverEntry {
  unitsThisMonth: number;
  unitsLastMonth: number;
  momGrowth: number;
}

export const productMoversWithGrowth: ProductMoverWithGrowth[] = productCatalog.map((p) => ({
  ...p,
  unitsThisMonth: getUnitsThisMonth(p),
  unitsLastMonth: getUnitsLastMonth(p),
  momGrowth: getMoMGrowth(p),
}));

// Top Performers: positive growth only, highest first.
export const productMoversTop = [...productMoversWithGrowth]
  .filter((p) => p.momGrowth > 0)
  .sort((a, b) => b.momGrowth - a.momGrowth)
  .slice(0, 3);

// Stalling SKUs: negative growth only, steepest drop first.
export const productMoversBottom = [...productMoversWithGrowth]
  .filter((p) => p.momGrowth < 0)
  .sort((a, b) => a.momGrowth - b.momGrowth)
  .slice(0, 3);

export const productMoversMax = Math.max(...productCatalog.map((p) => getUnitsThisMonth(p)));

const MONTH_ABBR = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Month labels for a 6-entry `history` array, ending at the current month. */
export function getHistoryMonthLabels(): string[] {
  return Array.from({ length: 6 }, (_, i) => {
    const monthsAgo = 5 - i;
    const idx = (CURRENT_MONTH_INDEX - monthsAgo + 12) % 12;
    return MONTH_ABBR[idx];
  });
}
