"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const visitData = [
  // BLR-04 (Jayanagar)
  { mr: "Rahul.", area: "BLR-04", name: "Dr. Sarah Wilson", status: "visited", type: "DOCTOR" },
  { mr: "Rahul.", area: "BLR-04", name: "Apollo Pharmacy — 11th Main", status: "visited", type: "CHEMIST" },
  { mr: "Meera V.", area: "BLR-04", name: "Dr. Sanjay R.", status: "pending", type: "DOCTOR" },
  { mr: "Meera V.", area: "BLR-04", name: "MedPlus Main", status: "visited", type: "CHEMIST" },
  
  // BLR-07 (Indiranagar)
  { mr: "Rajesh K.", area: "BLR-07", name: "Dr. Rajesh Rao", status: "visited", type: "DOCTOR" },
  { mr: "Rajesh K.", area: "BLR-07", name: "Trust Chemists & Druggists", status: "pending", type: "CHEMIST" },
  { mr: "Amit B.", area: "BLR-07", name: "Dr. Karthik N.", status: "missed", type: "DOCTOR" },
  
  // BLR-08 (Whitefield)
  { mr: "Rahul.", area: "BLR-08", name: "Dr. Kiran Kumar", status: "re-scheduled", type: "DOCTOR" },
  { mr: "Rahul.", area: "BLR-08", name: "Frank Ross Pharmacy", status: "visited", type: "CHEMIST" },
  { mr: "Sneha R.", area: "BLR-08", name: "Dr. Deepa C.", status: "visited", type: "DOCTOR" },

  // BLR-05 (Koramangala)
  { mr: "Ananya S.", area: "BLR-05", name: "Dr. Vikram Singh", status: "visited", type: "DOCTOR" },
  { mr: "Ananya S.", area: "BLR-05", name: "Wellness Forever", status: "pending", type: "CHEMIST" },
  { mr: "Vikram S.", area: "BLR-05", name: "Dr. Manoj T.", status: "visited", type: "DOCTOR" },

  // BLR-09 (JP Nagar)
  { mr: "Sneha R.", area: "BLR-09", name: "Dr. Anita Desai", status: "visited", type: "DOCTOR" },
  { mr: "Sneha R.", area: "BLR-09", name: "Religare Wellness", status: "missed", type: "CHEMIST" },

  // BLR-11 (Rajajinagar)
  { mr: "Vikram S.", area: "BLR-11", name: "Dr. Rajeshwari M.", status: "re-scheduled", type: "DOCTOR" },
  { mr: "Vikram S.", area: "BLR-11", name: "Netmeds Store", status: "visited", type: "CHEMIST" },

  // BLR-14 (Hebbal)
  { mr: "Anita D.", area: "BLR-14", name: "Dr. Sunil Patil", status: "visited", type: "DOCTOR" },
  { mr: "Anita D.", area: "BLR-14", name: "Guardian Pharmacy", status: "pending", type: "CHEMIST" },

  // BLR-18 (Yelahanka)
  { mr: "Sunil P.", area: "BLR-18", name: "Dr. Vivek Sharma", status: "visited", type: "DOCTOR" },
  { mr: "Sunil P.", area: "BLR-18", name: "Health & Glow", status: "visited", type: "CHEMIST" },

  // BLR-12 (Marathahalli)
  { mr: "Kavita I.", area: "BLR-12", name: "Dr. Kavita Iyer", status: "visited", type: "DOCTOR" },
  { mr: "Kavita I.", area: "BLR-12", name: "911 Pharmacy", status: "re-scheduled", type: "CHEMIST" },

  // BLR-22 (Banashankari)
  { mr: "Vivek S.", area: "BLR-22", name: "Dr. Rohan Gupta", status: "pending", type: "DOCTOR" },
  { mr: "Vivek S.", area: "BLR-22", name: "Care Pharmacy", status: "visited", type: "CHEMIST" },

  // BLR-21 (Basaveshwaranagar)
  { mr: "Pooja H.", area: "BLR-21", name: "Dr. Pooja Hegde", status: "missed", type: "DOCTOR" },
  { mr: "Pooja H.", area: "BLR-21", name: "City Pharma", status: "visited", type: "CHEMIST" },

  // BLR-16 (Vijayanagar)
  { mr: "Rohan G.", area: "BLR-16", name: "Dr. Aditi M.", status: "visited", type: "DOCTOR" },
  { mr: "Rohan G.", area: "BLR-16", name: "LifeCare Chemists", status: "pending", type: "CHEMIST" }
];

const mrRoster = [
  "All MRs", "Rahul.", "Pranav.", "Meera V.", "Rajesh K.", "Amit B.", 
  "Sneha R.", "Vikram S.", "Anita D.", "Sunil P.", "Kavita I.", 
  "Vivek S.", "Pooja H.", "Rohan G.", "Ananya S."
];

const MICRO_AREAS = ["All", "BLR-04", "BLR-07", "BLR-08", "BLR-05", "BLR-09", "BLR-11", "BLR-14", "BLR-18", "BLR-12", "BLR-22", "BLR-21", "BLR-16"];

export default function VisitsPage() {
  const [selectedType, setSelectedType] = useState("DOCTOR");
  const [selectedMR, setSelectedMR] = useState("All MRs");
  const [selectedArea, setSelectedArea] = useState("All");

  const filteredData = visitData.filter(item => {
    const matchesType = item.type === selectedType;
    const matchesArea = selectedArea === "All" || item.area === selectedArea;
    const matchesMR = selectedMR === "All MRs" || item.mr === selectedMR;
    return matchesType && matchesArea && matchesMR;
  });

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#FDFBF7] p-8">
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/overview" className="p-2 bg-white rounded-full shadow-sm hover:bg-slate-50 transition">
            <ArrowLeft className="w-5 h-5 text-slate-700" />
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">Doctor & Chemist Visits</h1>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          {/* MR Filter */}
          <select 
            value={selectedMR} 
            onChange={(e) => setSelectedMR(e.target.value)}
            className="bg-white border border-slate-200 text-sm font-semibold text-slate-700 rounded-lg p-2 shadow-sm focus:ring-amber-500 outline-none"
          >
            {mrRoster.map((mr) => (
              <option key={mr} value={mr}>{mr}</option>
            ))}
          </select>

          {/* Type Selector (Doctor / Chemist) */}
          <select 
            value={selectedType} 
            onChange={(e) => setSelectedType(e.target.value)}
            className="bg-white border border-slate-200 text-sm font-semibold text-slate-700 rounded-lg p-2 shadow-sm focus:ring-amber-500 outline-none"
          >
            <option value="DOCTOR">DOCTOR</option>
            <option value="CHEMIST">CHEMIST</option>
          </select>

          {/* Micro Area Selector */}
          <select 
            value={selectedArea} 
            onChange={(e) => setSelectedArea(e.target.value)}
            className="bg-white border border-slate-200 text-sm font-semibold text-slate-700 rounded-lg p-2 shadow-sm focus:ring-amber-500 outline-none"
          >
            <option value="All">All Micro Areas</option>
            {MICRO_AREAS.filter(a => a !== "All").map(area => (
              <option key={area} value={area}>{area}</option>
            ))}
          </select>
        </div>
      </div>

      <Card className="bg-white border-none shadow-sm rounded-2xl overflow-hidden max-w-5xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-xs text-slate-500 uppercase tracking-wider">
              <th className="px-6 py-4 font-semibold">Micro Area</th>
              <th className="px-6 py-4 font-semibold">Assigned MR</th>
              <th className="px-6 py-4 font-semibold">{selectedType === 'DOCTOR' ? "Doctor's List (Name)" : "Chemist's List (Name)"}</th>
              <th className="px-6 py-4 font-semibold text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredData.length > 0 ? filteredData.map((data, i) => (
              <tr key={i} className="hover:bg-slate-50/50">
                <td className="px-6 py-4 text-sm font-mono font-bold text-slate-500">{data.area}</td>
                <td className="px-6 py-4 text-sm font-semibold text-slate-800">{data.mr}</td>
                <td className="px-6 py-4 text-sm font-bold text-slate-900">{data.name}</td>
                <td className="px-6 py-4 text-right">
                  <Badge variant="outline" className={`text-[11px] uppercase tracking-wider font-bold ${
                    data.status === 'visited' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                    data.status === 'missed' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                    data.status === 're-scheduled' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                    'bg-blue-50 text-blue-700 border-blue-200'
                  }`}>
                    {data.status}
                  </Badge>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-slate-400 text-sm font-medium">
                  No {selectedType.toLowerCase()} visits recorded for the selected filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}