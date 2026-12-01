"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";
import { asmDirectory } from "@/lib/rbm/asm-data";
import { getMrCountForAsm } from "@/lib/rbm/mr-roster";
import { buildTargetPlanRows, ensurePlanMonths } from "@/lib/rbm/planning-api";
import {
  FIRST_EDITABLE_PLAN_MONTH,
  formatInr,
  getOverviewMonths,
  isPlanMonthReadOnly,
  shiftPlanningMonth,
  type PlanningMonth,
  type TargetPlanRow,
} from "@/lib/rbm/sales-data";

type PlannerView = "edit" | "overview";

function asmOf(id: string) {
  return asmDirectory.find((a) => a.id === id);
}

function parseRupeeInput(raw: string): number | null {
  const cleaned = raw.replace(/,/g, "").trim();
  if (cleaned === "") return null;
  const n = Number.parseInt(cleaned, 10);
  if (!Number.isFinite(n) || n < 0) return null;
  return n;
}

export function TargetPlannerModal({
  isOpen,
  onClose,
  locked,
}: {
  isOpen: boolean;
  onClose: () => void;
  locked?: boolean;
}) {
  const [planRows, setPlanRows] = useState<TargetPlanRow[]>(() => buildTargetPlanRows());
  const [cursorMonth, setCursorMonth] = useState<PlanningMonth>(FIRST_EDITABLE_PLAN_MONTH);
  const [view, setView] = useState<PlannerView>("edit");
  const persistTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const overviewMonths = useMemo(() => getOverviewMonths(cursorMonth), [cursorMonth]);

  useEffect(() => {
    const months = view === "overview" ? getOverviewMonths(cursorMonth) : [cursorMonth];
    setPlanRows((prev) => ensurePlanMonths(prev, months));
  }, [view, cursorMonth]);

  useEffect(() => {
    const timers = persistTimers.current;
    return () => {
      Object.values(timers).forEach((timer) => clearTimeout(timer));
    };
  }, []);

  const monthId = cursorMonth.id;
  const monthLocked = locked || isPlanMonthReadOnly(cursorMonth);
  const refMonth = cursorMonth.monthIndex === 0 ? 11 : cursorMonth.monthIndex - 1;
  const refYear = cursorMonth.monthIndex === 0 ? cursorMonth.year - 1 : cursorMonth.year;
  const refShort = new Date(refYear, refMonth, 1).toLocaleString("en-US", { month: "short" });
  const unsentCount = planRows.filter((row) => {
    const cell = row.months[monthId];
    return cell && !cell.sent && cell.value != null;
  }).length;

  const editTotals = useMemo(() => {
    let reference = 0;
    let target = 0;
    planRows.forEach((row) => {
      const cell = row.months[monthId];
      target += cell?.value ?? 0;
      reference += cell?.previousMonthAchieved ?? 0;
    });
    return { reference, target };
  }, [monthId, planRows]);

  const overviewTotals = useMemo(() => {
    const byMonth = overviewMonths.map((month) =>
      planRows.reduce((sum, row) => sum + (row.months[month.id]?.value ?? 0), 0)
    );
    const grand = byMonth.reduce((sum, value) => sum + value, 0);
    return { byMonth, grand };
  }, [overviewMonths, planRows]);

  function stepMonth(delta: number) {
    setCursorMonth((prev) => shiftPlanningMonth(prev, delta));
  }

  function persistCell(asmId: string, value: number | null) {
    const key = `${asmId}:${monthId}`;
    if (persistTimers.current[key]) clearTimeout(persistTimers.current[key]);
    persistTimers.current[key] = setTimeout(() => {
      // Mock backend write of the auto-saved target. UI state is already updated.
      void value;
    }, 400);
  }

  function onTargetChange(asmId: string, raw: string) {
    if (monthLocked) return;
    if (raw !== "" && !/^\d+$/.test(raw.replace(/,/g, ""))) return;
    const parsed = raw === "" ? null : parseRupeeInput(raw);
    if (raw !== "" && parsed == null) return;
    setPlanRows((prev) =>
      prev.map((row) => {
        if (row.asmId !== asmId) return row;
        const cell = row.months[monthId] ?? {
          value: parsed,
          previousMonthAchieved: null,
          sent: false,
        };
        const unchanged = cell.value === parsed;
        return {
          ...row,
          months: {
            ...row.months,
            [monthId]: {
              ...cell,
              value: parsed,
              sent: unchanged ? cell.sent : false,
            },
          },
        };
      })
    );
    persistCell(asmId, parsed);
  }

  function sendToAsm(asmId: string) {
    if (monthLocked) return;
    setPlanRows((prev) =>
      prev.map((row) => {
        if (row.asmId !== asmId) return row;
        const cell = row.months[monthId];
        if (!cell || cell.sent || cell.value == null) return row;
        return {
          ...row,
          months: { ...row.months, [monthId]: { ...cell, sent: true } },
        };
      })
    );
  }

  function sendAllToAsms() {
    if (monthLocked || unsentCount === 0) return;
    setPlanRows((prev) =>
      prev.map((row) => {
        const cell = row.months[monthId];
        if (!cell || cell.sent || cell.value == null) return row;
        return {
          ...row,
          months: { ...row.months, [monthId]: { ...cell, sent: true } },
        };
      })
    );
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Target Planning & Forecasting"
      description={
        view === "overview"
          ? `Half-year window starting ${cursorMonth.shortLabel} ${cursorMonth.year}`
          : monthLocked
            ? "Closed month · targets are locked"
            : "Numbers auto-save as you type · send when ready"
      }
      className={view === "overview" ? "max-w-[95vw]" : "max-w-4xl"}
      titleAddon={
        <div className="flex items-center rounded-lg border border-slate-200 bg-white">
          <button
            type="button"
            onClick={() => stepMonth(-1)}
            className="h-8 w-8 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-50 rounded-l-lg"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="min-w-[9.5rem] px-2 text-center text-sm font-semibold text-slate-800">
            {cursorMonth.label}
          </span>
          <button
            type="button"
            onClick={() => stepMonth(1)}
            className="h-8 w-8 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-50 rounded-r-lg"
            aria-label="Next month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      }
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-2 mb-4">
        <div className="flex rounded-xl bg-slate-50 p-1 ring-1 ring-slate-200">
          <button
            type="button"
            onClick={() => setView("edit")}
            className={cn(
              "px-3 py-1.5 rounded-lg text-[11px] font-bold transition",
              view === "edit" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
            )}
          >
            Edit Month
          </button>
          <button
            type="button"
            onClick={() => setView("overview")}
            className={cn(
              "px-3 py-1.5 rounded-lg text-[11px] font-bold transition",
              view === "overview" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
            )}
          >
            6-Month Overview
          </button>
        </div>
        {view === "edit" && (
          <Button
            type="button"
            disabled={monthLocked || unsentCount === 0}
            onClick={sendAllToAsms}
            className="h-10 bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40"
          >
            <Send className="w-3.5 h-3.5" />
            Send All to ASMs
            {unsentCount > 0 ? ` (${unsentCount})` : ""}
          </Button>
        )}
      </div>

      {view === "edit" ? (
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[10px] text-slate-500 uppercase tracking-wider">
                <th className="px-5 py-3 font-bold">ASM / Territory</th>
                <th className="px-5 py-3 font-bold">Reference (Last Month)</th>
                <th className="px-5 py-3 font-bold">Target</th>
                <th className="px-5 py-3 font-bold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {planRows.map((row) => {
                const asm = asmOf(row.asmId);
                const mrCount = getMrCountForAsm(row.asmId);
                const cell = row.months[monthId];
                const sent = Boolean(cell?.sent);
                const hasTarget = cell?.value != null;
                const actual = cell?.previousMonthAchieved ?? null;
                return (
                  <tr key={row.asmId}>
                    <td className="px-5 py-5">
                      <p className="text-sm font-bold text-slate-900">{asm?.name}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {asm?.territory} • {mrCount} MRs
                      </p>
                    </td>
                    <td className="px-5 py-5 text-sm text-slate-500">
                      {refShort} Actuals:{" "}
                      <span className="font-semibold text-slate-700 tabular-nums">
                        {actual != null ? formatInr(actual) : "—"}
                      </span>
                    </td>
                    <td className="px-5 py-5">
                      <div className="relative w-44">
                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                          ₹
                        </span>
                        <input
                          type="text"
                          inputMode="numeric"
                          disabled={monthLocked}
                          value={cell?.value != null ? String(cell.value) : ""}
                          onChange={(event) => onTargetChange(row.asmId, event.target.value)}
                          aria-label={`${asm?.name} ${cursorMonth.label} target`}
                          className="h-10 w-full rounded-md border border-slate-200 bg-white pl-7 pr-3 text-sm font-semibold text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-300 disabled:bg-slate-50 disabled:text-slate-400"
                        />
                      </div>
                    </td>
                    <td className="px-5 py-5 text-right">
                      {sent || monthLocked ? (
                        <Button
                          type="button"
                          variant="ghost"
                          disabled
                          className="h-8 text-emerald-700 disabled:opacity-100"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Sent
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          disabled={!hasTarget}
                          onClick={() => sendToAsm(row.asmId)}
                          className="h-8 text-xs font-bold border-slate-200"
                        >
                          Send to ASM
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 border-t border-slate-200">
                <td className="px-5 py-4 text-xs font-black uppercase tracking-wider text-slate-600">
                  Regional total
                </td>
                <td className="px-5 py-4 text-sm font-bold text-slate-700 tabular-nums">
                  {formatInr(editTotals.reference)}
                </td>
                <td className="px-5 py-4 text-sm font-black text-slate-900 tabular-nums">
                  {formatInr(editTotals.target)}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[880px] text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[10px] text-slate-500 uppercase tracking-wider">
                <th className="px-4 py-3 font-bold sticky left-0 bg-slate-50">ASM / Territory</th>
                {overviewMonths.map((month) => (
                  <th key={month.id} className="px-3 py-3 font-bold text-right whitespace-nowrap">
                    {month.shortLabel} {String(month.year).slice(2)}
                  </th>
                ))}
                <th className="px-4 py-3 font-bold text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {planRows.map((row) => {
                const asm = asmOf(row.asmId);
                const mrCount = getMrCountForAsm(row.asmId);
                const values = overviewMonths.map((month) => row.months[month.id]?.value ?? null);
                const rowTotal = values.reduce((sum: number, value) => sum + (value ?? 0), 0);
                return (
                  <tr key={row.asmId} className="hover:bg-slate-50/70">
                    <td className="px-4 py-4 sticky left-0 bg-white">
                      <p className="text-sm font-bold text-slate-900">{asm?.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {asm?.territory} • {mrCount} MRs
                      </p>
                    </td>
                    {overviewMonths.map((month, index) => (
                      <td key={month.id} className="px-3 py-4 text-right text-sm font-semibold text-slate-800 tabular-nums">
                        {values[index] != null ? formatInr(values[index]!) : "—"}
                      </td>
                    ))}
                    <td className="px-4 py-4 text-right text-sm font-black text-slate-900 tabular-nums">
                      {formatInr(rowTotal)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 border-t border-slate-200">
                <td className="px-4 py-3 text-xs font-black uppercase tracking-wider text-slate-600 sticky left-0 bg-slate-50">
                  Regional total
                </td>
                {overviewTotals.byMonth.map((value, index) => (
                  <td
                    key={overviewMonths[index].id}
                    className="px-3 py-3 text-right text-sm font-black text-slate-800 tabular-nums"
                  >
                    {formatInr(value)}
                  </td>
                ))}
                <td className="px-4 py-3 text-right text-sm font-black text-slate-900 tabular-nums">
                  {formatInr(overviewTotals.grand)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </Modal>
  );
}
