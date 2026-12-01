"use client";

import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileText,
  MapPin,
  Clock,
  Package,
  MessageSquare,
  CalendarDays,
  TrendingUp,
  Activity,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";
import { asmDirectory } from "@/lib/rbm/asm-data";
import { eowReports, getAsmInitials, type EowReportStatus } from "@/lib/rbm/eow-reports";
import {
  buildWeekNarrative,
  currentReportWeekId,
  findAsmFromQuery,
  formatTerritoryCode,
  formatVisitDate,
  getVisitsForAsmWeek,
  mrFirstName,
  reportWeeks,
  type JointVisitRecord,
} from "@/lib/rbm/joint-visit-reports";
import { SalesDataHub } from "@/components/rbm/sales-data-hub";

type HubTab = "reports" | "regional" | "sales";

const TABS: { id: HubTab; label: string }[] = [
  { id: "sales", label: "Sales Data" },
  { id: "reports", label: "ASM Joint-Visits" },
  { id: "regional", label: "My Regional Report" },
];

const STATUS_STYLE: Record<EowReportStatus, string> = {
  submitted: "bg-emerald-50 text-emerald-700 border-emerald-200",
  overdue: "bg-rose-50 text-rose-700 border-rose-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
};

function parseTab(raw: string | null): HubTab {
  if (raw === "regional" || raw === "sales" || raw === "reports") return raw;
  return "sales";
}

function ReportsHub() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = parseTab(searchParams.get("tab"));
  const asmFromUrl = findAsmFromQuery(searchParams.get("asm"));

  const [weekIndex, setWeekIndex] = useState(0);
  const [openLog, setOpenLog] = useState<JointVisitRecord | null>(null);

  const selectedAsm = asmFromUrl ?? asmDirectory[0];
  const week = reportWeeks[weekIndex] ?? reportWeeks[0];
  const visits = useMemo(
    () => getVisitsForAsmWeek(selectedAsm.id, week.id),
    [selectedAsm.id, week.id]
  );
  const narrative = useMemo(
    () => buildWeekNarrative(selectedAsm.name, selectedAsm.territory, week.label, visits),
    [selectedAsm.name, selectedAsm.territory, week.label, visits]
  );
  const eow = eowReports.find((r) => r.asmId === selectedAsm.id);
  const isCurrentWeek = week.id === currentReportWeekId;
  const reportCode = `${formatTerritoryCode(selectedAsm.id)} • ${week.label} joint-visit summary`;

  function writeParams(next: { tab?: HubTab; asm?: string }) {
    const nextTab = next.tab ?? tab;
    const nextAsm = next.asm ?? selectedAsm.name;
    router.replace(
      `/rbm/reports?tab=${encodeURIComponent(nextTab)}&asm=${encodeURIComponent(nextAsm)}`,
      { scroll: false }
    );
  }

  function selectAsm(name: string) {
    setOpenLog(null);
    writeParams({ tab: "reports", asm: name });
  }

  function shiftWeek(direction: -1 | 1) {
    setWeekIndex((prev) => Math.min(11, Math.max(0, prev + direction)));
    setOpenLog(null);
  }

  return (
    <div className="absolute inset-0 flex flex-col bg-[#FDFBF7]">
      <header className="py-4 bg-white border-b border-slate-200 px-6 shrink-0">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 bg-amber-50 rounded-xl shrink-0">
              <TrendingUp className="w-5 h-5 text-amber-600" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base font-bold text-slate-900">Sales &amp; Reports</h1>
              <p className="text-xs text-slate-500 truncate">Joint-visit summaries, regional rollup, and ASM sales</p>
            </div>
          </div>

          <div className="flex w-full lg:w-auto rounded-2xl bg-amber-50 p-1 ring-1 ring-amber-200">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => writeParams({ tab: item.id })}
                className={cn(
                  "flex-1 lg:flex-none px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition whitespace-nowrap",
                  tab === item.id
                    ? "bg-amber-400 text-slate-900 shadow-sm"
                    : "text-amber-800/75 hover:text-amber-950 hover:bg-amber-100/70"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {tab === "reports" && (
        <div className="flex flex-1 min-h-0">
          <aside className="w-72 shrink-0 border-r border-slate-200 bg-white flex flex-col min-h-0">
            <div className="px-3 py-3 border-b border-slate-100 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1">ASM teams</p>
              <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl px-1 py-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => shiftWeek(1)}
                  disabled={weekIndex >= 11}
                  className="h-7 w-7 text-slate-500 hover:bg-white"
                  title="Older week"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <div className="flex-1 text-center min-w-0">
                  <p className="text-xs font-bold text-slate-900 leading-none">{week.label}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5 truncate">{week.rangeLabel}</p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => shiftWeek(-1)}
                  disabled={weekIndex <= 0}
                  className="h-7 w-7 text-slate-500 hover:bg-white"
                  title="Newer week"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <nav className="p-2 space-y-1 overflow-y-auto flex-1">
              {asmDirectory.map((asm) => {
                const status = eowReports.find((r) => r.asmId === asm.id)?.status;
                const active = asm.id === selectedAsm.id;
                return (
                  <button
                    key={asm.id}
                    type="button"
                    onClick={() => selectAsm(asm.name)}
                    className={cn(
                      "w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition",
                      active ? "bg-indigo-50 ring-1 ring-indigo-200" : "hover:bg-slate-50"
                    )}
                  >
                    <Avatar className={cn("bg-slate-100 text-slate-600", active && "bg-indigo-100 text-indigo-700")}>
                      <AvatarFallback className="text-[10px] font-bold bg-transparent">
                        {getAsmInitials(asm.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className={cn("text-sm font-bold truncate", active ? "text-indigo-900" : "text-slate-900")}>
                        {asm.name}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">{formatTerritoryCode(asm.id)}</p>
                    </div>
                    {isCurrentWeek && status && (
                      <span className={cn("text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full border shrink-0", STATUS_STYLE[status])}>
                        {status}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>

          <section className="flex-1 min-w-0 overflow-y-auto p-6 lg:p-8">
            <div className="flex items-start justify-between gap-3 mb-5">
              <div className="min-w-0">
                <h2 className="text-xl font-bold text-slate-900">{selectedAsm.name}</h2>
                <p className="text-xs text-slate-400 mt-1 font-medium tracking-wide">{reportCode}</p>
              </div>
              {isCurrentWeek && eow && (
                <Badge variant="outline" className={STATUS_STYLE[eow.status]}>
                  {eow.status === "submitted" ? "Report submitted" : eow.status === "overdue" ? "Overdue" : "Pending"}
                </Badge>
              )}
            </div>

            {visits.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
                <ClipboardList className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                <p className="text-sm font-bold text-slate-800">No joint-visit summary for this week</p>
                <p className="text-xs text-slate-400 mt-1.5 max-w-sm mx-auto">
                  {isCurrentWeek && eow?.status === "overdue"
                    ? `${selectedAsm.name} has not submitted their end-of-week report yet.`
                    : "There are no filed joint visits for this ASM in the selected week."}
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="bg-muted/30 bg-slate-100/70 p-6 rounded-lg border border-slate-100">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">Executive summary</p>
                  <div className="space-y-3 text-[15px] leading-relaxed text-slate-700 font-medium">
                    {narrative.map((p) => (
                      <p key={p.slice(0, 24)}>{p}</p>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-900 mb-3">Forwarded MR Field Logs</h3>
                  <div className="flex flex-wrap gap-2">
                    {visits.map((visit) => (
                      <button
                        key={visit.id}
                        type="button"
                        onClick={() => setOpenLog(visit)}
                        className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-left shadow-sm hover:border-indigo-300 hover:bg-indigo-50 hover:shadow transition"
                      >
                        <span className="w-7 h-7 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                          <Activity className="w-3.5 h-3.5" />
                        </span>
                        <span className="text-xs font-bold text-slate-800">
                          MR {mrFirstName(visit.mrName)} — Route Log ({formatVisitDate(visit.date)})
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {tab === "regional" && (
        <div className="flex-1 min-h-0 overflow-y-auto p-6 lg:p-8">
          <div className="max-w-4xl">
            <h2 className="text-xl font-bold text-slate-900">My Regional Report</h2>
            <p className="text-xs text-slate-400 mt-1 font-medium">Bengaluru Region • {week.label}</p>
            <div className="mt-6 bg-slate-100/70 p-6 rounded-lg border border-slate-100 space-y-3 text-[15px] leading-relaxed text-slate-700 font-medium">
              <p>
                Regional coverage is holding at planned levels this week. Five of eight ASMs have filed their
                end-of-week joint-visit summaries on time; Ananya Rao, Meenal Joshi, and Rajeev Menon remain overdue
                and have been flagged for a reminder.
              </p>
              <p>
                Joint-visit quality on the filed reports is consistent — ASMs are accompanying MRs into KOL and
                mid-tier clinics, not just reviewing numbers remotely. I will use next week&apos;s 1:1s to push the
                three delayed filings and to audit any thin micro-areas called out in the narratives.
              </p>
            </div>
          </div>
        </div>
      )}

      {tab === "sales" && <SalesDataHub />}

      <Modal
        isOpen={Boolean(openLog)}
        onClose={() => setOpenLog(null)}
        title={openLog ? `MR ${mrFirstName(openLog.mrName)} — Route Log` : "Route Log"}
        description={openLog ? `${openLog.doctorName} • ${formatVisitDate(openLog.date)} • internal field record` : undefined}
        className="max-w-lg"
      >
        {openLog && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <LogRow icon={Clock} label="Time in / out" value={`${openLog.log.checkIn} – ${openLog.log.checkOut}`} />
            <LogRow icon={MapPin} label="Location" value={openLog.log.location} />
            <LogRow
              icon={ClipboardList}
              label="Doctor available"
              value={openLog.log.doctorAvailable ? "Yes — consulted" : "No — left literature"}
            />
            <LogRow icon={Package} label="Samples" value={openLog.log.samples} />
            <LogRow icon={FileText} label="POB" value={openLog.log.pob} />
            <LogRow icon={CalendarDays} label="Next follow-up" value={formatVisitDate(openLog.log.nextFollowUp)} />
            <div className="sm:col-span-2 flex items-start gap-2 text-xs text-slate-600">
              <MessageSquare className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Discussion</p>
                <p className="mt-0.5 font-medium">{openLog.log.discussion}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function LogRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Clock;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2 text-xs text-slate-600">
      <Icon className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{label}</p>
        <p className="mt-0.5 font-medium text-slate-800">{value}</p>
      </div>
    </div>
  );
}

export default function RBMReportsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 flex items-center justify-center text-sm text-slate-400 font-medium">
          Loading reports…
        </div>
      }
    >
      <ReportsHub />
    </Suspense>
  );
}
