"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  ArrowLeft, Search, Filter, Stethoscope, User,
  CheckCircle2, AlertCircle, Clock, ChevronDown, XCircle
} from "lucide-react";
import { cn } from "@/lib/utils";

// --- MOCK DATA ---
const DOCTORS_DATA = [
  { id: "DHC-HCP-001", name: "Dr. Sarah Wilson", spec: "Cardiology", mr: "Priyansh", status: "VISITED" },
  { id: "DHC-HCP-044", name: "Dr. Anil Shah", spec: "Neurology", mr: "Priyansh", status: "MISSED" },
  { id: "DHC-HCP-089", name: "Dr. Ramesh Rao", spec: "General Medicine", mr: "Kishore Iyer", status: "RESCHEDULED" },
  { id: "DHC-HCP-102", name: "Dr. Kavitha Iyer", spec: "Pediatrics", mr: "Suresh Pillai", status: "VISITED" },
  { id: "DHC-HCP-115", name: "Dr. Deepak Verma", spec: "Orthopedics", mr: "Meenal Joshi", status: "VISITED" },
  { id: "DHC-HCP-130", name: "Dr. Priya Nair", spec: "Dermatology", mr: "Ananya Rao", status: "MISSED" },
  { id: "DHC-HCP-145", name: "Dr. Manoj Kulkarni", spec: "Gastroenterology", mr: "Farhan Sheikh", status: "VISITED" },
];

export default function DoctorsVisitedPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filteredDoctors = DOCTORS_DATA.filter((doc) => {
    const matchesSearch = 
      doc.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      doc.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.mr.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = statusFilter === "ALL" ? true : doc.status === statusFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex flex-col relative font-sans text-slate-800">
      
      {/* HEADER */}
      <div className="px-8 pt-8 pb-6 flex flex-col lg:flex-row items-start lg:items-center justify-between sticky top-0 z-10 bg-[#FDFBF7] gap-4">
        
        {/* Left Side: Title & Back Button */}
        <div className="flex items-center gap-5">
          <Link 
            href="/" 
            className="w-11 h-11 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-50 shadow-sm transition shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          
          <div className="w-11 h-11 rounded-full bg-orange-50 flex items-center justify-center border border-orange-100 shrink-0">
            <Stethoscope className="w-5 h-5 text-orange-600" />
          </div>

          <div>
            <h1 className="text-[22px] font-bold text-slate-900 tracking-tight leading-tight">Doctors Visited</h1>
            <p className="text-[13px] text-slate-500 font-medium mt-0.5">Live tracking of doctor visits, reschedules, and missed appointments.</p>
          </div>
        </div>

        {/* Right Side: Search & Filter */}
        <div className="flex items-center gap-3 w-full lg:w-auto">
          <div className="relative w-full lg:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by Doctor Name or DHC Code..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-full text-[13px] font-medium focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 shadow-sm transition"
            />
          </div>

          <div className="relative shrink-0">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-white border border-slate-200 text-slate-700 text-[13px] font-bold rounded-full pl-11 pr-10 py-2.5 outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 shadow-sm cursor-pointer appearance-none min-w-[160px]"
            >
              <option value="ALL">All Statuses</option>
              <option value="VISITED">Visited</option>
              <option value="RESCHEDULED">Rescheduled</option>
              <option value="MISSED">Missed</option>
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </div>
      </div>

      <div className="flex-1 p-8 pt-2 max-w-7xl mx-auto w-full">
        {/* TABLE CONTAINER */}
        <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 p-4">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="text-slate-400 text-[11px] font-bold uppercase tracking-widest border-b border-slate-100">
                <tr>
                  <th className="pb-4 pt-2 px-6 w-1/4">Doctor Name & Speciality</th>
                  <th className="pb-4 pt-2 px-6 w-1/4">Unique Code</th>
                  <th className="pb-4 pt-2 px-6 w-1/4">Assigned MR</th>
                  <th className="pb-4 pt-2 px-6 w-1/4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50/80">
                {filteredDoctors.length > 0 ? (
                  filteredDoctors.map((doc) => (
                    <tr key={doc.id} className="transition-colors hover:bg-slate-50/50 group">
                      
                      <td className="py-5 px-6">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 border border-slate-100 shrink-0">
                            <Stethoscope className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="text-[14px] font-bold text-slate-900 block group-hover:text-orange-600 transition-colors">{doc.name}</span>
                            <span className="text-[12px] font-medium text-slate-500 mt-0.5 block">{doc.spec}</span>
                          </div>
                        </div>
                      </td>

                      <td className="py-5 px-6">
                        <span className="text-[12px] font-bold text-slate-500 bg-slate-100/60 px-3 py-1.5 rounded-full">
                          {doc.id}
                        </span>
                      </td>

                      <td className="py-5 px-6">
                        <div className="flex items-center gap-2.5">
                          <User className="w-4 h-4 text-slate-400" />
                          <span className="text-[13px] font-bold text-slate-700">{doc.mr}</span>
                        </div>
                      </td>

                      <td className="py-5 px-6 text-right">
                        {doc.status === "VISITED" && (
                          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-emerald-200 bg-emerald-50/30 text-emerald-600 text-[11px] font-bold tracking-widest uppercase">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Visited
                          </div>
                        )}
                        {doc.status === "RESCHEDULED" && (
                          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-amber-200 bg-amber-50/30 text-amber-600 text-[11px] font-bold tracking-widest uppercase">
                            <Clock className="w-3.5 h-3.5" /> Rescheduled
                          </div>
                        )}
                        {doc.status === "MISSED" && (
                          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-red-200 bg-red-50/30 text-red-600 text-[11px] font-bold tracking-widest uppercase">
                            <XCircle className="w-3.5 h-3.5" /> Missed
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-16 text-center">
                      <AlertCircle className="w-10 h-10 text-slate-300 mx-auto mb-4" />
                      <p className="text-[15px] font-bold text-slate-700">No Doctors found</p>
                      <p className="text-[13px] text-slate-400 mt-1.5">Try adjusting your search or filter settings.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}