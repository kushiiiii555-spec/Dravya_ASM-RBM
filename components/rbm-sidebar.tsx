"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  MapPin,
  ClipboardList,
  CheckSquare,
  Compass,
  Inbox,
  Contact2,
  Globe2,
  TrendingUp,
  Package,
  Calendar,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigationItems = [
  { name: "Overview", href: "/rbm/overview", icon: LayoutDashboard },
  { name: "ASM Roster", href: "/rbm/asm-roster", icon: Users },
  { name: "Live Map", href: "/rbm/live-map", icon: MapPin },
  { name: "Approvals & Alerts", href: "/rbm/approvals", icon: CheckSquare, badge: "3" },
  { name: "Route Planning", href: "/rbm/route-planning", icon: Compass },
  { name: "Inbox", href: "/rbm/inbox", icon: Inbox, badge: "5" },
  { name: "Directory", href: "/rbm/directory", icon: Contact2 },
  { name: "Territory", href: "/rbm/territory", icon: Globe2 },
  { name: "Sales & Reports", href: "/rbm/reports?tab=sales", icon: TrendingUp },
  { name: "Products", href: "/rbm/products", icon: Package },
  { name: "My Planner", href: "/rbm/planner", icon: Calendar },
  { name: "Activity Log", href: "/rbm/activity-log", icon: ClipboardList },
];

export function RBMSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 min-w-[16rem] h-screen bg-white border-r border-slate-200 flex flex-col justify-between shrink-0 select-none">
      <div>
        {/* Brand Header with Company Logo */}
        <div className="h-16 flex items-center px-6 border-b border-slate-100 gap-3">
          <div className="w-9 h-9 relative rounded-full overflow-hidden shrink-0 shadow-sm border border-amber-200 bg-white">
            <Image
              src="/logo.png"
              alt="Company Logo"
              fill
              className="object-cover"
            />
          </div>
          <div>
            <span className="font-semibold text-slate-900 tracking-tight block text-sm">
              DRAVYA HEALTH
            </span>
            <span className="text-[11px] text-amber-600 font-bold block">
              Regional Business Hub
            </span>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="p-3 space-y-1">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.name === "Sales & Reports"
                ? pathname.startsWith("/rbm/reports") || pathname.startsWith("/rbm/sales")
                : pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-amber-50 text-amber-700 font-semibold"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      "w-4 h-4",
                      isActive ? "text-amber-600" : "text-slate-400"
                    )}
                  />
                  <span>{item.name}</span>
                </div>
                {item.badge && (
                  <span
                    className={cn(
                      "text-[10px] px-2 py-0.5 rounded-full font-bold",
                      isActive
                        ? "bg-amber-200 text-amber-800"
                        : "bg-slate-100 text-slate-600"
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Profile Tile Link */}
      <div className="p-3 border-t border-slate-100 bg-slate-50/50">
        <Link
          href="/rbm/profile"
          className={cn(
            "flex items-center gap-3 p-2 rounded-lg border transition cursor-pointer",
            pathname === "/rbm/profile"
              ? "bg-amber-50 border-amber-400 ring-2 ring-amber-100"
              : "bg-white border-slate-200 shadow-sm hover:border-amber-400 hover:bg-slate-50"
          )}
        >
          <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center font-bold text-xs text-white shrink-0">
            AK
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-slate-900 truncate">
              Arjun Khanna
            </p>
            <p className="text-[10px] text-slate-500 truncate">
              Regional Business Manager
            </p>
          </div>
          <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
        </Link>
      </div>
    </aside>
  );
}
