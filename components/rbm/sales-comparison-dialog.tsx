"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Hourglass, Timer, Flag, Clock, Lock } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { asmDirectory } from "@/lib/rbm/asm-data";
import {
  SalesEntry,
  SalesStatus,
  initialThisMonthSales,
  CURRENT_MONTH_LABEL,
  MAX_MONTHS_BACK,
  getMonthLabel,
  getMonthCloseDate,
  getHistoricalMonth,
  formatRupees,
  formatDurationMs,
  ordinal,
} from "@/lib/rbm/sales-data";

interface SalesComparisonDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

const STATUS_STYLES: Record<SalesStatus, { label: string; bg: string; text: string; dot: string }> = {
  submitted: { label: "Submitted", bg: "bg-emerald-50 border-emerald-100", text: "text-emerald-700", dot: "bg-emerald-500" },
  pending: { label: "Pending Entry", bg: "bg-amber-50 border-amber-100", text: "text-amber-700", dot: "bg-amber-500" },
  locked: { label: "Locked – Missed Deadline", bg: "bg-rose-50 border-rose-100", text: "text-rose-700", dot: "bg-rose-600" },
  extended: { label: "Extension Active: Pending", bg: "bg-orange-50 border-orange-100", text: "text-orange-700", dot: "bg-orange-500" },
};

const EXTEND_OPTIONS = [5, 8, 10];

export function SalesComparisonDialog({ isOpen, onClose }: SalesComparisonDialogProps) {
  const [entries, setEntries] = useState<SalesEntry[]>(initialThisMonthSales);
  const [windowDeadline] = useState<number>(() => Date.now() + 14 * 60 * 60 * 1000);
  const [now, setNow] = useState<number>(() => Date.now());
  const [extendMenuOpenFor, setExtendMenuOpenFor] = useState<string | null>(null);
  const [monthsAgo, setMonthsAgo] = useState(1);

  // Live tick — drives every countdown in this dialog (window lock + extensions).
  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(interval);
  }, [isOpen]);

  // Auto-resolve expired states: an active extension that lapses reverts to
  // "locked" and bumps the missed streak, per the RBM-override business rule.
  useEffect(() => {
    setEntries((prev) =>
      prev.map((e) => {
        if (e.status === "extended" && e.extensionDeadline && e.extensionDeadline <= now) {
          return { ...e, status: "locked", amount: null, extensionDeadline: undefined, missedStreak: e.missedStreak + 1 };
        }
        if (e.status === "pending" && windowDeadline <= now) {
          return { ...e, status: "locked", amount: null, missedStreak: e.missedStreak + 1 };
        }
        return e;
      })
    );
  }, [now, windowDeadline]);

  const handleExtend = (asmId: string, hours: number) => {
    setEntries((prev) =>
      prev.map((e) =>
        e.asmId === asmId ? { ...e, status: "extended", extensionDeadline: Date.now() + hours * 60 * 60 * 1000 } : e
      )
    );
    setExtendMenuOpenFor(null);
  };

  const thisMonthTotal = useMemo(
    () => entries.filter((e) => e.status === "submitted").reduce((sum, e) => sum + (e.amount ?? 0), 0),
    [entries]
  );
  const submittedCount = entries.filter((e) => e.status === "submitted").length;

  const historicalData = useMemo(() => getHistoricalMonth(monthsAgo), [monthsAgo]);
  const historicalTotal = historicalData.filter((e) => e.submitted).reduce((sum, e) => sum + e.amount, 0);
  const historicalSubmittedCount = historicalData.filter((e) => e.submitted).length;

  const windowRemainingMs = windowDeadline - now;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Regional Sales — Monthly Rollup"
      description="Manually entered stockist figures. Pure passthrough — no pricing math, no inventory calculations."
      className="max-w-5xl"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* ============ LEFT: THIS MONTH (live) ============ */}
        <div className="space-y-3">
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 flex items-center gap-2.5">
            <Hourglass className="w-4 h-4 text-amber-600 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-bold text-amber-800">
                Month-End Lock: {formatDurationMs(windowRemainingMs)} Remaining
              </p>
              <p className="text-[10px] text-amber-700">{CURRENT_MONTH_LABEL} entry window</p>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">This Month (Live)</h4>
            <span className="text-[11px] font-bold text-slate-900">{submittedCount}/{asmDirectory.length} submitted</span>
          </div>

          <div className="space-y-2">
            {asmDirectory.map((asm) => {
              const entry = entries.find((e) => e.asmId === asm.id)!;
              const style = STATUS_STYLES[entry.status];
              return (
                <div key={asm.id} className="rounded-xl border border-slate-100 p-3 min-h-[68px] flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{asm.name}</p>
                    <p className="text-[10px] text-slate-400 truncate">{asm.territory}</p>
                  </div>

                  <div className="flex flex-col items-end gap-1 shrink-0 relative">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-black ${entry.amount ? "text-slate-900" : "text-slate-300"}`}>
                        {entry.amount ? formatRupees(entry.amount) : "₹ --"}
                      </span>
                      <span className={`text-[9px] font-bold uppercase tracking-wider border px-1.5 py-0.5 rounded flex items-center gap-1 ${style.bg} ${style.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} /> {style.label}
                      </span>
                    </div>

                    {entry.status === "locked" && (
                      <div className="flex items-center gap-2">
                        {entry.missedStreak >= 2 && (
                          <span className="text-[9px] font-bold text-rose-600 flex items-center gap-1">
                            <Flag className="w-2.5 h-2.5" /> Escalated · {ordinal(entry.missedStreak)} miss
                          </span>
                        )}
                        <button
                          onClick={() => setExtendMenuOpenFor(extendMenuOpenFor === asm.id ? null : asm.id)}
                          className="text-[10px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                        >
                          <Timer className="w-3 h-3" /> Extend Time
                        </button>
                      </div>
                    )}

                    {entry.status === "extended" && entry.extensionDeadline && (
                      <span className="text-[10px] font-bold text-orange-600 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {formatDurationMs(entry.extensionDeadline - now)} left
                      </span>
                    )}

                    {extendMenuOpenFor === asm.id && (
                      <div className="absolute right-0 top-full mt-1 w-44 bg-white border border-slate-200 rounded-lg shadow-xl z-20 overflow-hidden">
                        {EXTEND_OPTIONS.map((h) => (
                          <button
                            key={h}
                            onClick={() => handleExtend(asm.id, h)}
                            className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-amber-50 hover:text-amber-700 transition"
                          >
                            +{h} Hours{h === 10 ? " (Max)" : ""}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl bg-slate-900 text-white px-4 py-3 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">This Month Total</span>
            <span className="text-lg font-black">{formatRupees(thisMonthTotal)}</span>
          </div>
        </div>

        {/* ============ RIGHT: HISTORICAL (navigable) ============ */}
        <div className="space-y-3 md:border-l md:border-slate-100 md:pl-6">
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 flex items-center justify-between">
            <button
              onClick={() => setMonthsAgo((m) => Math.min(m + 1, MAX_MONTHS_BACK))}
              disabled={monthsAgo >= MAX_MONTHS_BACK}
              className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-amber-600 hover:border-amber-300 disabled:opacity-30 disabled:pointer-events-none transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="text-center">
              <p className="text-sm font-bold text-slate-900">{getMonthLabel(monthsAgo)}</p>
              <p className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                <Lock className="w-2.5 h-2.5" /> Closed on {getMonthCloseDate(monthsAgo)}
              </p>
            </div>
            <button
              onClick={() => setMonthsAgo((m) => Math.max(m - 1, 1))}
              disabled={monthsAgo <= 1}
              className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-amber-600 hover:border-amber-300 disabled:opacity-30 disabled:pointer-events-none transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Historical</h4>
            <span className="text-[11px] font-bold text-slate-900">
              {historicalSubmittedCount}/{asmDirectory.length} submitted
            </span>
          </div>

          <div className="space-y-2">
            {asmDirectory.map((asm) => {
              const h = historicalData.find((e) => e.asmId === asm.id)!;
              return (
                <div key={asm.id} className="rounded-xl border border-slate-100 p-3 min-h-[68px] flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{asm.name}</p>
                    <p className="text-[10px] text-slate-400 truncate">{asm.territory}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-sm font-black ${h.submitted ? "text-slate-900" : "text-slate-300"}`}>
                      {h.submitted ? formatRupees(h.amount) : "₹ --"}
                    </span>
                    {h.submitted ? (
                      <span className="text-[9px] font-bold uppercase tracking-wider border px-1.5 py-0.5 rounded flex items-center gap-1 bg-emerald-50 border-emerald-100 text-emerald-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Submitted
                      </span>
                    ) : (
                      <span className="text-[9px] font-bold uppercase tracking-wider border px-1.5 py-0.5 rounded flex items-center gap-1 bg-slate-100 border-slate-200 text-slate-500">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-400" /> Not Submitted
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {getMonthLabel(monthsAgo)} Total
            </span>
            <span className="text-lg font-black text-slate-900">{formatRupees(historicalTotal)}</span>
          </div>
        </div>
      </div>
    </Modal>
  );
}
