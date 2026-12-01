"use client";

import { Trophy, Medal } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ASMPerformance {
  id: string;
  name: string;
  territory: string;
  sales: number;
  compliance: number;
}

interface ASMLeaderboardChartProps {
  data: ASMPerformance[];
  /** Limit how many bars render (e.g. 5 for a compact widget). Omit to show all. */
  limit?: number;
  /** Fixed pixel height of the plotted bar area. */
  chartHeight?: number;
}

const GRIDLINES = [100, 75, 50, 25, 0];

const rankBadgeStyles = [
  "ring-amber-400 bg-amber-50 text-amber-600", // 1st
  "ring-slate-300 bg-slate-100 text-slate-500", // 2nd
  "ring-orange-300 bg-orange-50 text-orange-600", // 3rd
];

export function ASMLeaderboardChart({ data, limit, chartHeight = 200 }: ASMLeaderboardChartProps) {
  const sorted = [...data].sort((a, b) => b.sales + b.compliance - (a.sales + a.compliance));
  const list = typeof limit === "number" ? sorted.slice(0, limit) : sorted;

  return (
    <div className="w-full">
      {/* Bar plotting area */}
      <div className="relative flex items-end gap-3 md:gap-4 pl-9" style={{ height: chartHeight }}>
        {/* Gridlines + axis labels */}
        <div className="absolute inset-0 pointer-events-none">
          {GRIDLINES.map((v) => (
            <div key={v} className="absolute left-9 right-0" style={{ bottom: `${v}%` }}>
              <div className="border-t border-dashed border-slate-100 w-full" />
              <span className="absolute -left-9 top-0 -translate-y-1/2 w-7 pr-1 text-right text-[9px] font-bold text-slate-300">
                {v}
              </span>
            </div>
          ))}
        </div>

        {/* Bars */}
        {list.map((asm) => (
          <div
            key={asm.id}
            className="relative z-10 flex h-full flex-1 min-w-[32px] max-w-[72px] items-end justify-center gap-1"
          >
            <div
              className="w-4 md:w-5 rounded-t-lg bg-gradient-to-t from-amber-500 to-amber-300 shadow-[0_2px_10px_-2px_rgba(245,158,11,0.5)] transition-all duration-500 hover:brightness-110"
              style={{ height: `${asm.sales}%` }}
              title={`${asm.name} — Sales Achievement ${asm.sales}%`}
            />
            <div
              className="w-4 md:w-5 rounded-t-lg bg-gradient-to-t from-indigo-500 to-indigo-300 shadow-[0_2px_10px_-2px_rgba(99,102,241,0.5)] transition-all duration-500 hover:brightness-110"
              style={{ height: `${asm.compliance}%` }}
              title={`${asm.name} — Visit Compliance ${asm.compliance}%`}
            />
          </div>
        ))}
      </div>

      {/* Avatar / rank / name row */}
      <div className="flex items-start gap-3 md:gap-4 pl-9 mt-3">
        {list.map((asm, index) => {
          const composite = Math.round((asm.sales + asm.compliance) / 2);
          return (
            <div key={asm.id} className="flex-1 min-w-[32px] max-w-[72px] flex flex-col items-center gap-1.5">
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center ring-2 shrink-0 font-black text-[10px]",
                  rankBadgeStyles[index] ?? "ring-slate-200 bg-white text-slate-400"
                )}
              >
                {index === 0 ? (
                  <Trophy className="w-3.5 h-3.5" />
                ) : index === 1 || index === 2 ? (
                  <Medal className="w-3.5 h-3.5" />
                ) : (
                  index + 1
                )}
              </div>
              <p className="text-[10px] font-bold text-slate-700 text-center leading-tight truncate w-full">
                {asm.name.split(" ")[0]}
              </p>
              <p className="text-[9px] text-slate-400 font-semibold">{composite}%</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
