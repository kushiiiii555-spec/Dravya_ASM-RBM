import { ComingSoon } from "@/components/coming-soon";
import { MapPin } from "lucide-react";

export default function RBMLiveMapPage() {
  return (
    <ComingSoon
      title="Live Map"
      description="A region-wide live view of every MR across all your ASM teams will live here."
      icon={MapPin}
    />
  );
}
