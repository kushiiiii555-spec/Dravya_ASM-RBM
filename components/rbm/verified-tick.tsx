import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface VerifiedTickProps {
  className?: string;
  title?: string;
}

/** Compact verified mark shown next to a doctor/clinic name after RBM audit. */
export function VerifiedTick({ className, title = "RBM verified" }: VerifiedTickProps) {
  return (
    <span
      title={title}
      aria-label={title}
      className={cn(
        "inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-500 text-white shrink-0",
        className
      )}
    >
      <Check className="h-2.5 w-2.5" strokeWidth={3} />
    </span>
  );
}
