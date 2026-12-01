"use client";

import { useState, useEffect } from "react";
import { Globe2, TriangleAlert, ChevronDown, Star, Repeat } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";
import {
  asmDirectory,
  totalDoctorsVisited,
  totalDoctorsRegistered,
  regionalCoveragePct,
} from "@/lib/rbm/asm-data";
import { getUnvisitedDoctors, type Doctor } from "@/lib/rbm/doctor-data";
import { VerifiedTick } from "@/components/rbm/verified-tick";

// Kept the "Sheet" name/prop-shape (open/onOpenChange) so the RBM Overview
// page doesn't need any changes — this now renders as a center pop-up Dialog
// instead of a right-side slide-out panel.
interface CoverageSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Opened from a KOL escalation alert — auto-expand + highlight this ASM's card. */
  initialExpandedAsmId?: string;
  /** Live unvisited-doctor map so RBM verification ticks update immediately. */
  doctorsByAsm?: Record<string, Doctor[]>;
}

function coverageTone(pct: number) {
  if (pct < 65) return { bar: "from-rose-500 to-rose-400", text: "text-rose-600", chip: "bg-rose-50 border-rose-100 text-rose-700 hover:bg-rose-100" };
  if (pct < 80) return { bar: "from-amber-500 to-amber-400", text: "text-amber-600", chip: "bg-amber-50 border-amber-100 text-amber-700 hover:bg-amber-100" };
  return { bar: "from-emerald-500 to-emerald-400", text: "text-emerald-600", chip: "bg-emerald-50 border-emerald-100 text-emerald-700 hover:bg-emerald-100" };
}

export function CoverageSheet({ open, onOpenChange, initialExpandedAsmId, doctorsByAsm }: CoverageSheetProps) {
  // Worst coverage first — surfaces who needs attention without RBM having to scan/sort.
  const sorted = [...asmDirectory].sort(
    (a, b) => a.doctorsVisited / a.doctorsTotal - b.doctorsVisited / b.doctorsTotal
  );

  // Multiple ASM cards can be expanded independently — not a strict single-open accordion.
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  // Arriving here from a "KOL unvisited" alert click — jump straight to that
  // ASM's list already expanded, so the RBM doesn't have to hunt for it.
  useEffect(() => {
    if (open && initialExpandedAsmId) {
      setExpanded((prev) => new Set(prev).add(initialExpandedAsmId));
    }
  }, [open, initialExpandedAsmId]);

  // Reset to fully collapsed whenever the modal closes — regardless of how
  // it was closed (X button, backdrop click, Escape key all flow through
  // this same `open` prop going false), so it never reopens "remembering"
  // whatever was expanded last time.
  useEffect(() => {
    if (!open) {
      setExpanded(new Set());
    }
  }, [open]);

  function toggle(asmId: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(asmId)) next.delete(asmId);
      else next.add(asmId);
      return next;
    });
  }

  return (
    <Modal
      isOpen={open}
      onClose={() => onOpenChange(false)}
      title="Regional Coverage Breakdown"
      description="Unique doctors visited this month vs. total registered, by ASM territory."
      className="max-w-3xl"
    >
      <div className="space-y-5">
        <div className="rounded-2xl bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              <Globe2 className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Region Total</p>
              <p className="text-lg font-black mt-0.5">
                {totalDoctorsVisited.toLocaleString("en-IN")} / {totalDoctorsRegistered.toLocaleString("en-IN")}{" "}
                <span className="text-xs font-medium text-slate-400">Doctors Visited</span>
              </p>
            </div>
          </div>
          <div className="text-2xl font-black text-amber-400 shrink-0">{regionalCoveragePct}%</div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {sorted.map((asm) => {
            const pct = Math.round((asm.doctorsVisited / asm.doctorsTotal) * 100);
            const remaining = asm.doctorsTotal - asm.doctorsVisited;
            const tone = coverageTone(pct);
            const isOpen = expanded.has(asm.id);
            const unvisited = doctorsByAsm?.[asm.id] ?? getUnvisitedDoctors(asm.id);

            const isFocused = asm.id === initialExpandedAsmId;

            return (
              <div
                key={asm.id}
                className={cn(
                  "rounded-xl border p-3.5 shadow-sm transition-shadow",
                  isFocused ? "border-amber-200 ring-2 ring-amber-300 ring-offset-1" : "border-slate-100",
                  // Expanded cards take the full modal width — half a card is
                  // far too narrow to show a doctor's specialty + full MR name.
                  isOpen && "sm:col-span-2"
                )}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{asm.name}</p>
                    <p className="text-[11px] text-slate-400 truncate">{asm.territory}</p>
                  </div>
                  {pct < 65 && (
                    <span className="shrink-0 flex items-center gap-1 text-[10px] font-bold text-rose-600">
                      <TriangleAlert className="w-3 h-3" /> Failing
                    </span>
                  )}
                </div>

                <div className="flex items-baseline justify-between mb-1.5">
                  <p className="text-base font-black text-slate-900">
                    {asm.doctorsVisited}{" "}
                    <span className="text-xs font-medium text-slate-400">/ {asm.doctorsTotal} Visited</span>
                  </p>
                  <span className={`text-sm font-black ${tone.text}`}>{pct}%</span>
                </div>

                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden mb-2">
                  <div className={`h-full rounded-full bg-gradient-to-r ${tone.bar}`} style={{ width: `${pct}%` }} />
                </div>

                <button
                  type="button"
                  onClick={() => toggle(asm.id)}
                  disabled={remaining === 0}
                  className={cn(
                    "w-full flex items-center justify-between gap-1.5 text-[10px] font-bold border px-2 py-1 rounded-full transition disabled:cursor-default disabled:opacity-60",
                    tone.chip
                  )}
                >
                  <span>{remaining} doctors remaining</span>
                  {remaining > 0 && (
                    <ChevronDown className={cn("w-3 h-3 shrink-0 transition-transform", isOpen && "rotate-180")} />
                  )}
                </button>

                {isOpen && remaining > 0 && (
                  <div className="mt-3 rounded-xl bg-slate-50 border border-slate-100 p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                      Unvisited Doctors ({unvisited.length})
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
                      {unvisited.map((doc) => (
                        <div
                          key={doc.id}
                          className="flex items-start justify-between gap-2 bg-white rounded-lg border border-slate-100 px-3 py-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 flex items-center gap-1 min-w-0">
                              <span className="truncate">{doc.name}</span>
                              {doc.isRbmVerified && <VerifiedTick />}
                            </p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {doc.specialty} <span className="text-slate-300">•</span>{" "}
                              MR: <span className="font-semibold text-slate-700">{doc.mrName}</span>
                            </p>
                          </div>
                          <div className="shrink-0 flex flex-col items-end gap-1">
                            {doc.isKOL && (
                              <span className="flex items-center gap-0.5 text-[9px] font-bold text-amber-600 bg-amber-50 border border-amber-100 px-1.5 py-0.5 rounded-full">
                                <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" /> KOL
                              </span>
                            )}
                            {doc.isChronic && (
                              <span className="flex items-center gap-0.5 text-[9px] font-bold text-white bg-slate-900 px-1.5 py-0.5 rounded-full">
                                <Repeat className="w-2.5 h-2.5" /> 2 Months
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}
