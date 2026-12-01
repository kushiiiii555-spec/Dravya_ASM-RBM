"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { MessageSquare } from "lucide-react";
import {
  getCoachingDirectives,
  subscribeCoachingDirectives,
} from "@/lib/rbm/coaching-directives";

function formatSentAt(iso: string) {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function CoachingDirectivesCard() {
  const directives = useSyncExternalStore(
    subscribeCoachingDirectives,
    getCoachingDirectives,
    getCoachingDirectives
  );

  return (
    <div className="bg-white rounded-2xl border border-amber-100 shadow-sm overflow-hidden">
      <div className="px-6 py-5 border-b border-amber-100 bg-amber-50/70 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 tracking-wider">COACHING DIRECTIVES</h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Notes you sent from an MR dossier. Shown here for this frontend-only loop.
          </p>
        </div>
        <span className="text-lg font-black text-amber-800">{directives.length}</span>
      </div>

      {directives.length === 0 ? (
        <div className="px-6 py-8 text-center">
          <MessageSquare className="w-8 h-8 text-amber-300 mx-auto mb-2" />
          <p className="text-sm font-bold text-slate-800">No directives sent yet</p>
          <p className="text-xs text-slate-500 mt-1">Open an MR from the ASM Roster to send a coaching note.</p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {directives.map((item) => (
            <div key={item.id} className="px-6 py-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900">{item.mrName}</p>
                  <p className="text-[11px] text-slate-500">
                    to {item.asmName} · {formatSentAt(item.sentAt)}
                  </p>
                </div>
                <Link
                  href={`/rbm/asm-roster?asm=${encodeURIComponent(item.asmName)}`}
                  className="text-[11px] font-bold text-amber-700 hover:text-amber-900 shrink-0"
                >
                  Open roster
                </Link>
              </div>
              <p className="text-sm text-slate-700 mt-2 whitespace-pre-wrap">{item.note}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
