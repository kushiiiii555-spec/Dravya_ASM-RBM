import { ComingSoon } from "@/components/coming-soon";
import { ShieldCheck } from "lucide-react";

export default function RBMProfilePage() {
  return (
    <ComingSoon
      title="Profile"
      description="Your account, region assignment, and security settings will live here."
      icon={ShieldCheck}
    />
  );
}
