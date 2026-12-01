import { LucideIcon, Construction } from "lucide-react";

interface ComingSoonProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
}

export function ComingSoon({ title, description, icon: Icon = Construction }: ComingSoonProps) {
  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#FDFBF7] items-center justify-center p-8">
      <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-5 shadow-sm border border-amber-100">
        <Icon className="w-8 h-8" />
      </div>
      <h1 className="text-xl font-bold text-slate-900">{title}</h1>
      <p className="text-sm text-slate-500 mt-2 max-w-sm text-center">
        {description ?? "This screen is being designed and will be available soon."}
      </p>
      <span className="mt-5 text-[11px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-full">
        Coming Soon
      </span>
    </div>
  );
}
