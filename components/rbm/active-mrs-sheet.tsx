"use client";

import { useState } from "react";
import { Circle } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";
import { mrRoster, activeMRCount, offlineMRCount, totalMRCount } from "@/lib/rbm/mr-roster";

// Kept the "Sheet" name/prop-shape (open/onOpenChange) so the RBM Overview
// page doesn't need any changes — this renders as a center pop-up Dialog.
interface ActiveMRsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ActiveMRsSheet({ open, onOpenChange }: ActiveMRsSheetProps) {
  // Plain useState toggle instead of the shared Tabs primitive — that
  // component ships Tailwind v4-only class syntax (data-horizontal:,
  // group-data-horizontal/tabs:, etc.) which this project's Tailwind v3.4
  // setup silently drops, breaking the layout. A simple segmented control
  // avoids that entirely and gives full control over the active state.
  const [tab, setTab] = useState<"active" | "offline">("active");

  const activeList = mrRoster.filter((m) => m.status === "active");
  const offlineList = mrRoster.filter((m) => m.status === "offline");
  const list = tab === "active" ? activeList : offlineList;

  return (
    <Modal
      isOpen={open}
      onClose={() => onOpenChange(false)}
      title="Field Force Status Today"
      description={`${activeMRCount}/${totalMRCount} MRs have started their day or synced GPS today.`}
      className="max-w-3xl"
    >
      <div className="flex flex-col gap-4">
        <div className="flex w-full rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setTab("active")}
            className={cn(
              "flex-1 flex items-center justify-center gap-1.5 rounded-md py-1.5 text-sm font-bold transition-colors",
              tab === "active" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
            )}
          >
            <Circle className="w-2 h-2 fill-emerald-500 text-emerald-500" /> Active ({activeMRCount})
          </button>
          <button
            type="button"
            onClick={() => setTab("offline")}
            className={cn(
              "flex-1 flex items-center justify-center gap-1.5 rounded-md py-1.5 text-sm font-bold transition-colors",
              tab === "offline" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
            )}
          >
            <Circle className="w-2 h-2 fill-rose-500 text-rose-500" /> Offline ({offlineMRCount})
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[420px] overflow-y-auto pr-1">
          {list.map((mr) => (
            <div
              key={mr.id}
              className={cn(
                "rounded-xl border p-3 flex items-center gap-3",
                mr.status === "active" ? "border-slate-100" : "border-rose-100 bg-rose-50/40"
              )}
            >
              <span
                className={cn(
                  "w-2 h-2 rounded-full shrink-0",
                  mr.status === "active" ? "bg-emerald-500" : "bg-rose-500 animate-pulse"
                )}
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">
                  {mr.name} <span className="text-[10px] font-bold text-slate-400 ml-1">[{mr.microArea}]</span>
                </p>
                <p
                  className={cn(
                    "text-[11px] truncate",
                    mr.status === "active" ? "text-slate-400" : "text-rose-600 font-semibold"
                  )}
                >
                  ASM: <span className={mr.status === "active" ? "font-semibold text-slate-600" : ""}>{mr.asmName}</span> ·{" "}
                  {mr.lastSync}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
}
