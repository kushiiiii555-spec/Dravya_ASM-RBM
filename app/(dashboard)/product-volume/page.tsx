"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Package } from "lucide-react";
import { Card } from "@/components/ui/card";

const volumeData: Record<string, { sl: number; name: string; units: string }[]> = {
  "August 2026": [
    { sl: 1, name: "Dravya-Cardio 20mg", units: "12,400" },
    { sl: 2, name: "Dravya-Glyco 500mg", units: "15,500" },
    { sl: 3, name: "Dravya-Cal D3 Forte", units: "9,450" },
    { sl: 4, name: "Dravya-Ceph 200mg", units: "7,200" },
  ],
  "July 2026": [
    { sl: 1, name: "Dravya-Cardio 20mg", units: "11,200" },
    { sl: 2, name: "Dravya-Glyco 500mg", units: "14,800" },
    { sl: 3, name: "Dravya-Cal D3 Forte", units: "8,900" },
    { sl: 4, name: "Dravya-Ceph 200mg", units: "6,500" },
  ],
};

export default function ProductVolumePage() {
  const [selectedMonth, setSelectedMonth] = useState("August 2026");
  const currentData = volumeData[selectedMonth] || [];

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#FDFBF7] p-8">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/sales" className="p-2 bg-white rounded-full shadow-sm hover:bg-amber-50 transition">
            <ArrowLeft className="w-5 h-5 text-slate-700" />
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            Product Volume <Package className="w-5 h-5 text-amber-500" />
          </h1>
        </div>

        <select 
          value={selectedMonth} 
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="bg-white border border-slate-200 text-sm font-bold text-slate-800 rounded-lg p-2.5 shadow-sm focus:ring-amber-500 outline-none cursor-pointer"
        >
          <option value="August 2026">August 2026</option>
          <option value="July 2026">July 2026</option>
        </select>
      </div>

      <Card className="bg-white border-none shadow-sm rounded-2xl overflow-hidden max-w-4xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-xs text-slate-500 uppercase tracking-wider">
              <th className="px-6 py-4 font-semibold w-20">Sl No.</th>
              <th className="px-6 py-4 font-semibold">Product Name</th>
              <th className="px-6 py-4 font-semibold text-right">Number of units sold</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {currentData.map((item) => (
              <tr key={item.sl} className="hover:bg-amber-50/30 transition">
                <td className="px-6 py-4 text-sm font-bold text-slate-400">{item.sl}</td>
                <td className="px-6 py-4 text-sm font-bold text-slate-900">{item.name}</td>
                <td className="px-6 py-4 text-sm font-bold text-slate-700 text-right">{item.units}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}