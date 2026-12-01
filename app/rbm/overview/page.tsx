"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Globe2,
  TrendingUp,
  TrendingDown,
  ClipboardList,
  BellRing,
  Shield,
  ShieldAlert,
  PackageX,
  Trophy,
  Medal,
  Maximize2,
  Calendar as CalendarIcon,
  ChevronRight,
  Clock,
  ShieldCheck,
  X,
  MapPin,
  ArrowUpRight,
  ArrowDownRight,
  Star,
  Repeat,
  Lock,
  Hourglass,
  type LucideIcon,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";
import { ASMPerformanceQuadrant, weightedScore } from "@/components/rbm/asm-performance-quadrant";
import { CoverageSheet } from "@/components/rbm/coverage-sheet";
import { SalesComparisonDialog } from "@/components/rbm/sales-comparison-dialog";
import { EowReportsDialog } from "@/components/rbm/eow-reports-dialog";
import { VerificationQueueDialog } from "@/components/rbm/verification-queue-dialog";
import { ProductSparkline } from "@/components/rbm/product-sparkline";
import { ProductCatalogModal } from "@/components/rbm/product-catalog-modal";
import { asmDirectory, rankedASMs, regionalCoveragePct } from "@/lib/rbm/asm-data";
import { pendingEowCount } from "@/lib/rbm/eow-reports";
import {
  initialThisMonthTotal,
  initialSubmittedCount,
  formatRupees,
  getDeadlineViolationAlerts,
  ordinal,
} from "@/lib/rbm/sales-data";
import {
  getKOLNudgeAlerts,
  getChronicFailureAlerts,
  cloneDoctorsByAsm,
  getPendingVerificationDoctors,
  markDoctorRbmVerified,
} from "@/lib/rbm/doctor-data";
import { productMoversWithGrowth, productMoversTop, productMoversBottom } from "@/lib/rbm/product-data";
import {
  initialScheduleEvents,
  getTodayEvents,
  getRestOfWeekEvents,
  getComingUpEvents,
  eventDate,
  getMockToday,
} from "@/lib/rbm/schedule-data";

// ---------------------------------------------------------------------------
// MOCK DATA
// ---------------------------------------------------------------------------
// asmDirectory / rankedASMs come from lib/rbm/asm-data.ts — the single source
// of truth every widget on this page (leaderboard, coverage sheet, sales
// dialog, MR roster) cross-references, so every number lines up everywhere.

// 8 ASMs on purpose — proves the leaderboard holds up whether a region has
// 5 ASMs or 10; the compact card shows the top 5, "View Full Comparison"
// opens every ASM in the region.
const COMPACT_ASM_LIMIT = 5;

const quickStats = [
  {
    key: "coverage",
    label: "Regional Coverage",
    value: `${regionalCoveragePct}%`,
    sub: "Click to see per-ASM breakdown",
    icon: Globe2,
    color: "text-blue-600",
    bg: "bg-blue-50",
    action: "coverage" as const,
  },
  {
    key: "sales",
    label: "Regional Sales (MTD)",
    value: formatRupees(initialThisMonthTotal),
    sub: `${initialSubmittedCount}/${asmDirectory.length} ASMs submitted so far`,
    icon: TrendingUp,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    action: "sales" as const,
  },
  {
    key: "reports",
    label: "Pending EOW Reports",
    value: String(pendingEowCount),
    sub: "Joint-visit reports awaiting review",
    icon: ClipboardList,
    color: "text-indigo-600",
    bg: "bg-indigo-50",
    action: "reports" as const,
  },
];

type Severity = "critical" | "warning" | "action";

const severityStyles: Record<
  Severity,
  { border: string; iconBg: string; iconColor: string; badgeBg: string; badgeText: string; label: string }
> = {
  critical: {
    border: "border-l-rose-600",
    iconBg: "bg-rose-50",
    iconColor: "text-rose-600",
    badgeBg: "bg-rose-50 border-rose-100",
    badgeText: "text-rose-700",
    label: "Critical",
  },
  warning: {
    border: "border-l-amber-500",
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
    badgeBg: "bg-amber-50 border-amber-100",
    badgeText: "text-amber-700",
    label: "Warning",
  },
  action: {
    border: "border-l-blue-500",
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
    badgeBg: "bg-blue-50 border-blue-100",
    badgeText: "text-blue-700",
    label: "Action Needed",
  },
};

// "Escalated to You" is strictly an emergency feed, not an inbox — routine
// items (standard pending approvals, new-doctor notifications, joint-visit
// requests) never belong here. Those live exclusively in the top KPI cards
// or the /approvals tab. Only 4 categories are allowed on this widget:
type AlertCategory = "chronic" | "deadline" | "kol_nudge" | "systemic";

const CATEGORY_META: Record<AlertCategory, { label: string; icon: LucideIcon; dot: string }> = {
  chronic: { label: "Chronic Failures", icon: Repeat, dot: "bg-slate-900" },
  deadline: { label: "Deadline Violations", icon: Hourglass, dot: "bg-orange-500" },
  kol_nudge: { label: "KOL Nudges", icon: Star, dot: "bg-amber-500" },
  systemic: { label: "Systemic Alerts", icon: ShieldAlert, dot: "bg-rose-600" },
};
// Priority order the widget renders sections in — most severe first.
const CATEGORY_ORDER: AlertCategory[] = ["chronic", "deadline", "kol_nudge", "systemic"];

/** Per-card visual treatment. Chronic/deadline/KOL-nudge each get one consistent look; "systemic" alerts keep their individual severity styling. */
function getAlertStyle(alt: EscalatedAlert) {
  if (alt.category === "chronic") {
    return {
      border: "border-l-slate-900",
      iconBg: "bg-slate-900/5",
      iconColor: "text-slate-900",
      badgeBg: "bg-slate-900 border-slate-900",
      badgeText: "text-white",
      badgeLabel: "Chronic Failure",
    };
  }
  if (alt.category === "kol_nudge") {
    return {
      border: "border-l-amber-500",
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      badgeBg: "bg-amber-50 border-amber-200",
      badgeText: "text-amber-700",
      badgeLabel: "KOL Nudge",
    };
  }
  if (alt.category === "deadline") {
    const isLocked = alt.severity === "critical";
    return {
      border: isLocked ? "border-l-orange-600" : "border-l-orange-400",
      iconBg: "bg-orange-50",
      iconColor: "text-orange-600",
      badgeBg: isLocked ? "bg-orange-100 border-orange-200" : "bg-orange-50 border-orange-100",
      badgeText: "text-orange-700",
      badgeLabel: isLocked ? "Deadline Missed" : "Deadline Risk",
    };
  }
  const s = severityStyles[alt.severity];
  return { border: s.border, iconBg: s.iconBg, iconColor: s.iconColor, badgeBg: s.badgeBg, badgeText: s.badgeText, badgeLabel: s.label };
}

interface EscalatedAlert {
  id: string;
  category: AlertCategory;
  severity: Severity;
  icon: LucideIcon;
  title: string;
  desc: string;
  source: string;
  time: string;
  /** Jump target: which ASM to auto-expand in Regional Coverage. Not set on "deadline" alerts (those open the Sales dialog instead). */
  asmId?: string;
  /** Shows a small ⭐ KOL chip inline — used on Chronic Failure alerts when that specific doctor happens to be a KOL. */
  isKOL?: boolean;
}

// Only genuinely systemic/critical issues an ASM couldn't resolve themselves
// — GPS-integrity flags, territory-wide coverage drops, product-movement
// crashes. Explicitly NOT: routine pending-approval or new-doctor items —
// those were removed from this list on purpose (they belong in /approvals
// or the KPI cards instead).
const staticEscalatedAlerts: EscalatedAlert[] = [
  {
    id: "ESC-1",
    category: "systemic",
    severity: "critical",
    icon: ShieldAlert,
    title: "Suspicious visit pattern flagged",
    desc: "An MR logged 6 doctor visits in 18 minutes across Whitefield micro-area — GPS pattern flagged for review.",
    source: "Whitefield · Kavita Iyer's team",
    time: "18m ago",
  },
  {
    id: "ESC-2",
    category: "systemic",
    severity: "warning",
    icon: TrendingDown,
    title: "Route compliance dropped below 70%",
    desc: "ASM Rajeev Menon's territory (BLR-East) route compliance has fallen to 66% this week.",
    source: "Bengaluru East · Rajeev Menon",
    time: "1h ago",
  },
  {
    id: "ESC-4",
    category: "systemic",
    severity: "warning",
    icon: PackageX,
    title: "Product volume dropped 42% in Jayanagar",
    desc: "CardioFlex 10mg unit movement fell sharply in BLR-05 (Jayanagar) this week.",
    source: "BLR-05 · Priya Nair's team",
    time: "3h ago",
  },
];

// Doctor-lifecycle escalation pipeline (see lib/rbm/doctor-data.ts for the
// full rules):
//
//  1. Chronic Failure — ANY doctor (KOL or not) missed 2 months running.
//     Highest severity, always active from day 15 of the month onward.
//  2. 72-Hour KOL Nudge — a (non-chronic) KOL still unvisited with <=3 days
//     left before month-end. Everything else (regular doctors, KOLs with
//     plenty of time left) stays silent on the live dashboard by design.
const chronicFailureAlerts: EscalatedAlert[] = getChronicFailureAlerts().map((a) => {
  const firstName = a.asmName.split(" ")[0];
  return {
    id: `CHRONIC-${a.doctor.id}`,
    category: "chronic",
    severity: "critical",
    icon: Repeat,
    isKOL: a.doctor.isKOL,
    title: `${a.doctor.name} unvisited 2 months running`,
    desc: `${a.doctor.specialty}${a.doctor.isKOL ? " · flagged Key Opinion Leader" : ""} — also missed when last month closed, and still unvisited now. A systemic gap, not a scheduling delay. MR: ${a.doctor.mrName}.`,
    source: `${a.territory} · ASM: ${firstName}`,
    time: "2 months running",
    asmId: a.asmId,
  };
});

const kolNudgeAlerts: EscalatedAlert[] = getKOLNudgeAlerts().map((a) => {
  const firstName = a.asmName.split(" ")[0];
  const dayWord = a.daysLeft === 1 ? "day" : "days";
  return {
    id: `NUDGE-${a.doctor.id}`,
    category: "kol_nudge",
    severity: "critical",
    icon: Star,
    isKOL: true,
    title: `KOL ${a.doctor.name} unvisited — ${a.daysLeft} ${dayWord} to Month-End`,
    desc: `${a.doctor.specialty} · flagged Key Opinion Leader in ${a.territory}, still unvisited with the month closing soon. MR: ${a.doctor.mrName}.`,
    source: `${a.territory} · ASM: ${firstName}`,
    time: `${a.daysLeft} ${dayWord} left`,
    asmId: a.asmId,
  };
});

// Deadline Violation — the 48-hour month-end sales entry window is a hard,
// time-boxed deadline. "Pending" = still time, proactive warning. "Locked"
// = window already expired, unresolved — a harder failure, especially once
// it's repeated (missedStreak). Extended ASMs are excluded — the RBM
// already knows about and acted on those.
const deadlineViolationAlerts: EscalatedAlert[] = getDeadlineViolationAlerts().map((a) => {
  const firstName = a.asmName.split(" ")[0];
  if (a.kind === "locked") {
    return {
      id: `DEADLINE-${a.asmId}`,
      category: "deadline",
      severity: "critical",
      icon: Lock,
      title: `ASM ${firstName} missed the month-end sales deadline`,
      desc: `The 48-hour sales entry window expired with no submission${
        a.missedStreak && a.missedStreak >= 2 ? ` — ${ordinal(a.missedStreak)} consecutive miss, already flagged for Senior Manager review` : ""
      }.`,
      source: `${a.territory} · ASM: ${firstName}`,
      time: "Window expired",
    };
  }
  return {
    id: `DEADLINE-${a.asmId}`,
    category: "deadline",
    severity: "warning",
    icon: Hourglass,
    title: `ASM ${firstName} has not submitted month-end sales`,
    desc: `${a.hoursRemaining} hours remaining in the 48-hour entry window before this locks and escalates.`,
    source: `${a.territory} · ASM: ${firstName}`,
    time: `${a.hoursRemaining}h remaining`,
  };
});

const escalatedAlerts: EscalatedAlert[] = [
  ...chronicFailureAlerts,
  ...deadlineViolationAlerts,
  ...kolNudgeAlerts,
  ...staticEscalatedAlerts,
];

/** Groups a flat alert list into ordered, non-empty category sections for the widget. */
function groupAlertsByCategory(alerts: EscalatedAlert[]) {
  return CATEGORY_ORDER.map((category) => ({
    category,
    meta: CATEGORY_META[category],
    items: alerts.filter((a) => a.category === category),
  })).filter((group) => group.items.length > 0);
}

// Product Movers data model (catalog, 6-month history, MoM math, top/bottom
// slices) now lives in lib/rbm/product-data.ts — imported above. The
// Upcoming Regional Schedule preview below now reads from the shared
// lib/rbm/schedule-data.ts too, instead of a separate local mock object —
// that same file also backs the full /rbm/planner page, so both always
// agree on the exact same events.

// ---------------------------------------------------------------------------
// PAGE
// ---------------------------------------------------------------------------

export default function RBMOverviewPage() {
  const [isASMModalOpen, setIsASMModalOpen] = useState(false);
  const [isCoverageSheetOpen, setIsCoverageSheetOpen] = useState(false);
  const [isSalesDialogOpen, setIsSalesDialogOpen] = useState(false);
  const [isEowReportsOpen, setIsEowReportsOpen] = useState(false);
  const [isVerificationQueueOpen, setIsVerificationQueueOpen] = useState(false);
  const [isProductCatalogModalOpen, setIsProductCatalogModalOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [coverageFocusAsmId, setCoverageFocusAsmId] = useState<string | undefined>(undefined);
  const [doctorsByAsm, setDoctorsByAsm] = useState(() => cloneDoctorsByAsm());
  const pendingVerificationCount = getPendingVerificationDoctors(doctorsByAsm).length;

  const kpiCards = [
    ...quickStats,
    {
      key: "verifications",
      label: "Pending Verifications",
      value: String(pendingVerificationCount),
      sub: "New clinics awaiting RBM audit.",
      icon: Shield,
      color: "text-teal-600",
      bg: "bg-teal-50",
      action: "verifications" as const,
    },
  ];

  // Unified click target for any escalated alert: "deadline" alerts jump to
  // the Sales dialog (that's where the ASM's submission status lives);
  // everything else with an asmId jumps to that ASM's expanded doctor list
  // in Regional Coverage.
  function handleAlertClick(alert: EscalatedAlert) {
    setShowNotifications(false);
    if (alert.category === "deadline") {
      setIsSalesDialogOpen(true);
      return;
    }
    if (alert.asmId) {
      setCoverageFocusAsmId(alert.asmId);
      setIsCoverageSheetOpen(true);
    }
  }

  const todayEvents = getTodayEvents(initialScheduleEvents);
  const restOfWeekEvents = getRestOfWeekEvents(initialScheduleEvents);
  const laterEvents = getComingUpEvents(initialScheduleEvents, 6).filter(
    (event) => !restOfWeekEvents.some((weekEvent) => weekEvent.id === event.id)
  );
  const comingUpEvents = [...restOfWeekEvents, ...laterEvents].slice(0, todayEvents.length >= 2 ? 3 : 4);
  const comingUpLabel = restOfWeekEvents.length > 0 ? "This week" : "Coming up";
  const todayDateLabel = getMockToday().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#FDFBF7] relative">
      {/* App-Style Golden Header */}
      <header className="bg-amber-500 px-8 py-10 flex flex-col justify-end relative rounded-b-3xl shadow-sm z-30">
        {/* Notification Bell */}
        <div className="absolute top-6 right-8">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative bg-white/20 p-2.5 rounded-full cursor-pointer hover:bg-white/30 transition outline-none shadow-sm"
          >
            <BellRing className="w-5 h-5 text-slate-900" />
            {escalatedAlerts.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-amber-500 animate-pulse">
                {escalatedAlerts.length}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                  <BellRing className="w-3.5 h-3.5 text-amber-400" /> Escalated to You ({escalatedAlerts.length})
                </h3>
                <button onClick={() => setShowNotifications(false)} className="text-slate-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                {escalatedAlerts.map((alt) => {
                  const clickable = alt.category === "deadline" || Boolean(alt.asmId);
                  return (
                    <div
                      key={alt.id}
                      onClick={clickable ? () => handleAlertClick(alt) : undefined}
                      className={`p-3.5 hover:bg-slate-50 transition-colors flex items-start gap-3 text-left ${clickable ? "cursor-pointer" : ""}`}
                    >
                      <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${CATEGORY_META[alt.category].dot}`}></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-800 leading-tight">{alt.title}</p>
                        <span className="text-[10px] text-slate-400 mt-1 block">{alt.source} · {alt.time}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="p-2.5 bg-slate-50 border-t border-slate-100 text-center">
                <Link href="/rbm/approvals" onClick={() => setShowNotifications(false)} className="text-xs font-bold text-slate-700 hover:text-slate-900">
                  View All in Approvals & Alerts →
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-900/10 rounded-full text-xs font-bold text-slate-900 mb-4">
            <ShieldCheck className="w-3.5 h-3.5" /> Regional Business Manager
          </div>
          <h1 className="text-3xl font-bold text-slate-900">Good morning, Arjun</h1>
          <p className="text-sm font-medium text-slate-800 flex items-center gap-1.5 mt-2">
            <MapPin className="w-4 h-4" /> Bengaluru Region · {asmDirectory.length} ASM Teams
          </p>
        </div>
      </header>

      {/* Main Container */}
      <div className="p-8 space-y-6 max-w-7xl mx-auto w-full -mt-6 z-10">
        {/* Quick-Access Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {kpiCards.map((stat) => {
            const cardInner = (
              <Card className="bg-white border-none shadow-sm hover:shadow-md transition h-full rounded-2xl">
                <CardContent className="p-5 flex flex-col justify-between h-full gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.bg} ${stat.color}`}>
                    <stat.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 leading-none">{stat.value}</h3>
                    <p className="text-xs font-bold text-slate-700 mt-1.5">{stat.label}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{stat.sub}</p>
                  </div>
                </CardContent>
              </Card>
            );

            const handleClick = () => {
              if (stat.action === "coverage") setIsCoverageSheetOpen(true);
              if (stat.action === "sales") setIsSalesDialogOpen(true);
              if (stat.action === "reports") setIsEowReportsOpen(true);
              if (stat.action === "verifications") setIsVerificationQueueOpen(true);
            };

            return (
              <button key={stat.key} onClick={handleClick} className="block group text-left w-full">
                {cardInner}
              </button>
            );
          })}
        </div>

        {/* Middle Split: ASM Leaderboard + Escalated Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left: ASM Leaderboard */}
          <Card className="bg-white border-none shadow-sm rounded-2xl lg:col-span-3">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between flex-wrap gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 tracking-wider">ASM PERFORMANCE QUADRANT</h3>
                <p className="text-[11px] text-slate-400 font-medium mt-0.5">Sales Achievement vs. Visit Compliance</p>
              </div>
              <button
                onClick={() => setIsASMModalOpen(true)}
                title="View full comparison of all ASMs"
                className="p-2 rounded-lg bg-slate-50 text-slate-500 hover:bg-amber-50 hover:text-amber-600 transition shrink-0"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 pb-5">
              <ASMPerformanceQuadrant data={rankedASMs} limit={COMPACT_ASM_LIMIT} height={260} />
            </div>

            {rankedASMs.length > COMPACT_ASM_LIMIT && (
              <button
                onClick={() => setIsASMModalOpen(true)}
                className="w-full px-6 py-3 border-t border-slate-100 text-xs font-bold text-amber-700 bg-amber-50/50 hover:bg-amber-50 transition flex items-center justify-center gap-1.5"
              >
                <Maximize2 className="w-3.5 h-3.5" /> +{rankedASMs.length - COMPACT_ASM_LIMIT} more ASMs — View Full Comparison
              </button>
            )}
          </Card>

          {/* Right: Escalated Alerts */}
          <Card className="bg-white border-none shadow-sm rounded-2xl lg:col-span-2 flex flex-col">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 tracking-wider">ESCALATED TO YOU</h3>
              <span className="w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                {escalatedAlerts.length}
              </span>
            </div>
            <div className="p-4 space-y-5 overflow-y-auto max-h-[420px]">
              {escalatedAlerts.length === 0 && (
                <div className="py-10 text-center">
                  <ShieldCheck className="w-8 h-8 text-emerald-300 mx-auto mb-2" />
                  <p className="text-xs font-bold text-slate-500">All clear — nothing escalated right now.</p>
                </div>
              )}
              {groupAlertsByCategory(escalatedAlerts).map(({ category, meta, items }) => (
                <div key={category} className="space-y-2.5">
                  <div className="flex items-center gap-1.5 px-0.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{meta.label}</p>
                    <span className="text-[10px] font-bold text-slate-300">({items.length})</span>
                  </div>

                  {items.map((alt) => {
                    const s = getAlertStyle(alt);
                    const isClickable = alt.category === "deadline" || Boolean(alt.asmId);
                    return (
                      <div
                        key={alt.id}
                        onClick={isClickable ? () => handleAlertClick(alt) : undefined}
                        className={`bg-white border border-slate-100 ${s.border} border-l-4 rounded-xl p-3.5 shadow-sm hover:shadow-md transition-shadow ${
                          isClickable ? "cursor-pointer hover:border-amber-200" : ""
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${s.iconBg} ${s.iconColor}`}>
                            <alt.icon className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <span className={`text-[9px] font-bold uppercase tracking-wider border px-1.5 py-0.5 rounded ${s.badgeBg} ${s.badgeText}`}>
                                {s.badgeLabel}
                              </span>
                              {alt.isKOL && (
                                <span className="flex items-center gap-0.5 text-[9px] font-bold text-amber-600 bg-amber-50 border border-amber-100 px-1.5 py-0.5 rounded-full">
                                  <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" /> KOL
                                </span>
                              )}
                              {isClickable && (
                                <span className="text-[9px] font-bold text-amber-600 flex items-center gap-0.5 ml-auto">
                                  {alt.category === "deadline" ? "View sales entry" : "View doctor list"} <ChevronRight className="w-2.5 h-2.5" />
                                </span>
                              )}
                            </div>
                            <p className="text-xs font-bold text-slate-900 leading-snug">{alt.title}</p>
                            <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{alt.desc}</p>
                            <p className="text-[10px] text-slate-400 font-semibold mt-1.5">{alt.source} · {alt.time}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Schedule (left) / Product Movers (right) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Calendar / Schedule Widget — links out to the full /rbm/planner page */}
          <Link href="/rbm/planner" className="lg:col-span-1 block h-full group">
            <Card className="bg-white border-none shadow-sm rounded-2xl hover:shadow-md hover:ring-2 hover:ring-amber-400/50 transition flex flex-col h-full">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 min-w-0">
                  <CalendarIcon className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>Regional Schedule</span>
                </h3>
                <span className="text-xs text-amber-600 font-bold flex items-center gap-1 group-hover:text-amber-700 shrink-0 whitespace-nowrap">
                  Open Planner <ChevronRight className="w-3 h-3" />
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col min-h-0">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">Today</p>
                  <p className="text-[11px] font-medium text-slate-400">{todayDateLabel}</p>
                </div>

                {todayEvents.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-5 text-center">
                    <p className="text-xs font-bold text-slate-700">Nothing scheduled for today</p>
                    <p className="text-[11px] text-slate-400 mt-1">Your calendar is clear. Open the planner to add a meeting.</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {todayEvents.map((event) => (
                      <div
                        key={event.id}
                        className="rounded-xl bg-amber-50/70 border border-amber-200 px-3 py-2.5"
                      >
                        <p className="text-xs font-bold text-slate-900 truncate">{event.title}</p>
                        <p className="text-[11px] font-medium text-amber-700 mt-0.5 flex items-center gap-1">
                          <Clock className="w-3 h-3 shrink-0" /> {event.time}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-4 pt-3 border-t border-slate-100 flex-1 flex flex-col">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">{comingUpLabel}</p>
                  {comingUpEvents.length === 0 ? (
                    <p className="text-[11px] text-slate-400">No further meetings lined up this week.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {comingUpEvents.map((event) => {
                        const date = eventDate(event);
                        return (
                          <div key={event.id} className="flex items-center gap-2.5 rounded-lg px-1.5 py-1 hover:bg-slate-50 transition">
                            <div className="w-9 shrink-0 text-center">
                              <p className="text-[9px] font-bold uppercase text-slate-400 leading-none">
                                {date.toLocaleDateString("en-US", { weekday: "short" })}
                              </p>
                              <p className="text-xs font-black text-slate-700 leading-tight mt-0.5">
                                {String(date.getDate()).padStart(2, "0")}
                              </p>
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-[11px] font-bold text-slate-800 truncate">{event.title}</p>
                              <p className="text-[10px] text-slate-400 truncate">{event.time}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          </Link>

          {/* Right Column: Product Movers */}
          <div className="lg:col-span-2">
            <Card className="bg-white border-none shadow-sm rounded-2xl h-full">
              <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between gap-3">
                <h3 className="text-sm font-bold text-slate-900 tracking-wider">PRODUCT MOVERS</h3>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-[11px] text-slate-400 font-semibold hidden sm:inline">MoM growth · raw units sold</span>
                  <button
                    type="button"
                    onClick={() => setIsProductCatalogModalOpen(true)}
                    className="text-xs font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1 shrink-0"
                  >
                    View Full Catalog <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-100">
                {/* Top Performers */}
                <div className="p-6 space-y-4">
                  <p className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider flex items-center gap-1.5">
                    <ArrowUpRight className="w-3.5 h-3.5" /> Top Performers
                  </p>
                  {productMoversTop.map((p) => (
                    <div key={p.name} className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate">{p.name}</p>
                          <p className="text-[11px] text-slate-400">{p.pack}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-black text-slate-900">
                            {p.unitsThisMonth} <span className="text-[11px] font-medium text-slate-400">units</span>
                          </p>
                          <p className="text-[11px] font-bold text-emerald-600 flex items-center justify-end gap-0.5">
                            <ArrowUpRight className="w-3 h-3" /> {p.momGrowth}%
                          </p>
                        </div>
                      </div>
                      <ProductSparkline data={p.history} color="#10b981" />
                    </div>
                  ))}
                </div>

                {/* Bottom / Stalling SKUs */}
                <div className="p-6 space-y-4">
                  <p className="text-[11px] font-bold text-rose-600 uppercase tracking-wider flex items-center gap-1.5">
                    <ArrowDownRight className="w-3.5 h-3.5" /> Stalling SKUs
                  </p>
                  {productMoversBottom.map((p) => (
                    <div key={p.name} className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate">{p.name}</p>
                          <p className="text-[11px] text-slate-400">{p.pack}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-black text-slate-900">
                            {p.unitsThisMonth} <span className="text-[11px] font-medium text-slate-400">units</span>
                          </p>
                          <p className="text-[11px] font-bold text-rose-600 flex items-center justify-end gap-0.5">
                            <ArrowDownRight className="w-3 h-3" /> {p.momGrowth}%
                          </p>
                        </div>
                      </div>
                      <ProductSparkline data={p.history} color="#f43f5e" />
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      <ProductCatalogModal
        open={isProductCatalogModalOpen}
        onOpenChange={setIsProductCatalogModalOpen}
        products={productMoversWithGrowth}
      />

      {/* Card #1 — Regional Coverage */}
      <CoverageSheet
        open={isCoverageSheetOpen}
        onOpenChange={(next) => {
          setIsCoverageSheetOpen(next);
          if (!next) setCoverageFocusAsmId(undefined);
        }}
        initialExpandedAsmId={coverageFocusAsmId}
        doctorsByAsm={doctorsByAsm}
      />

      {/* Card #2 — Regional Sales split-view comparison dialog */}
      <SalesComparisonDialog isOpen={isSalesDialogOpen} onClose={() => setIsSalesDialogOpen(false)} />

      {/* Card #3 — Pending EOW Reports */}
      <EowReportsDialog isOpen={isEowReportsOpen} onClose={() => setIsEowReportsOpen(false)} />

      {/* Card #4 — Pending Verifications */}
      <VerificationQueueDialog
        isOpen={isVerificationQueueOpen}
        onClose={() => setIsVerificationQueueOpen(false)}
        doctorsByAsm={doctorsByAsm}
        onVerify={(doctorId) => setDoctorsByAsm((prev) => markDoctorRbmVerified(prev, doctorId))}
      />

      {/* Full ASM Comparison Modal */}
      <Modal
        isOpen={isASMModalOpen}
        onClose={() => setIsASMModalOpen(false)}
        title="ASM Performance — Full Regional Comparison"
        description={`All ${rankedASMs.length} ASMs in Bengaluru Region, plotted by Sales Achievement vs. Visit Compliance.`}
        className="max-w-4xl"
      >
        <div className="space-y-6">
          <ASMPerformanceQuadrant data={rankedASMs} height={340} />

          {/* Detailed ranked table — ranked by weighted score: (Sales × 0.6) + (Compliance × 0.4) */}
          <div className="border border-slate-100 rounded-2xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-[10px] text-slate-500 uppercase tracking-wider">
                  <th className="px-4 py-3 font-bold">Rank</th>
                  <th className="px-4 py-3 font-bold">ASM</th>
                  <th className="px-4 py-3 font-bold">Territory</th>
                  <th className="px-4 py-3 font-bold text-right">Sales</th>
                  <th className="px-4 py-3 font-bold text-right">Compliance</th>
                  <th className="px-4 py-3 font-bold text-right">Weighted Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {rankedASMs.map((asm, index) => {
                  const composite = Math.round(weightedScore(asm));
                  return (
                    <tr key={asm.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3">
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center font-black text-[10px] ${
                            index === 0
                              ? "bg-amber-100 text-amber-700"
                              : index === 1
                              ? "bg-slate-100 text-slate-500"
                              : index === 2
                              ? "bg-orange-100 text-orange-600"
                              : "bg-white text-slate-400 border border-slate-100"
                          }`}
                        >
                          {index === 0 ? (
                            <Trophy className="w-3 h-3" />
                          ) : index === 1 || index === 2 ? (
                            <Medal className="w-3 h-3" />
                          ) : (
                            index + 1
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm font-bold text-slate-900">{asm.name}</td>
                      <td className="px-4 py-3 text-xs font-medium text-slate-500">{asm.territory}</td>
                      <td className="px-4 py-3 text-xs font-bold text-amber-600 text-right">{asm.sales}%</td>
                      <td className="px-4 py-3 text-xs font-bold text-indigo-600 text-right">{asm.compliance}%</td>
                      <td className="px-4 py-3 text-xs font-black text-slate-900 text-right">{composite}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-[10px] text-slate-400 font-medium text-center -mt-2">
            Weighted Score = (Sales Achievement × 0.6) + (Visit Compliance × 0.4)
          </p>
        </div>
      </Modal>

    </div>
  );
}
