"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, Check } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  eowReports,
  getAsmInitials,
  pendingEowCount,
  type EowReport,
} from "@/lib/rbm/eow-reports";

interface EowReportsDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

const STATUS_ORDER: Record<EowReport["status"], number> = {
  overdue: 0,
  pending: 1,
  submitted: 2,
};

export function EowReportsDialog({ isOpen, onClose }: EowReportsDialogProps) {
  const [remindedIds, setRemindedIds] = useState<Set<string>>(new Set());
  const rows = [...eowReports].sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status]);

  function handleRemind(report: EowReport) {
    setRemindedIds((prev) => new Set(prev).add(report.asmId));
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="End of Week Reports"
      description={`${pendingEowCount} joint-visit ${pendingEowCount === 1 ? "summary is" : "summaries are"} still awaiting review.`}
      className="max-w-2xl"
    >
      <div className="-mx-6 -mb-6 border-t border-slate-100 divide-y divide-slate-100">
        {rows.map((report) => {
          const reminded = remindedIds.has(report.asmId);
          return (
            <div key={report.asmId} className="flex items-center justify-between gap-4 p-4">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar size="lg" className="bg-indigo-50 text-indigo-700">
                  <AvatarFallback className="bg-indigo-50 text-indigo-700 text-xs font-bold">
                    {getAsmInitials(report.asmName)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{report.asmName}</p>
                  <p className="text-xs text-slate-400 truncate">{report.territory}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {report.status === "submitted" && (
                  <>
                    <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-700">
                      <Check className="w-3 h-3" /> Submitted
                    </Badge>
                    <Link
                      href={`/rbm/reports?tab=reports&asm=${encodeURIComponent(report.asmName)}`}
                      className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "text-xs font-bold")}
                    >
                      View Report
                    </Link>
                  </>
                )}
                {report.status === "overdue" && (
                  <>
                    <Badge variant="destructive" className="bg-rose-600 text-white border-rose-600">
                      Overdue
                    </Badge>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={reminded}
                      onClick={() => handleRemind(report)}
                      className="text-xs font-bold"
                    >
                      <Bell className="w-3.5 h-3.5" />
                      {reminded ? "Reminder sent" : "Remind ASM"}
                    </Button>
                  </>
                )}
                {report.status === "pending" && (
                  <Badge variant="outline" className="border-amber-200 bg-amber-50 text-amber-700">
                    Pending
                  </Badge>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Modal>
  );
}
