"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { ProductSparkline } from "@/components/rbm/product-sparkline";
import { cn } from "@/lib/utils";
import { sendCoachingDirective } from "@/lib/rbm/coaching-directives";
import { formatRupees } from "@/lib/rbm/sales-data";
import type { MrDetailView } from "@/lib/rbm/asm-roster-data";

interface MrDossierModalProps {
  detail: MrDetailView | null;
  onClose: () => void;
}

function coverageTone(pct: number) {
  if (pct >= 85) return "text-emerald-700";
  if (pct >= 70) return "text-amber-700";
  return "text-rose-600";
}

export function MrDossierModal({ detail, onClose }: MrDossierModalProps) {
  const [note, setNote] = useState("");
  const [sentId, setSentId] = useState<string | null>(null);

  function handleSend() {
    if (!detail) return;
    const entry = sendCoachingDirective({
      asmId: detail.asmId,
      asmName: detail.asmName,
      mrId: detail.id,
      mrName: detail.name,
      note,
    });
    if (!entry) return;
    setSentId(entry.id);
    setNote("");
  }

  return (
    <Modal
      isOpen={Boolean(detail)}
      onClose={() => {
        setNote("");
        setSentId(null);
        onClose();
      }}
      title={detail?.name ?? "Medical representative"}
      description={
        detail ? `${detail.asmName} · ${detail.territoryCode} · ${detail.dhcCode}` : undefined
      }
      className="max-w-3xl"
    >
      {detail ? (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center text-sm font-bold shrink-0">
                {detail.initials}
              </div>
              <p className="text-xs text-slate-500 truncate">{detail.specialty}</p>
            </div>
            <span
              className={cn(
                "text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full border shrink-0",
                detail.status === "active"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-slate-100 text-slate-600 border-slate-200"
              )}
            >
              {detail.status === "active" ? "Active" : "Offline"}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-amber-100 bg-amber-50/40 p-4 space-y-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                Performance & field discipline
              </p>

              <div className="rounded-xl bg-white border border-amber-100 px-3 py-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">3-month sales</p>
                <ProductSparkline
                  data={detail.salesTrend.map((point) => point.amount ?? 0)}
                  color="#f59e0b"
                  height={44}
                />
                <div className="flex justify-between gap-2 mt-1">
                  {detail.salesTrend.map((point) => (
                    <div key={point.label} className="text-center min-w-0">
                      <p className="text-[10px] text-slate-400 truncate">{point.label}</p>
                      <p className="text-[11px] font-bold text-slate-800">
                        {point.amount != null ? formatRupees(point.amount) : "—"}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-white border border-amber-100 px-3 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Doctor coverage</p>
                  <p className={cn("text-lg font-black mt-1", coverageTone(detail.coveragePct))}>
                    {detail.coveragePct}%
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {detail.doctorsVisited}/{detail.doctorCount} visited
                  </p>
                </div>
                <div className="rounded-xl bg-white border border-amber-100 px-3 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Call average</p>
                  <p className="text-lg font-black text-slate-900 mt-1">{detail.dailyCallAverage}</p>
                  <p className="text-[11px] text-slate-500">calls / day</p>
                </div>
                <div className="rounded-xl bg-white border border-amber-100 px-3 py-3 col-span-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Field attendance</p>
                  <p className="text-lg font-black text-slate-900 mt-1">
                    {detail.daysActive}/{detail.fieldWorkingDays} days active
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-4 space-y-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Territory assets & coaching
              </p>

              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-slate-50 border border-slate-100 px-3 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Doctors</p>
                  <p className="text-lg font-black text-slate-900 mt-1">{detail.doctorCount}</p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-100 px-3 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Chemists</p>
                  <p className="text-lg font-black text-slate-900 mt-1">{detail.chemistCount}</p>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Top 3 high-yield doctors
                </p>
                <div className="rounded-xl border border-slate-100 overflow-hidden">
                  {detail.topDoctors.map((doctor, index) => (
                    <div
                      key={`${doctor.name}-${index}`}
                      className="flex items-center justify-between gap-3 px-3 py-2.5 border-b border-slate-100 last:border-b-0"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate flex items-center gap-1">
                          {index === 0 && <Star className="w-3 h-3 fill-amber-400 text-amber-400 shrink-0" />}
                          {doctor.name}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">{doctor.specialty}</p>
                      </div>
                      <p className="text-sm font-semibold text-amber-800 shrink-0">
                        {doctor.contribution != null ? formatRupees(doctor.contribution) : "—"}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-amber-50 border border-amber-100 px-3 py-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">Joint field work</p>
                <p className="text-lg font-black text-slate-900 mt-1">
                  {detail.jointDaysWithAsm} {detail.jointDaysWithAsm === 1 ? "day" : "days"} with {detail.asmName}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">ASM coaching days this month</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
              Manager directives & coaching note
            </p>
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={3}
              placeholder="Focus on Dr. Anjali for the new cardio product; joint visit recommended."
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="text-[11px] text-slate-500">
                {sentId
                  ? `Sent to ${detail.asmName} — visible on Approvals & Alerts`
                  : "Saves a mock note on the RBM Approvals tab"}
              </p>
              <Button
                type="button"
                onClick={handleSend}
                disabled={!note.trim()}
                className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold"
              >
                Send Directive
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
