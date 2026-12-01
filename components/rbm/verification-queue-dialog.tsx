"use client";

import { useMemo, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { asmDirectory } from "@/lib/rbm/asm-data";
import {
  daysSinceAsmApproval,
  getPendingVerificationDoctors,
  type Doctor,
} from "@/lib/rbm/doctor-data";

interface VerificationQueueDialogProps {
  isOpen: boolean;
  onClose: () => void;
  doctorsByAsm: Record<string, Doctor[]>;
  onVerify: (doctorId: string) => void;
}

export function VerificationQueueDialog({
  isOpen,
  onClose,
  doctorsByAsm,
  onVerify,
}: VerificationQueueDialogProps) {
  const [confirming, setConfirming] = useState<Doctor | null>(null);

  const pending = useMemo(() => getPendingVerificationDoctors(doctorsByAsm), [doctorsByAsm]);

  function asmFor(doctor: Doctor) {
    return asmDirectory.find((a) => a.id === doctor.asmId);
  }

  function handleConfirm() {
    if (!confirming) return;
    onVerify(confirming.id);
    setConfirming(null);
  }

  function handleClose() {
    setConfirming(null);
    onClose();
  }

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={handleClose}
        title="Verification Queue"
        description="ASM-approved clinics awaiting your 7-day authenticity audit."
        className="max-w-3xl"
      >
        {pending.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <p className="text-sm font-bold text-slate-900">Queue is clear</p>
            <p className="text-xs text-slate-500 mt-1.5">Every ASM-approved clinic has been verified.</p>
          </div>
        ) : (
          <div className="-mx-6 -mb-6 border-t border-slate-100 divide-y divide-slate-100">
            {pending.map((doctor) => {
              const asm = asmFor(doctor);
              const daysAgo = daysSinceAsmApproval(doctor.asmApprovalDate);
              const escalated = daysAgo > 6;
              const dayLabel = daysAgo === 0 ? "today" : daysAgo === 1 ? "1 day ago" : `${daysAgo} days ago`;

              return (
                <div key={doctor.id} className="flex items-center justify-between gap-4 p-4">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{doctor.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {doctor.specialty}
                      <span className="text-slate-300"> · </span>
                      {asm?.territory ?? "Unknown territory"}
                    </p>
                    <p className={cn("text-[11px] font-medium mt-1", escalated ? "text-rose-600" : "text-slate-400")}>
                      Approved by ASM {asm?.name ?? "—"} — {dayLabel}
                      {escalated ? " · Escalated to Senior Manager" : ""}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setConfirming(doctor)}
                    className="shrink-0 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs"
                  >
                    Verify Identity
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </Modal>

      {confirming && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
          onClick={() => setConfirming(null)}
        >
          <div
            className="relative w-full max-w-md rounded-xl bg-white p-6 shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-slate-900">Confirm Entity Verification</h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Are you sure you want to verify this entity? This confirms you have audited their credentials or
              location. This will permanently grant them a Verified badge across the network.
            </p>
            <p className="text-xs font-bold text-slate-800 mt-3">{confirming.name}</p>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setConfirming(null)} className="text-xs font-bold">
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleConfirm}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
              >
                Confirm Verification
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
