"use client";

import React, { useState } from "react";
import { 
  Search, MapPin, Navigation, ArrowLeft, 
  CheckCircle2, XCircle, Activity, User, Map as MapIcon, Layers
} from "lucide-react";
import { cn } from "@/lib/utils";

// --- TYPESCRIPT INTERFACES ---
type Doctor = {
  id: string;
  name: string;
  specialty: string;
  status: "VISITED" | "UNVISITED";
  x: number; // Map X coordinate percentage
  y: number; // Map Y coordinate percentage
};

type MR = {
  id: string;
  name: string;
  location: string;
  status: "CHECKED IN" | "IN TRANSIT" | "INACTIVE";
  progress: number;
  total: number;
  x: number;
  y: number;
  doctors: Doctor[];
};

// --- MOCK DATA ---
const MR_DATA: MR[] = [
  {
    id: "MR-001",
    name: "Meera V.",
    location: "Jayanagar 4th Block",
    status: "CHECKED IN",
    progress: 6,
    total: 10,
    x: 45,
    y: 35,
    doctors: [
      { id: "DOC-1", name: "Dr. Sarah Wilson", specialty: "Cardiology", status: "VISITED", x: 40, y: 30 },
      { id: "DOC-2", name: "Dr. Anil Shah", specialty: "Neurology", status: "UNVISITED", x: 50, y: 25 },
      { id: "DOC-3", name: "Dr. Priya Nair", specialty: "Dermatology", status: "VISITED", x: 42, y: 45 },
      { id: "DOC-4", name: "Dr. Ramesh Rao", specialty: "General Med", status: "UNVISITED", x: 35, y: 40 },
      { id: "DOC-5", name: "Dr. Kavita Iyer", specialty: "Pediatrics", status: "UNVISITED", x: 55, y: 42 },
    ]
  },
  {
    id: "MR-002",
    name: "Rajesh K.",
    location: "Indiranagar 100ft Rd",
    status: "CHECKED IN",
    progress: 3,
    total: 8,
    x: 75,
    y: 20,
    doctors: [
      { id: "DOC-6", name: "Dr. Manoj Kulkarni", specialty: "Orthopedics", status: "VISITED", x: 70, y: 15 },
      { id: "DOC-7", name: "Dr. Swati Reddy", specialty: "Cardiology", status: "UNVISITED", x: 80, y: 25 },
      { id: "DOC-8", name: "Dr. Deepak Verma", specialty: "ENT", status: "UNVISITED", x: 72, y: 30 },
    ]
  },
  {
    id: "MR-003",
    name: "Amit B.",
    location: "Whitefield Main Rd",
    status: "IN TRANSIT",
    progress: 4,
    total: 12,
    x: 85,
    y: 65,
    doctors: [
      { id: "DOC-9", name: "Dr. Prakash Pillai", specialty: "Oncology", status: "VISITED", x: 82, y: 60 },
      { id: "DOC-10", name: "Dr. Neha Gupta", specialty: "Pediatrics", status: "UNVISITED", x: 88, y: 70 },
      { id: "DOC-11", name: "Dr. Suresh Menon", specialty: "Cardiology", status: "VISITED", x: 90, y: 55 },
    ]
  }
];

export default function LiveMapPage() {
  const [activeMRId, setActiveMRId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const activeMR = MR_DATA.find(mr => mr.id === activeMRId);
  const displayMRs = MR_DATA.filter(mr => mr.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="flex flex-col h-screen max-h-screen bg-[#FDFBF7] font-sans overflow-hidden">
      
      {/* HEADER */}
      <div className="px-8 py-4 border-b border-amber-200/60 flex items-center justify-between bg-[#FDFBF7] shrink-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center border border-amber-100">
            <MapPin className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight leading-tight">Live Map</h1>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">Real-time field force tracking</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-[12px] font-bold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            LIVE (305)
          </div>
          <button className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-[12px] font-bold flex items-center gap-2 shadow-sm hover:bg-slate-50 transition">
            <Layers className="w-4 h-4" /> Map Layers
          </button>
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="flex flex-1 overflow-hidden relative">
        
        {/* ==========================================
            LEFT SIDE: MAP AREA
            ========================================== */}
        <div className="flex-1 relative bg-[#F9F5E8] overflow-hidden">
          
          {/* Subtle Map Background Pattern */}
          <div className="absolute inset-0 opacity-35 pointer-events-none" 
            style={{ 
              backgroundImage: 'linear-gradient(#E8DFC8 1px, transparent 1px), linear-gradient(90deg, #E8DFC8 1px, transparent 1px)', 
              backgroundSize: '40px 40px' 
            }}>
          </div>
          {/* Faux Map Roads (SVG) */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.16]" preserveAspectRatio="none">
            <path d="M-100,300 Q400,350 800,100 T1500,400" fill="none" stroke="#78716C" strokeWidth="6" />
            <path d="M200,-100 Q300,400 600,800" fill="none" stroke="#78716C" strokeWidth="4" />
            <path d="M800,-100 Q700,500 1200,900" fill="none" stroke="#78716C" strokeWidth="8" />
          </svg>

          {/* MAP PINS RENDER LOGIC */}
          {activeMR ? (
            // VIEW 2: SHOW DOCTORS FOR SELECTED MR
            <>
              {/* Plot the MR's current location as a distinct marker */}
              <div 
                className="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10 transition-all duration-500"
                style={{ left: `${activeMR.x}%`, top: `${activeMR.y}%` }}
              >
                <div className="w-10 h-10 bg-slate-900 rounded-full flex items-center justify-center border-[3px] border-white shadow-lg relative">
                  <User className="w-5 h-5 text-white" />
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full"></span>
                </div>
                <div className="mt-1.5 px-2.5 py-1 bg-white text-slate-900 text-[10px] font-bold rounded shadow-sm border border-slate-200">
                  {activeMR.name}
                </div>
              </div>

              {/* Plot the Doctors */}
              {activeMR.doctors.map((doc) => (
                <div 
                  key={doc.id}
                  className="absolute transform -translate-x-1/2 -translate-y-full flex flex-col items-center group cursor-pointer transition-all duration-500 hover:z-20 hover:-translate-y-[calc(100%+4px)]"
                  style={{ left: `${doc.x}%`, top: `${doc.y}%` }}
                >
                  <MapPin 
                    className={cn(
                      "w-9 h-9 drop-shadow-md",
                      doc.status === "VISITED" ? "text-emerald-500 fill-emerald-100" : "text-red-500 fill-red-100"
                    )} 
                  />
                  {/* Map Tooltip */}
                  <div className="absolute top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-white px-3 py-2 rounded-lg shadow-xl border border-slate-200 w-max pointer-events-none">
                    <p className="text-[12px] font-bold text-slate-900">{doc.name}</p>
                    <p className="text-[10px] font-medium text-slate-500">{doc.specialty}</p>
                  </div>
                </div>
              ))}
            </>
          ) : (
            // VIEW 1: SHOW ALL MRs
            MR_DATA.map((mr) => (
              <div 
                key={mr.id}
                onClick={() => setActiveMRId(mr.id)}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer group transition-all duration-300 hover:scale-110"
                style={{ left: `${mr.x}%`, top: `${mr.y}%` }}
              >
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center border-[3px] border-white shadow-lg text-[13px] font-black text-white",
                  mr.status === "CHECKED IN" ? "bg-emerald-500" : mr.status === "IN TRANSIT" ? "bg-amber-500" : "bg-slate-400"
                )}>
                  {mr.name.charAt(0)}
                </div>
                <div className="mt-1.5 px-2.5 py-1 bg-white text-slate-900 text-[11px] font-bold rounded shadow-md border border-slate-200 pointer-events-none">
                  {mr.name}
                </div>
              </div>
            ))
          )}
        </div>

        {/* ==========================================
            RIGHT SIDE: SIDEBAR
            ========================================== */}
        <div className="w-[380px] bg-white border-l border-slate-200 flex flex-col shrink-0 z-20 shadow-[-10px_0_20px_-10px_rgba(0,0,0,0.05)]">
          
          {!activeMR ? (
            // SIDEBAR STATE 1: MR LIST
            <div className="flex flex-col h-full animate-in slide-in-from-right-4 duration-300">
              <div className="p-6 border-b border-slate-100">
                <h2 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-4 flex justify-between items-center">
                  <span className="flex items-center gap-1.5"><Navigation className="w-3.5 h-3.5" /> Field Tracker</span>
                  <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">{displayMRs.length} REPS</span>
                </h2>
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Search field rep..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[13px] font-medium focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar">
                <div className="divide-y divide-slate-100">
                  {displayMRs.map((mr) => (
                    <div 
                      key={mr.id} 
                      onClick={() => setActiveMRId(mr.id)}
                      className="p-6 hover:bg-slate-50 cursor-pointer transition-colors group"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-[15px] font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                          {mr.name}
                        </h3>
                        <span className={cn(
                          "text-[9px] font-bold px-2 py-1 rounded tracking-wider uppercase",
                          mr.status === "CHECKED IN" ? "bg-emerald-100 text-emerald-700" :
                          mr.status === "IN TRANSIT" ? "bg-amber-100 text-amber-700" : 
                          "bg-slate-100 text-slate-600"
                        )}>
                          {mr.status}
                        </span>
                      </div>
                      <p className="text-[12px] text-slate-500 font-medium flex items-center gap-1.5 mb-4">
                        <MapIcon className="w-3.5 h-3.5" /> {mr.location}
                      </p>
                      
                      <div>
                        <div className="flex justify-between items-end mb-1.5">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Route Progress</span>
                          <span className="text-[11px] font-bold text-slate-700">{mr.progress}/{mr.total} Visits</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-blue-500 rounded-full transition-all duration-1000"
                            style={{ width: `${(mr.progress / mr.total) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            // SIDEBAR STATE 2: DOCTOR LIST FOR SELECTED MR
            <div className="flex flex-col h-full animate-in slide-in-from-right-4 duration-300">
              <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                <button 
                  onClick={() => setActiveMRId(null)}
                  className="flex items-center gap-2 text-[12px] font-bold text-slate-500 hover:text-slate-900 transition-colors mb-4"
                >
                  <ArrowLeft className="w-4 h-4" /> Back to MR List
                </button>
                <div className="flex items-center gap-3 mb-1">
                  <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 font-black flex items-center justify-center border border-blue-200 shadow-sm text-[13px]">
                    {activeMR.name.charAt(0)}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">{activeMR.name}</h2>
                    <p className="text-[12px] font-medium text-slate-500">Live Route • {activeMR.location}</p>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-white border-b border-slate-100 flex gap-2">
                 <div className="flex-1 bg-emerald-50 border border-emerald-100 rounded-lg p-3 text-center">
                    <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mb-0.5">Visited</p>
                    <p className="text-xl font-black text-emerald-700">{activeMR.doctors.filter(d => d.status === "VISITED").length}</p>
                 </div>
                 <div className="flex-1 bg-red-50 border border-red-100 rounded-lg p-3 text-center">
                    <p className="text-[10px] font-bold text-red-600 uppercase tracking-widest mb-0.5">Unvisited</p>
                    <p className="text-xl font-black text-red-700">{activeMR.doctors.filter(d => d.status === "UNVISITED").length}</p>
                 </div>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar">
                <div className="p-4">
                  <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3 px-2">Doctor Route List</h3>
                  <div className="space-y-2">
                    {activeMR.doctors.map((doc) => (
                      <div 
                        key={doc.id}
                        className={cn(
                          "p-4 rounded-xl border flex items-center justify-between transition-colors",
                          doc.status === "VISITED" ? "bg-white border-slate-200" : "bg-slate-50 border-transparent hover:border-slate-200"
                        )}
                      >
                        <div>
                          <p className={cn(
                            "text-[14px] font-bold mb-0.5 transition-colors",
                            doc.status === "VISITED" ? "text-slate-900" : "text-slate-600"
                          )}>
                            {doc.name}
                          </p>
                          <p className="text-[11px] font-medium text-slate-500">{doc.specialty}</p>
                        </div>
                        
                        <div>
                          {doc.status === "VISITED" ? (
                            <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                          ) : (
                            <XCircle className="w-6 h-6 text-slate-300" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}