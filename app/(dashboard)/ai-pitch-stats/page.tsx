"use client";

import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";

const pitchData = [
  { name: "Rahul.", count: 24 },
  { name: "Pranav.", count: 18 },
  { name: "Meera V.", count: 32 },
  { name: "Rajesh K.", count: 15 },
  { name: "Amit B.", count: 27 },
  { name: "Sneha R.", count: 12 },
  { name: "Vikram S.", count: 21 },
  { name: "Anita D.", count: 9 },
  { name: "Sunil P.", count: 14 },
  { name: "Kavita I.", count: 28 },
  { name: "Vivek S.", count: 19 },
  { name: "Pooja H.", count: 11 },
  { name: "Rohan G.", count: 22 },
  { name: "Ananya S.", count: 17 }
];

export default function AIPitchStatsPage() {
  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#FDFBF7] p-8">
      <div className="mb-6 flex items-center gap-4">
        <Link href="/overview" className="p-2 bg-white rounded-full shadow-sm hover:bg-slate-50 transition">
          <ArrowLeft className="w-5 h-5 text-slate-700" />
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          AI Strategy Pitch <Sparkles className="w-5 h-5 text-purple-500" />
        </h1>
      </div>

      <Card className="bg-white border-none shadow-sm rounded-2xl overflow-hidden max-w-3xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-xs text-slate-500 uppercase tracking-wider">
              <th className="px-6 py-4 font-semibold">MR Names</th>
              <th className="px-6 py-4 font-semibold text-right">Pitches used for a day</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {pitchData.map((data, i) => (
              <tr key={i} className="hover:bg-slate-50/50">
                <td className="px-6 py-4 text-sm font-bold text-slate-900">{data.name}</td>
                <td className="px-6 py-4 text-right">
                  <span className="text-[11px] font-bold text-purple-700 bg-purple-50 border border-purple-100 uppercase tracking-wider px-3 py-1.5 rounded-lg shadow-sm">
                    {data.count} Pitches
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}