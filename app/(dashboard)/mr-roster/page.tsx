"use client";

import React, { useState } from "react";
import { 
  Search, ChevronLeft, MapPin, Users, Phone, Mail, Filter, ArrowRight,
  PieChart, Calendar as CalendarIcon
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

// --- MOCK DATA ---
const MR_DATA = [
  { 
    id: "DRA-MR-001", initials: "PR", name: "Priyansh", territory: "BLR-S · Bengaluru South", 
    doctorsCovered: 133, doctorsTotal: 140, percent: 95, 
    joined: "12 Mar 2019", phone: "+91 98450 11001", email: "priyansh@dravya.health", status: "ACTIVE", 
    microAreas: ["BLR/S/04", "BLR/S/08", "BLR/JP/01", "BLR/JP/05", "BLR/BTM/03"],
    fieldDays: 3
  },
  { 
    id: "DRA-MR-002", initials: "KI", name: "Kishore Iyer", territory: "BLR-N · Bengaluru North", 
    doctorsCovered: 105, doctorsTotal: 120, percent: 88, 
    joined: "05 Jun 2020", phone: "+91 98450 11002", email: "kishore.i@dravya.health", status: "ACTIVE", 
    microAreas: ["BLR/N/01", "BLR/N/02", "BLR/HEB/01"],
    fieldDays: 2
  },
  { 
    id: "DRA-MR-003", initials: "FS", name: "Farhan Sheikh", territory: "BLR-OAR · Old Airport Road", 
    doctorsCovered: 135, doctorsTotal: 150, percent: 90, 
    joined: "18 Aug 2021", phone: "+91 98450 11003", email: "farhan.s@dravya.health", status: "ACTIVE", 
    microAreas: ["BLR/OAR/01", "BLR/OAR/03", "BLR/OAR/05"],
    fieldDays: 4
  },
  { 
    id: "DRA-MR-004", initials: "DV", name: "Deepak Verma", territory: "BLR-ORR · Outer Ring Road", 
    doctorsCovered: 110, doctorsTotal: 132, percent: 83, 
    joined: "22 Jan 2022", phone: "+91 98450 11004", email: "deepak.v@dravya.health", status: "ACTIVE", 
    microAreas: ["BLR/ORR/02", "BLR/ORR/04"],
    fieldDays: 1
  },
  { 
    id: "DRA-MR-005", initials: "SP", name: "Suresh Pillai", territory: "BLR-C · Bengaluru Central", 
    doctorsCovered: 98, doctorsTotal: 128, percent: 76, 
    joined: "10 Nov 2018", phone: "+91 98450 11005", email: "suresh.p@dravya.health", status: "ACTIVE", 
    microAreas: ["BLR/CUB/04", "BLR/CUB/08", "BLR/MG/01", "BLR/RIC/03"],
    fieldDays: 3
  },
  { 
    id: "DRA-MR-006", initials: "AR", name: "Ananya Rao", territory: "BLR-W · Bengaluru West", 
    doctorsCovered: 85, doctorsTotal: 120, percent: 71, 
    joined: "14 Feb 2023", phone: "+91 98450 11006", email: "ananya.r@dravya.health", status: "ACTIVE", 
    microAreas: ["BLR/W/01", "BLR/W/02", "BLR/W/05"],
    fieldDays: 2
  },
  { 
    id: "DRA-MR-007", initials: "MJ", name: "Meenal Joshi", territory: "BLR-EC · Electronic City", 
    doctorsCovered: 90, doctorsTotal: 135, percent: 67, 
    joined: "30 Sep 2020", phone: "+91 98450 11007", email: "meenal.j@dravya.health", status: "ACTIVE", 
    microAreas: ["BLR/EC/01", "BLR/EC/04"],
    fieldDays: 1
  },
  { 
    id: "DRA-MR-008", initials: "RM", name: "Rajeev Menon", territory: "BLR-E · Bengaluru East", 
    doctorsCovered: 81, doctorsTotal: 140, percent: 58, 
    joined: "05 Dec 2022", phone: "+91 98450 11008", email: "rajeev.m@dravya.health", status: "ACTIVE", 
    microAreas: ["BLR/E/03", "BLR/E/06", "BLR/E/09"],
    fieldDays: 0
  }
];

export default function MRRosterPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMR, setSelectedMR] = useState<any | null>(null);

  const filteredMRs = MR_DATA.filter((mr) => 
    mr.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    mr.territory.toLowerCase().includes(searchQuery.toLowerCase()) ||
    mr.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // ==========================================
  // DETAIL VIEW (When an MR is clicked)
  // ==========================================
  if (selectedMR) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] flex flex-col items-center">
        <div className="w-full max-w-5xl px-8 py-8">
          
          {/* Back Button */}
          <button 
            onClick={() => setSelectedMR(null)}
            className="flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-slate-900 transition mb-8 bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-sm w-fit"
          >
            <ChevronLeft className="w-4 h-4" /> Back to MR Roster
          </button>
          
          {/* Profile Header Card */}
          <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm p-8 mb-6 flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 rounded-2xl bg-amber-50 text-amber-700 font-black text-2xl flex items-center justify-center border border-amber-200/60 shadow-sm">
                {selectedMR.initials}
              </div>
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h1 className="text-3xl font-black text-slate-900 tracking-tight">{selectedMR.name}</h1>
                  <span className="px-3 py-1 rounded-full border border-emerald-200 text-emerald-700 bg-emerald-50 text-[10px] font-bold uppercase tracking-wider">
                    {selectedMR.status}
                  </span>
                </div>
                <p className="text-sm text-slate-500 font-medium flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" /> {selectedMR.territory} · September 2026
                </p>
              </div>
            </div>
            <div className="hidden md:block text-right">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Employee ID</p>
              <p className="text-lg font-bold text-slate-900">{selectedMR.id}</p>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Col: Contact & Operations */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Contact Info Card */}
              <div className="bg-white rounded-[1.5rem] border border-slate-200 shadow-sm p-8">
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-6 flex items-center gap-2">
                  <Users className="w-4 h-4 text-amber-500" /> Professional Details
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-8 gap-x-8">
                  <div>
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Phone Number</p>
                    <p className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Phone className="w-4 h-4 text-slate-400" /> {selectedMR.phone}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Email Address</p>
                    <p className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Mail className="w-4 h-4 text-slate-400" /> {selectedMR.email}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Date Joined</p>
                    <p className="text-sm font-bold text-slate-900">{selectedMR.joined}</p>
                  </div>
                  <div className="sm:hidden">
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Employee ID</p>
                    <p className="text-sm font-bold text-slate-900">{selectedMR.id}</p>
                  </div>
                </div>
              </div>

              {/* Micro Areas Card */}
              <div className="bg-white rounded-[1.5rem] border border-slate-200 shadow-sm p-8">
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-5 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-amber-500" /> Assigned Micro-Areas
                </h2>
                <div className="flex flex-wrap gap-3">
                  {selectedMR.microAreas.map((area: string, idx: number) => (
                    <div key={idx} className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-xs font-bold shadow-sm hover:border-amber-300 hover:bg-amber-50 transition cursor-default">
                      {area}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Col: KPIs */}
            <div className="space-y-6">
              
              {/* Coverage Card */}
              <div className="bg-[#111827] rounded-[1.5rem] p-8 shadow-sm text-white relative overflow-hidden flex flex-col">
                <div className="absolute top-0 right-0 p-6 opacity-10">
                  <PieChart className="w-24 h-24" />
                </div>
                
                <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-6 relative z-10">
                  Monthly Coverage
                </h3>
                
                <div className="flex items-baseline gap-1.5 mb-4 relative z-10">
                  <span className="text-5xl font-black">{selectedMR.doctorsCovered}</span>
                  <span className="text-lg font-bold text-slate-500">/ {selectedMR.doctorsTotal}</span>
                </div>
                
                <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden mb-3 relative z-10">
                  <div 
                    className="h-full bg-amber-400 rounded-full"
                    style={{ width: `${selectedMR.percent}%` }}
                  />
                </div>
                
                <p className="text-sm font-bold text-slate-300 mb-6 relative z-10">
                  {selectedMR.percent}% visited this month
                </p>
                
                <Link 
                  href={`/?showCoverage=true&mr=${encodeURIComponent(selectedMR.name)}`}
                  className="w-full py-3 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold text-white transition flex items-center justify-center gap-2 mt-auto relative z-10"
                >
                  View unvisited doctors <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Field Days Card */}
              <div className="bg-white rounded-[1.5rem] border border-slate-200 shadow-sm p-6 flex items-center gap-5">
                <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                  <CalendarIcon className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Joint Field Days</h3>
                  <p className="text-2xl font-black text-slate-900">{selectedMR.fieldDays} <span className="text-sm font-bold text-slate-500">days</span></p>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    );
  }

  // ==========================================
  // MAIN GRID VIEW (Default)
  // ==========================================
  return (
    <div className="min-h-screen bg-[#FDFBF7] flex flex-col items-center">
      
      {/* Page Header (Combined with Search/Filter) */}
      <div className="px-8 pt-10 pb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 max-w-[1400px] w-full">
        
        {/* Title Section */}
        <div className="flex items-center gap-4 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center border border-amber-100/60 shadow-sm">
            <Users className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">MR Roster</h1>
            <p className="text-xs font-medium text-slate-500 mt-0.5">{MR_DATA.length} Medical Representatives · September 2026</p>
          </div>
        </div>

        {/* Search & Filter Section */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:max-w-xl">
          <div className="relative w-full sm:flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by MR Name, Area Code, or ID..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 shadow-sm transition"
            />
          </div>
          <button className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition shadow-sm shrink-0">
            <Filter className="w-4 h-4 text-slate-500" /> Filters
          </button>
        </div>
        
      </div>

      {/* Main Content */}
      <div className="px-8 max-w-[1400px] w-full pb-12">

        {/* Grid of MR Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {filteredMRs.map((mr) => (
            <div 
              key={mr.id} 
              onClick={() => setSelectedMR(mr)}
              className="bg-white border border-slate-200 rounded-[1.25rem] p-6 shadow-sm hover:shadow-md hover:border-amber-300 transition cursor-pointer group flex flex-col h-full"
            >
              {/* Header: Avatar + Name + Territory */}
              <div className="flex items-start gap-4 mb-8">
                <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-700 font-bold text-lg flex items-center justify-center shrink-0 group-hover:bg-amber-100 transition border border-amber-100/60 shadow-sm">
                  {mr.initials}
                </div>
                <div className="pt-1">
                  <h3 className="text-base font-bold text-slate-900 leading-tight">{mr.name}</h3>
                  <p className="text-[11px] text-slate-500 mt-1.5 font-medium">{mr.territory}</p>
                </div>
              </div>

              {/* Progress Section */}
              <div className="mt-auto">
                <p className="text-[11px] font-bold text-slate-500 mb-2.5">
                  {mr.doctorsCovered}/{mr.doctorsTotal} Doctors covered
                </p>
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden mb-2.5">
                  <div 
                    className="h-full bg-amber-400 rounded-full"
                    style={{ width: `${mr.percent}%` }}
                  />
                </div>
                <p className="text-sm font-black text-slate-900">{mr.percent}%</p>
              </div>
            </div>
          ))}

          {filteredMRs.length === 0 && (
            <div className="col-span-full py-16 text-center text-sm font-medium text-slate-400 bg-white rounded-3xl border border-slate-200 border-dashed">
              No medical representatives found matching your search.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}