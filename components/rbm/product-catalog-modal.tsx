"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, ArrowDownRight, Package } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";
import { getHistoryMonthLabels, type ProductMoverWithGrowth } from "@/lib/rbm/product-data";

interface ProductCatalogModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  products: ProductMoverWithGrowth[];
}

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg bg-slate-900 text-white text-xs px-3 py-2 shadow-2xl">
      <p className="font-bold">{label}</p>
      <p className="text-slate-300">{payload[0].value.toLocaleString("en-IN")} units</p>
    </div>
  );
}

export function ProductCatalogModal({ open, onOpenChange, products }: ProductCatalogModalProps) {
  const [selectedName, setSelectedName] = useState<string | undefined>(products[0]?.name);

  // Always reopen pointed at the #1 product, and never carry over a
  // selection from a previous session — same clean-mount pattern used by
  // the Regional Coverage dialog.
  useEffect(() => {
    if (open) setSelectedName(products[0]?.name);
  }, [open, products]);

  const selected = products.find((p) => p.name === selectedName) ?? products[0];
  const months = getHistoryMonthLabels();
  const chartData = selected ? selected.history.map((units, i) => ({ month: months[i], units })) : [];
  const trendColor = selected && selected.momGrowth >= 0 ? "#10b981" : "#f43f5e";

  return (
    <Modal
      isOpen={open}
      onClose={() => onOpenChange(false)}
      title="Full Product Catalog"
      description="Raw unit sales by SKU, region-wide. Click any product to see its 6-month trend."
      className="max-w-4xl"
    >
      <div className="grid grid-cols-1 md:grid-cols-5 gap-5">
        {/* Left: scrollable product list */}
        <div className="md:col-span-2 space-y-1.5 max-h-[440px] overflow-y-auto pr-1">
          {products.map((p) => {
            const isSelected = p.name === selected?.name;
            const positive = p.momGrowth >= 0;
            return (
              <button
                key={p.name}
                type="button"
                onClick={() => setSelectedName(p.name)}
                className={cn(
                  "w-full text-left rounded-xl border px-3.5 py-2.5 transition",
                  isSelected ? "border-amber-300 bg-amber-50 ring-1 ring-amber-200" : "border-slate-100 hover:bg-slate-50"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{p.name}</p>
                    <p className="text-[10px] text-slate-400 truncate">{p.pack}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-black text-slate-900">
                      {p.unitsThisMonth} <span className="text-[10px] font-medium text-slate-400">u</span>
                    </p>
                    <span
                      className={cn(
                        "mt-0.5 inline-flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full border",
                        positive
                          ? "text-emerald-700 bg-emerald-50 border-emerald-100"
                          : "text-rose-700 bg-rose-50 border-rose-100"
                      )}
                    >
                      {positive ? <ArrowUpRight className="w-2.5 h-2.5" /> : <ArrowDownRight className="w-2.5 h-2.5" />}
                      {p.momGrowth}%
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: larger, interactive month-by-month chart for whichever product is selected */}
        <div className="md:col-span-3 rounded-2xl bg-slate-50 border border-slate-100 p-4 flex flex-col min-h-[320px]">
          {selected ? (
            <>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                    <Package className="w-4 h-4 text-slate-500" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{selected.name}</p>
                    <p className="text-[11px] text-slate-400 truncate">{selected.pack}</p>
                  </div>
                </div>
                <span
                  className={cn(
                    "shrink-0 text-[10px] font-bold uppercase tracking-wider border px-2 py-1 rounded-full flex items-center gap-1",
                    selected.momGrowth >= 0
                      ? "text-emerald-700 bg-emerald-50 border-emerald-100"
                      : "text-rose-700 bg-rose-50 border-rose-100"
                  )}
                >
                  {selected.momGrowth >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  {selected.momGrowth}% MoM
                </span>
              </div>

              <div className="flex-1" style={{ minHeight: 260 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 11, fill: "#94a3b8", fontWeight: 700 }}
                      axisLine={{ stroke: "#e2e8f0" }}
                      tickLine={false}
                    />
                    <YAxis tick={{ fontSize: 11, fill: "#94a3b8", fontWeight: 700 }} axisLine={false} tickLine={false} width={40} />
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: "#e2e8f0", opacity: 0.4 }} />
                    <Bar dataKey="units" radius={[6, 6, 0, 0]} isAnimationActive={false}>
                      {chartData.map((entry, idx) => (
                        <Cell key={entry.month} fill={idx === chartData.length - 1 ? trendColor : `${trendColor}55`} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-[10px] text-slate-400 font-medium text-center mt-1">
                Last 6 months, raw units sold · {months[months.length - 1]} highlighted as the current month
              </p>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-xs text-slate-400">No products to show.</div>
          )}
        </div>
      </div>
    </Modal>
  );
}
