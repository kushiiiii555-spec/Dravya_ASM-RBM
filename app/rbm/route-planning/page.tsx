import { ComingSoon } from "@/components/coming-soon";
import { Compass } from "lucide-react";

export default function RBMRoutePlanningPage() {
  return (
    <ComingSoon
      title="Route Planning"
      description="A read-only view of every ASM team's planned MR routes for the day/week will live here."
      icon={Compass}
    />
  );
}
