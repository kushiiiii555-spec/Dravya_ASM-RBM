"use client";

import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, MapPin, Phone, Search, Star, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CoverageSheet } from "@/components/rbm/coverage-sheet";
import { MrDossierModal } from "@/components/rbm/mr-dossier-modal";
import { cn } from "@/lib/utils";
import {
  ASM_ROSTER_MONTH_LABEL,
  ROSTER_SALES_MONTHS_BACK,
  filterRosterCards,
  findAsmFromRosterQuery,
  getAsmProfile,
  getMrDetail,
  getMrMonthSales,
  getRosterMonth,
  shiftRosterMonth,
  type AsmRosterCard,
} from "@/lib/rbm/asm-roster-data";
import { formatRupees } from "@/lib/rbm/sales-data";

function coverageBar(pct: number) {
  if (pct >= 85) return "bg-emerald-500";
  if (pct >= 70) return "bg-amber-400";
  return "bg-rose-400";
}

function InitialsAvatar({ initials, size = "md" }: { initials: string; size?: "md" | "lg" }) {
  return (
    <div
      className={cn(
        "rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold shrink-0",
        size === "lg" ? "w-14 h-14 text-base" : "w-11 h-11 text-sm"
      )}
    >
      {initials}
    </div>
  );
}

function RosterCard({ card, onOpen }: { card: AsmRosterCard; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="text-left bg-white rounded-2xl border border-slate-100 shadow-sm p-4 transition-all hover:shadow-md hover:-translate-y-0.5 hover:ring-1 hover:ring-amber-200"
    >
      <div className="flex items-start gap-3">
        <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center text-sm font-bold shrink-0">
          {card.initials}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-slate-900 truncate">{card.name}</p>
          <p className="text-[11px] text-slate-500 truncate mt-0.5">
            {card.code} · {card.territory}
          </p>
        </div>
      </div>
      <p className="mt-3 text-[11px] font-semibold text-slate-500">
        {`${card.activeMrCount}/${card.teamSize} MRs active`}
      </p>
      <div className="mt-2 h-1.5 rounded-full bg-amber-100 overflow-hidden">
        <div
          className="h-full rounded-full bg-amber-400"
          style={{ width: `${Math.min(100, card.mtdPct)}%` }}
        />
      </div>
      <p className="mt-1.5 text-[11px] font-bold text-slate-700">{card.mtdPct}%</p>
    </button>
  );
}

function AsmProfile({
  asmId,
  onBack,
}: {
  asmId: string;
  onBack: () => void;
}) {
  const profile = getAsmProfile(asmId);
  const [openMrId, setOpenMrId] = useState<string | null>(null);
  const [coverageOpen, setCoverageOpen] = useState(false);
  const [openCodeId, setOpenCodeId] = useState<string | null>(null);
  const [monthsAgo, setMonthsAgo] = useState(0);
  const month = getRosterMonth(monthsAgo);
  const monthSales = useMemo(() => getMrMonthSales(asmId, monthsAgo), [asmId, monthsAgo]);
  const mrDetail = openMrId ? getMrDetail(openMrId) : null;

  if (!profile) return null;

  return (
    <div className="flex-1 overflow-y-auto bg-amber-50/50">
      <header className="py-4 bg-white border-b border-slate-200 px-6 shrink-0 sticky top-0 z-10">
        <div className="flex items-center gap-3 min-w-0">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="text-slate-600 hover:text-slate-900 -ml-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to ASM Roster
          </Button>
        </div>
        <div className="flex items-start gap-3 mt-2">
          <InitialsAvatar initials={profile.initials} size="lg" />
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-slate-900 leading-tight">{profile.name}</h1>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {profile.code} · {profile.territory} · {profile.teamSize} MRs · {ASM_ROSTER_MONTH_LABEL}
            </p>
          </div>
        </div>
      </header>

      <div className="p-6 space-y-5 max-w-6xl">
        <section className="bg-white rounded-2xl border border-amber-100 shadow-sm overflow-hidden">
          <div className="px-5 py-3 bg-amber-50 border-b border-amber-100 flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-slate-900">Territory &amp; operations</h2>
            <span
              className={cn(
                "text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full border",
                profile.employment.status === "Active"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-slate-100 text-slate-600 border-slate-200"
              )}
            >
              {profile.employment.status}
            </span>
          </div>

          <div className="p-5 grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-6">
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Employee ID</dt>
                <dd className="text-sm font-semibold text-slate-900 mt-0.5">{profile.employment.employeeId}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Joined</dt>
                <dd className="text-sm font-semibold text-slate-900 mt-0.5">{profile.employment.joiningDate}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Phone</dt>
                <dd className="text-sm font-semibold text-slate-900 mt-0.5 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  {profile.employment.phone}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Email</dt>
                <dd className="text-sm font-semibold text-slate-900 mt-0.5 truncate">{profile.employment.email}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Territory &amp; micro-areas
                </dt>
                <dd className="mt-1.5">
                  <p className="text-sm font-bold text-slate-900 mb-2">{profile.territory}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.microAreaCodes.map((code) => (
                      <span
                        key={code}
                        className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-full px-2.5 py-1"
                      >
                        <MapPin className="w-3 h-3 text-amber-600" />
                        {code}
                      </span>
                    ))}
                  </div>
                </dd>
              </div>
            </dl>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setCoverageOpen(true)}
                className="w-full text-left rounded-2xl border border-amber-200 bg-amber-50 p-4 hover:ring-1 hover:ring-amber-300 transition"
              >
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">Monthly doctor coverage</p>
                <p className="text-2xl font-black text-slate-900 mt-2">
                  {profile.doctorsVisited}
                  <span className="text-base font-bold text-slate-500"> / {profile.doctorsTotal}</span>
                </p>
                <div className="mt-3 h-2 rounded-full bg-white overflow-hidden border border-amber-100">
                  <div
                    className={cn("h-full rounded-full", coverageBar(profile.coveragePct))}
                    style={{ width: `${Math.min(100, profile.coveragePct)}%` }}
                  />
                </div>
                <p className="mt-2 text-xs font-bold text-slate-700">{profile.coveragePct}% visited this month</p>
                <p className="text-[11px] text-amber-800 mt-2 font-semibold">View unvisited doctors →</p>
              </button>

              <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">Joint field days</p>
                <p className="text-2xl font-black text-slate-900 mt-1">{profile.jointFieldDays}</p>
                <p className="text-[11px] text-slate-600 mt-1">
                  unique days in the field with any MR · {ASM_ROSTER_MONTH_LABEL}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-amber-100 shadow-sm overflow-hidden">
          <div className="px-5 py-3 bg-amber-50 border-b border-amber-100">
            <h2 className="text-sm font-bold text-slate-900">Team roster</h2>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">
              {`${profile.activeMrCount}/${profile.teamSize} active · stars from last month · click a name for the dossier`}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="bg-white border-b border-slate-100 text-[10px] text-slate-500 uppercase tracking-wider">
                  <th className="px-5 py-3 font-bold">MR name</th>
                  <th className="px-5 py-3 font-bold">Territory code</th>
                  <th className="px-5 py-3 font-bold text-right">Total doctors</th>
                  <th className="px-5 py-3 font-bold">
                    <div className="flex items-center justify-end gap-2 normal-case tracking-normal">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Target &amp; achieved
                      </span>
                      <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 rounded-lg px-1 py-0.5">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-slate-500"
                          disabled={monthsAgo >= ROSTER_SALES_MONTHS_BACK}
                          onClick={() => setMonthsAgo((prev) => shiftRosterMonth(prev, 1))}
                          title="Older month"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </Button>
                        <span className="text-[11px] font-bold text-slate-800 min-w-[72px] text-center">
                          {month.shortLabel}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-slate-500"
                          disabled={monthsAgo <= 0}
                          onClick={() => setMonthsAgo((prev) => shiftRosterMonth(prev, -1))}
                          title="Newer month"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {profile.mrRows.map((row) => {
                  const sales = monthSales[row.id];
                  return (
                    <tr key={row.id} className="hover:bg-amber-50/40">
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => setOpenMrId(row.id)}
                          className="text-sm font-bold text-sky-700 hover:text-sky-900 hover:underline decoration-sky-300 underline-offset-2 inline-flex items-center gap-1.5"
                        >
                          {row.name}
                          {row.isTopPerformer && (
                            <span className="inline-flex items-center gap-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-full">
                              <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                              Top
                            </span>
                          )}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 relative">
                        <button
                          type="button"
                          onClick={() => setOpenCodeId((prev) => (prev === row.id ? null : row.id))}
                          className="text-xs font-mono font-semibold text-amber-800 hover:text-amber-950"
                        >
                          {row.territoryCode}
                        </button>
                        {openCodeId === row.id && (
                          <div className="absolute z-20 left-5 top-10 w-56 rounded-xl border border-amber-200 bg-white p-3 shadow-lg">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                              Walking sub-localities
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {row.subLocalities.map((area) => (
                                <span
                                  key={area}
                                  className="text-[11px] font-semibold text-slate-700 bg-amber-50 border border-amber-100 rounded-full px-2 py-0.5"
                                >
                                  {area}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-sm font-semibold text-slate-700 text-right">
                        {row.doctorCount} doctors
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <p className="text-sm font-semibold text-slate-600">
                          {sales?.target != null ? formatRupees(sales.target) : "—"}
                          <span className="text-slate-300 font-medium"> → </span>
                          <span className="font-black text-slate-900">
                            {sales?.achieved != null ? formatRupees(sales.achieved) : "—"}
                          </span>
                        </p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <CoverageSheet
        open={coverageOpen}
        onOpenChange={setCoverageOpen}
        initialExpandedAsmId={asmId}
      />
      <MrDossierModal detail={mrDetail} onClose={() => setOpenMrId(null)} />
    </div>
  );
}

function ASMRosterHub() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const asmParam = searchParams.get("asm");
  const selected = findAsmFromRosterQuery(asmParam);
  const [searchQuery, setSearchQuery] = useState("");
  const cards = useMemo(() => filterRosterCards(searchQuery), [searchQuery]);
  const totalCards = useMemo(() => filterRosterCards("").length, []);

  function openAsm(name: string) {
    router.replace(`/rbm/asm-roster?asm=${encodeURIComponent(name)}`, { scroll: false });
  }

  function backToGrid() {
    router.replace("/rbm/asm-roster", { scroll: false });
  }

  if (asmParam && !selected) {
    return (
      <div className="absolute inset-0 flex flex-col bg-[#FDFBF7]">
        <header className="py-4 bg-white border-b border-slate-200 px-6">
          <Button type="button" variant="ghost" size="sm" onClick={backToGrid} className="text-slate-600 -ml-2">
            <ChevronLeft className="w-4 h-4" />
            Back to ASM Roster
          </Button>
        </header>
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm px-8 py-10 text-center max-w-sm">
            <p className="text-sm font-bold text-slate-900">ASM not found</p>
            <p className="text-xs text-slate-500 mt-2">That roster link does not match anyone in this region.</p>
          </div>
        </div>
      </div>
    );
  }

  if (selected) {
    return (
      <div className="absolute inset-0 flex flex-col bg-[#FDFBF7]">
        <AsmProfile asmId={selected.id} onBack={backToGrid} />
      </div>
    );
  }

  return (
    <div className="absolute inset-0 flex flex-col bg-[#FDFBF7]">
      <header className="py-4 bg-white border-b border-slate-200 px-6 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2 bg-amber-50 rounded-xl shrink-0">
            <Users className="w-5 h-5 text-amber-600" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-bold text-slate-900">ASM Roster</h1>
            <p className="text-xs text-slate-500 truncate">
              {searchQuery.trim()
                ? `${cards.length} of ${totalCards} area managers`
                : `${totalCards} area managers`}
              {` · ${ASM_ROSTER_MONTH_LABEL}`}
            </p>
          </div>
        </div>
      </header>
      <div className="flex-1 overflow-y-auto p-6 bg-amber-50/50">
        <div className="max-w-6xl">
          <div className="relative max-w-2xl mb-5">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <Input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by ASM, MR Name, or Doctor Code (e.g., DHC/HCP/001)..."
              className="pl-9 bg-white border-slate-200 h-11 text-sm focus-visible:ring-amber-500 focus:ring-amber-500 rounded-xl shadow-sm"
            />
          </div>

          {cards.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm px-8 py-12 text-center max-w-md">
              <p className="text-sm font-bold text-slate-900">No ASM matches</p>
              <p className="text-xs text-slate-500 mt-2">
                Nothing in this region matches that ASM, MR, or doctor code.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {cards.map((card) => (
                <RosterCard key={card.id} card={card} onOpen={() => openAsm(card.name)} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function RosterFallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-[#FDFBF7]">
      <p className="text-sm font-medium text-slate-400">Loading roster…</p>
    </div>
  );
}

export default function ASMRosterPage() {
  return (
    <Suspense fallback={<RosterFallback />}>
      <ASMRosterHub />
    </Suspense>
  );
}
