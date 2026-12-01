"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  ArrowLeft, Search, Filter, Users, User,
  CheckCircle2, AlertCircle, Clock, ChevronDown
} from "lucide-react";
import { cn } from "@/lib/utils";

// --- MOCK DATA ---
const MR_DATA = [
  { id: "DHC-MR-001", name: "Rahul Sharma", status: "ACTIVE" },
  { id: "DHC-MR-002", name: "Pranav Desai", status: "ACTIVE" },
  { id: "DHC-MR-003", name: "Meera V.", status: "ON LEAVE" },
  { id: "DHC-MR-004", name: "Rajesh K.", status: "ON LEAVE" },
  { id: "DHC-MR-005", name: "Amit B.", status: "ACTIVE" },
  { id: "DHC-MR-006", name: "Sneha R.", status: "ACTIVE" },
  { id: "DHC-MR-007", name: "Vikram S.", status: "ACTIVE" },
  { id: "DHC-MR-008", name: "Anita D.", status: "ON LEAVE" }
];

export default function ActiveMRsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filteredMRs = MR_DATA.filter((mr) => {
    const matchesSearch = 
      mr.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      mr.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = statusFilter === "ALL" ? true : mr.status === statusFilter;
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
          
          <div className="w-11 h-11 rounded-full bg-blue-50 flex items-center justify-center border border-blue-100 shrink-0">
            <Users className="w-5 h-5 text-blue-600" />
          </div>

          <div>
            <h1 className="text-[22px] font-bold text-slate-900 tracking-tight leading-tight">Active MRs</h1>
            <p className="text-[13px] text-slate-500 font-medium mt-0.5">Live field status of your Medical Representatives.</p>
          </div>
        </div>

        {/* Right Side: Search & Filter */}
        <div className="flex items-center gap-3 w-full lg:w-auto">
          <div className="relative w-full lg:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by MR Name or DHC Code..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-full text-[13px] font-medium focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 shadow-sm transition"
            />
          </div>

          <div className="relative shrink-0">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-white border border-slate-200 text-slate-700 text-[13px] font-bold rounded-full pl-11 pr-10 py-2.5 outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 shadow-sm cursor-pointer appearance-none min-w-[150px]"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active in Field</option>
              <option value="ON LEAVE">On Leave</option>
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
                  <th className="pb-4 pt-2 px-6 w-1/3">MR Name</th>
                  <th className="pb-4 pt-2 px-6 w-1/3">Unique Code</th>
                  <th className="pb-4 pt-2 px-6 w-1/3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50/80">
                {filteredMRs.length > 0 ? (
                  filteredMRs.map((mr) => (
                    <tr key={mr.id} className="transition-colors hover:bg-slate-50/50 group">
                      
                      {/* MR Name */}
                      <td className="py-5 px-6">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 border border-slate-100 shrink-0">
                            <User className="w-4 h-4" />
                          </div>
                          <span className="text-[14px] font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{mr.name}</span>
                        </div>
                      </td>

                      {/* Unique Code */}
                      <td className="py-5 px-6">
                        <span className="text-[12px] font-bold text-slate-500 bg-slate-100/60 px-3 py-1.5 rounded-full">
                          {mr.id}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-5 px-6 text-right">
                        {mr.status === "ACTIVE" ? (
                          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-emerald-200 bg-emerald-50/30 text-emerald-600 text-[11px] font-bold tracking-widest uppercase">
                            <CheckCircle2 className="w-3.5 h-3.5" /> active 
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-slate-200 bg-slate-50/50 text-slate-500 text-[11px] font-bold tracking-widest uppercase">
                            <Clock className="w-3.5 h-3.5" /> On Leave
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="py-16 text-center">
                      <AlertCircle className="w-10 h-10 text-slate-300 mx-auto mb-4" />
                      <p className="text-[15px] font-bold text-slate-700">No MRs found</p>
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