import { ComingSoon } from "@/components/coming-soon";
import { ClipboardList } from "lucide-react";

export default function RBMActivityLogPage() {
  return (
    <ComingSoon
      title="Activity Log"
      description="A region-wide audit trail of every action taken by your ASM teams will live here."
      icon={ClipboardList}
    />
  );
}
