import { CheckSquare, Star, ClipboardList, PartyPopper, Construction } from "lucide-react";
import { Card } from "@/components/ui/card";
import { CoachingDirectivesCard } from "@/components/rbm/coaching-directives-card";
import { getLastMonthArchive, lastMonthArchiveLabel, CURRENT_MONTH_LABEL } from "@/lib/rbm/doctor-data";

export default function RBMApprovalsPage({
  searchParams,
}: {
  searchParams: { filter?: string };
}) {
  const isPendingFilter = searchParams?.filter === "pending";
  const archive = getLastMonthArchive();
  const totalMissed = archive.reduce((sum, g) => sum + g.doctors.length, 0);
  const totalKOLMissed = archive.reduce((sum, g) => sum + g.kolCount, 0);

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#FDFBF7]">
      <header className="bg-amber-500 px-8 py-10 flex flex-col justify-end rounded-b-3xl shadow-sm relative z-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-900/10 rounded-full text-xs font-bold text-slate-900 mb-4 w-fit">
          <CheckSquare className="w-3.5 h-3.5" /> Approvals &amp; Alerts
        </div>
        <h1 className="text-3xl font-bold text-slate-900">Region Review Center</h1>
        <p className="text-sm font-medium text-slate-800 mt-2 max-w-xl">
          Live escalations stay on the Overview dashboard. This tab is for reviewing what already happened —
          closed-month records the region can no longer act on in the moment, but still needs to see.
        </p>
      </header>

      <div className="p-8 space-y-6 max-w-5xl mx-auto w-full -mt-6 z-10">
        <CoachingDirectivesCard />

        {isPendingFilter && (
          <div className="rounded-2xl border border-purple-200 bg-purple-50 px-5 py-4 text-sm text-purple-800">
            Pre-filtered from the "Pending ASM Reports" card: only items awaiting your review will show here —
            month-end sales locks, territory reassignment requests, and joint-visit logs.
          </div>
        )}

        {/* Missed Visits — last closed month's frozen archive */}
        <Card className="bg-white border-none shadow-sm rounded-2xl overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between flex-wrap gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 tracking-wider">
                MISSED VISITS — {lastMonthArchiveLabel.toUpperCase()}
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Doctors still unvisited when {lastMonthArchiveLabel} closed. {CURRENT_MONTH_LABEL}'s live count
                resets fresh and lives on the Overview dashboard — this is history only, for review.
              </p>
            </div>
            {totalMissed > 0 && (
              <div className="text-right shrink-0">
                <p className="text-2xl font-black text-slate-900 leading-none">{totalMissed}</p>
                <p className="text-[10px] text-slate-400 font-bold mt-0.5">
                  {totalKOLMissed} were flagged KOLs
                </p>
              </div>
            )}
          </div>

          <div className="p-6">
            {archive.length === 0 ? (
              <div className="flex flex-col items-center text-center py-10">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                  <PartyPopper className="w-6 h-6" />
                </div>
                <p className="text-sm font-bold text-slate-900">
                  Every doctor was visited by {lastMonthArchiveLabel}'s close.
                </p>
                <p className="text-xs text-slate-400 mt-1">No missed-visit records to review.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {archive.map((group) => (
                  <div key={group.asmId}>
                    <div className="flex items-center justify-between mb-2.5">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{group.asmName}</p>
                        <p className="text-[11px] text-slate-400">{group.territory}</p>
                      </div>
                      <span className="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded-full shrink-0">
                        {group.doctors.length} missed{group.kolCount > 0 ? ` · ${group.kolCount} KOL` : ""}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {group.doctors.map((doc) => (
                        <div
                          key={doc.id}
                          className="flex items-start justify-between gap-2 bg-slate-50 rounded-lg border border-slate-100 px-3 py-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900">{doc.name}</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {doc.specialty} <span className="text-slate-300">•</span> MR:{" "}
                              <span className="font-semibold text-slate-700">{doc.mrName}</span>
                            </p>
                          </div>
                          {doc.isKOL && (
                            <span className="shrink-0 flex items-center gap-0.5 text-[9px] font-bold text-amber-600 bg-amber-50 border border-amber-100 px-1.5 py-0.5 rounded-full">
                              <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" /> KOL
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* Teaser for the rest of Approvals & Alerts — not built yet */}
        <Card className="bg-white border-none shadow-sm rounded-2xl">
          <div className="p-6 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-100">
              <Construction className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ClipboardList className="w-3.5 h-3.5 text-slate-400" /> More approvals coming here
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Month-end sales locks, territory reassignment requests, and joint-visit report reviews will live on
                this page next.
              </p>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-full shrink-0">
              Coming Soon
            </span>
          </div>
        </Card>
      </div>
    </div>
  );
}
