"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowLeft,
  IndianRupee,
  Medal,
  Send,
  Target,
  Trophy,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";
import { asmDirectory } from "@/lib/rbm/asm-data";
import { TargetPlannerModal } from "@/components/rbm/target-planner-modal";
import {
  CURRENT_MONTH_LABEL,
  REGIONAL_MONTHLY_TARGET,
  achievementPct,
  buildSalesCommandRows,
  formatRupees,
  formatSignedPct,
  formatUnits,
  getPastRegionalTrend,
  variancePct,
  type SalesCommandRow,
} from "@/lib/rbm/sales-data";

type HubModal = "targets" | "leaderboard" | "finalize" | null;

function asmOf(id: string) {
  return asmDirectory.find((a) => a.id === id);
}

export function SalesDataHub() {
  const [rows, setRows] = useState<SalesCommandRow[]>(() => buildSalesCommandRows());
  const [isShowingUnits, setIsShowingUnits] = useState(false);
  const [activeDrilldownAsm, setActiveDrilldownAsm] = useState<string | null>(null);
  const [openModal, setOpenModal] = useState<HubModal>(null);
  const [rejectingAsmId, setRejectingAsmId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [executiveSummary, setExecutiveSummary] = useState("");
  const [regionSubmitted, setRegionSubmitted] = useState(false);

  const stats = useMemo(() => {
    const approved = rows.filter((row) => row.auditStatus === "approved");
    const approvedRevenue = approved.reduce((sum, row) => sum + (row.amount ?? 0), 0);
    const approvedCount = approved.length;
    const filedRevenue = rows.reduce((sum, row) => sum + (row.amount ?? 0), 0);
    const filedUnits = rows.reduce((sum, row) => sum + (row.units ?? 0), 0);
    const pace = achievementPct(approvedRevenue, REGIONAL_MONTHLY_TARGET);

    const ranked = [...rows].sort((a, b) => (b.amount ?? -1) - (a.amount ?? -1));
    const leader = ranked.find((row) => row.amount != null) ?? null;
    const leaderPct = leader ? achievementPct(leader.amount, leader.targetAmount) : null;

    return {
      approvedRevenue,
      approvedCount,
      filedRevenue,
      filedUnits,
      pace,
      leader,
      leaderPct,
      canSubmit: approvedCount === 8 && !regionSubmitted,
    };
  }, [regionSubmitted, rows]);

  const chartData = useMemo(() => {
    const past = getPastRegionalTrend();
    const current = {
      month: CURRENT_MONTH_LABEL.slice(0, 3),
      targetRevenue: REGIONAL_MONTHLY_TARGET,
      achievedRevenue: stats.filedRevenue,
      targetUnits: 0,
      achievedUnits: stats.filedUnits,
    };
    return [...past, current].map((point) => ({
      month: point.month,
      Target: point.targetRevenue / 100000,
      Achieved: isShowingUnits ? point.achievedUnits : point.achievedRevenue / 100000,
      targetRaw: point.targetRevenue,
      achievedRaw: isShowingUnits ? point.achievedUnits : point.achievedRevenue,
    }));
  }, [isShowingUnits, stats.filedRevenue, stats.filedUnits]);

  function updateRow(asmId: string, patch: Partial<SalesCommandRow>) {
    setRows((prev) => prev.map((row) => (row.asmId === asmId ? { ...row, ...patch } : row)));
  }

  function approve(asmId: string) {
    if (regionSubmitted) return;
    updateRow(asmId, { auditStatus: "approved", filingStatus: "submitted", rejectReason: "" });
  }

  function confirmReject() {
    if (!rejectingAsmId) return;
    const reason = rejectReason.trim();
    if (!reason) return;
    updateRow(rejectingAsmId, {
      auditStatus: "unreviewed",
      filingStatus: "pending",
      rejectReason: reason,
    });
    setRejectingAsmId(null);
    setRejectReason("");
  }

  const rejectingAsm = rejectingAsmId ? asmOf(rejectingAsmId) : undefined;
  const drillAsm = activeDrilldownAsm ? asmOf(activeDrilldownAsm) : undefined;
  const progressPct = (stats.approvedCount / 8) * 100;

  return (
    <div className="flex-1 min-h-0 overflow-y-auto p-6 lg:p-8 space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Sales Data</h2>
        <p className="text-xs text-slate-400 mt-1 font-medium">
          {CURRENT_MONTH_LABEL} MTD · approved filings waterfill the region total
        </p>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col justify-between min-h-[148px] gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <IndianRupee className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-900 leading-tight">
              {formatRupees(stats.approvedRevenue)}
            </h3>
            <p className="text-xs font-bold text-slate-700 mt-1.5">Regional Revenue (MTD)</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {stats.approvedCount === 0
                ? "No approved filings yet"
                : `From ${stats.approvedCount} approved ASM${stats.approvedCount === 1 ? "" : "s"}`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOpenModal("targets")}
          className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col justify-between min-h-[148px] gap-3 text-left hover:shadow-md hover:border-amber-200 transition"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-900 leading-tight">
              {stats.pace != null ? `${Math.round(stats.pace)}% to Target` : "—"}
            </h3>
            <p className="text-xs font-bold text-slate-700 mt-1.5">Target vs. Achieved</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {formatRupees(stats.approvedRevenue)} of {formatRupees(REGIONAL_MONTHLY_TARGET)}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setOpenModal("leaderboard")}
          className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col justify-between min-h-[148px] gap-3 text-left hover:shadow-md hover:border-sky-200 transition"
        >
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-900 leading-tight">
              {stats.leader ? asmOf(stats.leader.asmId)?.name ?? "—" : "—"}
            </h3>
            <p className="text-xs font-bold text-slate-700 mt-1.5">Leading ASM</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {stats.leader
                ? `${formatRupees(stats.leader.amount ?? 0)}${stats.leaderPct != null ? ` · ${Math.round(stats.leaderPct)}% to target` : ""}`
                : "No filed numbers yet"}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setOpenModal("finalize")}
          className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col justify-between min-h-[148px] gap-3 text-left hover:shadow-md hover:border-indigo-200 transition"
        >
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Send className="w-5 h-5" />
          </div>
          <div>
            {regionSubmitted ? (
              <>
                <h3 className="text-lg font-black text-emerald-700 leading-tight">Sent to Sr. Manager</h3>
                <p className="text-xs font-bold text-slate-700 mt-1.5">Submission Status</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Regional pack is locked</p>
              </>
            ) : (
              <>
                <h3 className="text-xl font-black text-slate-900 leading-tight">
                  {stats.approvedCount}/8 ASMs Approved
                </h3>
                <p className="text-xs font-bold text-slate-700 mt-1.5">Submission Status</p>
                <div className="mt-2 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </>
            )}
          </div>
        </button>
      </div>

      {activeDrilldownAsm ? (
        <div>
          <button
            type="button"
            onClick={() => setActiveDrilldownAsm(null)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Regional Sales
          </button>
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm px-8 py-16 text-center min-h-[360px] flex flex-col items-center justify-center">
            <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center mb-4">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              Drill-Down View for {drillAsm?.name ?? "ASM"}
            </h3>
            <p className="text-sm text-slate-500 mt-2 max-w-md">
              MR product mix for {drillAsm?.territory ?? "this territory"} will map into this pane next.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Monthly Regional Trend</h3>
                <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                  {isShowingUnits ? "Units moved · last 6 months" : "Last 6 months · target vs achieved"}
                </p>
              </div>
              <div className="flex rounded-xl bg-slate-50 p-1 ring-1 ring-slate-200">
                <button
                  type="button"
                  onClick={() => setIsShowingUnits(false)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-[11px] font-bold transition",
                    !isShowingUnits ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
                  )}
                >
                  Revenue (₹)
                </button>
                <button
                  type="button"
                  onClick={() => setIsShowingUnits(true)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-[11px] font-bold transition",
                    isShowingUnits ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
                  )}
                >
                  Units Sold
                </button>
              </div>
            </div>
            <div className="h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                  barGap={2}
                  barCategoryGap="28%"
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 11, fill: "#94a3b8", fontWeight: 700 }}
                    axisLine={{ stroke: "#e2e8f0" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#94a3b8", fontWeight: 700 }}
                    axisLine={false}
                    tickLine={false}
                    width={40}
                    tickFormatter={(value: number) => `${Math.round(value)}`}
                  />
                  <Tooltip
                    cursor={{ fill: "#e2e8f0", opacity: 0.28 }}
                    content={({ active, payload, label }) => {
                      if (!active || !payload?.length) return null;
                      const point = payload[0]?.payload as { targetRaw: number; achievedRaw: number };
                      return (
                        <div className="bg-white/95 backdrop-blur-sm rounded-xl border border-slate-200 shadow-[0_8px_24px_rgba(15,23,42,0.12)] px-3 py-2.5 text-xs">
                          <p className="font-bold text-slate-900 mb-1.5">{label}</p>
                          {!isShowingUnits && (
                            <p className="text-slate-500">Target: {formatRupees(point.targetRaw)}</p>
                          )}
                          <p className="text-amber-700 font-semibold">
                            {isShowingUnits ? "Units: " : "Achieved: "}
                            {isShowingUnits ? formatUnits(point.achievedRaw) : formatRupees(point.achievedRaw)}
                          </p>
                        </div>
                      );
                    }}
                  />
                  {!isShowingUnits && (
                    <Legend
                      iconType="circle"
                      iconSize={8}
                      wrapperStyle={{ fontSize: 11, fontWeight: 700, color: "#64748b" }}
                    />
                  )}
                  {!isShowingUnits && (
                    <Bar
                      dataKey="Target"
                      fill="#cbd5e1"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={26}
                      isAnimationActive={false}
                      style={{ filter: "drop-shadow(0 2px 3px rgba(148,163,184,0.35))" }}
                    />
                  )}
                  <Bar
                    dataKey="Achieved"
                    name={isShowingUnits ? "Units moved" : "Achieved"}
                    fill="#f59e0b"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={isShowingUnits ? 36 : 26}
                    isAnimationActive={false}
                    style={{ filter: "drop-shadow(0 3px 6px rgba(245,158,11,0.35))" }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">ASM Audit Table</h3>
              <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                Approve a submitted filing, or send it back with a reason
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[720px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-[10px] text-slate-500 uppercase tracking-wider">
                    <th className="px-5 py-3 font-bold">ASM Name</th>
                    <th className="px-5 py-3 font-bold">Territory</th>
                    <th className="px-5 py-3 font-bold text-right">Target (₹)</th>
                    <th className="px-5 py-3 font-bold text-right">Achieved (₹)</th>
                    <th className="px-5 py-3 font-bold text-right">Variance (%)</th>
                    <th className="px-5 py-3 font-bold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((row) => {
                    const asm = asmOf(row.asmId);
                    const variance = variancePct(row.amount, row.targetAmount);
                    const canAudit =
                      !regionSubmitted &&
                      row.filingStatus === "submitted" &&
                      row.auditStatus !== "approved";

                    return (
                      <tr key={row.asmId} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5">
                          <button
                            type="button"
                            onClick={() => setActiveDrilldownAsm(row.asmId)}
                            className="text-sm font-bold text-sky-700 hover:text-sky-900 hover:underline decoration-sky-300 underline-offset-2"
                          >
                            {asm?.name}
                          </button>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-500">{asm?.territory}</td>
                        <td className="px-5 py-3.5 text-sm font-semibold text-slate-700 text-right">
                          {formatRupees(row.targetAmount)}
                        </td>
                        <td className="px-5 py-3.5 text-sm font-black text-slate-900 text-right">
                          {row.amount != null ? formatRupees(row.amount) : "—"}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          {variance == null ? (
                            <span className="text-sm text-slate-300">—</span>
                          ) : (
                            <span
                              className={cn(
                                "text-sm font-bold",
                                variance >= 0 ? "text-emerald-600" : "text-rose-600"
                              )}
                            >
                              {formatSignedPct(variance)}
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1.5">
                            {row.auditStatus === "approved" ? (
                              <Badge
                                variant="outline"
                                className="bg-emerald-50 text-emerald-700 border-emerald-200"
                              >
                                Approved
                              </Badge>
                            ) : canAudit ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => approve(row.asmId)}
                                  className="h-7 px-2.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-[11px] font-bold transition"
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRejectingAsmId(row.asmId);
                                    setRejectReason("");
                                  }}
                                  className="h-7 px-2.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-[11px] font-bold transition"
                                >
                                  Reject
                                </button>
                              </>
                            ) : (
                              <span className="text-[11px] font-medium text-slate-400">Awaiting ASM</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <TargetPlannerModal
        isOpen={openModal === "targets"}
        onClose={() => setOpenModal(null)}
        locked={regionSubmitted}
      />

      <Modal
        isOpen={openModal === "leaderboard"}
        onClose={() => setOpenModal(null)}
        title="Regional Leaderboard"
        description={`${CURRENT_MONTH_LABEL} · ranked by revenue`}
        className="max-w-lg"
      >
        <ol className="space-y-2">
          {[...rows]
            .sort((a, b) => (b.amount ?? -1) - (a.amount ?? -1))
            .map((row, index) => {
              const asm = asmOf(row.asmId);
              const pct = achievementPct(row.amount, row.targetAmount);
              return (
                <li
                  key={row.asmId}
                  className="flex items-center gap-3 rounded-xl border border-slate-100 px-3 py-2.5"
                >
                  <RankMark rank={index + 1} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate-900 truncate">{asm?.name}</p>
                    <p className="text-[11px] text-slate-400 truncate">{asm?.territory}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-black text-slate-900">
                      {row.amount != null ? formatRupees(row.amount) : "—"}
                    </p>
                    <p className="text-[11px] font-semibold text-slate-500">
                      {pct != null ? `${Math.round(pct)}% to target` : "No filing"}
                    </p>
                  </div>
                </li>
              );
            })}
        </ol>
      </Modal>

      <Modal
        isOpen={openModal === "finalize"}
        onClose={() => setOpenModal(null)}
        title="Finalize Regional Report"
        description={
          regionSubmitted
            ? "Already sent to the Senior Manager"
            : `${stats.approvedCount}/8 approved · submit unlocks at 8/8`
        }
        className="max-w-2xl"
      >
        <div className="overflow-x-auto rounded-xl border border-slate-100">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500">
                <th className="px-3 py-2 font-bold">ASM</th>
                <th className="px-3 py-2 font-bold text-right">Achieved</th>
                <th className="px-3 py-2 font-bold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row) => {
                const asm = asmOf(row.asmId);
                const label =
                  row.auditStatus === "approved"
                    ? "Approved"
                    : row.filingStatus === "submitted"
                      ? "Submitted"
                      : "Awaiting ASM";
                return (
                  <tr key={row.asmId}>
                    <td className="px-3 py-2 font-semibold text-slate-800">{asm?.name}</td>
                    <td className="px-3 py-2 text-right font-bold text-slate-900">
                      {row.auditStatus === "approved" && row.amount != null ? formatRupees(row.amount) : "—"}
                    </td>
                    <td className="px-3 py-2 text-right text-[11px] font-semibold text-slate-500">{label}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <label className="block text-xs font-bold text-slate-600 mt-4 mb-1.5">RBM Executive Summary</label>
        <textarea
          value={executiveSummary}
          onChange={(event) => setExecutiveSummary(event.target.value)}
          rows={5}
          disabled={regionSubmitted}
          placeholder="Region pacing, exceptions, and what you are escalating to the Senior Manager…"
          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-300 disabled:bg-slate-50"
        />
        <div className="flex justify-end mt-4">
          <Button
            type="button"
            disabled={!stats.canSubmit}
            onClick={() => {
              setRegionSubmitted(true);
              setOpenModal(null);
            }}
            className="bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40"
          >
            Submit to Sr. Manager
          </Button>
        </div>
      </Modal>

      <Modal
        isOpen={Boolean(rejectingAsmId)}
        onClose={() => {
          setRejectingAsmId(null);
          setRejectReason("");
        }}
        title="Reject sales filing"
        description={
          rejectingAsm
            ? `Send ${rejectingAsm.name}'s numbers back. They will return to Pending.`
            : undefined
        }
      >
        <label className="block text-xs font-bold text-slate-600 mb-1.5">Rejection reason</label>
        <textarea
          value={rejectReason}
          onChange={(event) => setRejectReason(event.target.value)}
          rows={4}
          placeholder="e.g. Mismatch with stockist data"
          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-200 focus:border-rose-300"
        />
        <div className="flex justify-end gap-2 mt-4">
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setRejectingAsmId(null);
              setRejectReason("");
            }}
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={!rejectReason.trim()}
            onClick={confirmReject}
            className="bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50"
          >
            Confirm reject
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function RankMark({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
        <Trophy className="w-4 h-4" />
      </div>
    );
  }
  if (rank === 2) {
    return (
      <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
        <Medal className="w-4 h-4" />
      </div>
    );
  }
  if (rank === 3) {
    return (
      <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center shrink-0">
        <Medal className="w-4 h-4" />
      </div>
    );
  }
  return (
    <div className="w-8 h-8 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center text-xs font-black shrink-0">
      {rank}
    </div>
  );
}
