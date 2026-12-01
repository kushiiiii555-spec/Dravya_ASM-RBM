"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  Filter,
  Plus,
  Globe,
  MapPin,
  ChevronDown,
  X,
  Check,
  Layers,
  CheckCircle2
} from "lucide-react";
import { cn } from "@/lib/utils";

// --- TYPESCRIPT INTERFACES ---
interface Territory {
  code: string;
  microArea: string;
  assignedMR: string;
  subLocalities: string[];
}

// --- INITIAL DATA ---
const INITIAL_TERRITORIES: Territory[] = [
  {
    code: "BLR-JAY-01A",
    microArea: "Jayanagar",
    assignedMR: "Rahul Sharma",
    subLocalities: [
      "1st Block: Ashoka Pillar Road, Byrasandra border",
      "2nd Block: Someshwara Nagar, 10th Main Road",
      "3rd Block: Madhavan Park, NMKRV College Road",
      "4th Block: BDA Complex, 8th Main, 11th Main"
    ]
  },
  {
    code: "BLR-KOR-02B",
    microArea: "Koramangala",
    assignedMR: "Vivek Singh",
    subLocalities: [
      "1st Block: Water Tank Road",
      "3rd Block: BDA Park",
      "4th Block: Maharaja Signal",
      "5th Block: Jyoti Nivas College Road"
    ]
  },
  {
    code: "BLR-JPN-03A",
    microArea: "JP Nagar",
    assignedMR: "Mohammed Ali",
    subLocalities: [
      "Phase 1: Oxford College vicinity",
      "Phase 2: Outer Ring Road belt",
      "Phase 3: Underpass junction"
    ]
  },
  {
    code: "BLR-BSK-04C",
    microArea: "Banashankari",
    assignedMR: "Nithin Gowda",
    subLocalities: [
      "BSK 1st Stage: Srinagar, Hanumanthanagar",
      "BSK 2nd Stage: BDA Complex, Monotype Circle",
      "BSK 3rd Stage: Kathriguppe Circle"
    ]
  },
  {
    code: "BLR-BTM-05A",
    microArea: "BTM Layout",
    assignedMR: "Priyansh",
    subLocalities: [
      "1st Stage: Madiwala Lake border",
      "2nd Stage: Udupi Garden signal area"
    ]
  },
  {
    code: "BLR-HSR-06B",
    microArea: "HSR Layout",
    assignedMR: "Kishore Iyer",
    subLocalities: [
      "Sector 1: Agara Lake Road",
      "Sector 2: NIFT area",
      "Sector 3: BDA Complex"
    ]
  }
];

const MR_LIST = ["Rahul Sharma", "Vivek Singh", "Mohammed Ali", "Nithin Gowda", "Priyansh", "Kishore Iyer"];

export default function TerritoryManagement() {
  const [territoriesData, setTerritoriesData] = useState<Territory[]>(INITIAL_TERRITORIES);
  const [searchTerm, setSearchTerm] = useState<string>("");
  
  // Dropdown States
  const [openDropdownCode, setOpenDropdownCode] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // MR Actions States
  const [showSwapDialog, setShowSwapDialog] = useState<boolean>(false);
  const [showSuspendDialog, setShowSuspendDialog] = useState<boolean>(false);
  
  // Sub-locality & Split States
  const [selectedTerritory, setSelectedTerritory] = useState<Territory | null>(null);
  const [selectedSubLocalities, setSelectedSubLocalities] = useState<string[]>([]);
  const [showSplitDialog, setShowSplitDialog] = useState<boolean>(false);
  const [newSplitCode, setNewSplitCode] = useState<string>("");
  
  // Add Sub-locality Form States
  const [isAddingSub, setIsAddingSub] = useState(false);
  const [newSubTitle, setNewSubTitle] = useState("");
  const [newSubDesc, setNewSubDesc] = useState("");

  // Global Toast
  const [toastMessage, setToastMessage] = useState<string>("");

  // Handle clicking outside dropdowns
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenDropdownCode(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleRowClick = (territory: Territory) => {
    setSelectedTerritory(territory);
    setSelectedSubLocalities([]);
    setIsAddingSub(false);
    setNewSubTitle("");
    setNewSubDesc("");
  };

  const handleDropdownClick = (e: React.MouseEvent, code: string) => {
    e.stopPropagation();
    setOpenDropdownCode(openDropdownCode === code ? null : code);
  };

  const handleActionSelect = (e: React.MouseEvent, action: "swap" | "suspend") => {
    e.stopPropagation();
    setOpenDropdownCode(null);
    if (action === "swap") setShowSwapDialog(true);
    if (action === "suspend") setShowSuspendDialog(true);
  };

  const handleSubLocalityToggle = (locality: string) => {
    setSelectedSubLocalities((prev) =>
      prev.includes(locality)
        ? prev.filter((item) => item !== locality)
        : [...prev, locality]
    );
  };

  const handleSelectAllSubLocalities = () => {
    if (!selectedTerritory) return;
    if (selectedSubLocalities.length === selectedTerritory.subLocalities.length) {
      setSelectedSubLocalities([]);
    } else {
      setSelectedSubLocalities(selectedTerritory.subLocalities);
    }
  };

  const handleAddSubLocality = () => {
    if (!newSubTitle.trim() || !selectedTerritory) return;
    
    const formattedEntry = newSubDesc.trim() ? `${newSubTitle}: ${newSubDesc}` : newSubTitle;

    // Update global list
    setTerritoriesData(prev => prev.map(t => 
      t.code === selectedTerritory.code 
        ? { ...t, subLocalities: [...t.subLocalities, formattedEntry] } 
        : t
    ));

    // Update active modal state
    setSelectedTerritory(prev => prev ? {
      ...prev,
      subLocalities: [...prev.subLocalities, formattedEntry]
    } : null);

    // Reset Form
    setNewSubTitle("");
    setNewSubDesc("");
    setIsAddingSub(false);
    setToastMessage("Sub-locality sent to RBM for approval!");
    setTimeout(() => setToastMessage(""), 3000);
  };

  const handleInitiateSplit = () => {
    if (!selectedTerritory) return;
    
    const baseCode = selectedTerritory.code;
    const lastChar = baseCode.charAt(baseCode.length - 1);
    let generatedCode = "";
    
    if (/[a-zA-Z]/.test(lastChar)) {
      const nextChar = String.fromCharCode(lastChar.charCodeAt(0) + 1);
      generatedCode = baseCode.slice(0, -1) + nextChar;
    } else {
      generatedCode = baseCode + "C";
    }
    
    setNewSplitCode(generatedCode);
    setShowSplitDialog(true);
  };

  const handleSubmitSplit = () => {
    setShowSplitDialog(false);
    setSelectedTerritory(null);
    setToastMessage(`Split Confirmed! New territory code: ${newSplitCode}`);
    setTimeout(() => setToastMessage(""), 3000);
  };

  const filteredTerritories = territoriesData.filter((t) =>
    t.microArea.toLowerCase().includes(searchTerm.toLowerCase()) || 
    t.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.assignedMR.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#FDFBF7] font-sans text-slate-800">
      
      {/* Header */}
      <div className="px-8 pt-6 pb-4 border-b border-slate-200/60 flex items-center justify-between sticky top-0 bg-[#FDFBF7] z-20">
        <div className="flex items-center gap-3">
          <Globe className="text-amber-500 w-6 h-6" />
          <div>
            <h1 className="text-xl font-bold text-[#0F172A] tracking-tight">Territory Management</h1>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">Manage your assigned region, micro-areas, and localities</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search micro-areas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-slate-50/50 border border-slate-200 rounded-lg text-[13px] font-medium w-72 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>
          <button className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg text-[13px] font-bold shadow-sm hover:bg-slate-50 transition-colors">
            <Filter className="w-4 h-4" /> Filter
          </button>
          <button className="flex items-center gap-2 bg-[#0F172A] text-white px-5 py-2 rounded-lg text-[13px] font-bold shadow-sm hover:bg-slate-800 transition-colors">
            <Plus className="w-4 h-4" /> Add Region
          </button>
        </div>
      </div>

      {/* Content Body */}
      <div className="flex-1 overflow-auto p-8 flex flex-col lg:flex-row gap-6 max-w-7xl mx-auto w-full">
        
        {/* Left Card: Map Illustration */}
        <div className="w-full lg:w-1/3 bg-white rounded-[1.5rem] border border-slate-200 p-8 flex flex-col items-center justify-center relative overflow-hidden shadow-sm h-[600px] shrink-0">
          
          {/* Subtle Grid Background */}
          <div 
            className="absolute inset-0 opacity-[0.03] pointer-events-none" 
            style={{ 
              backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', 
              backgroundSize: '30px 30px' 
            }}
          ></div>
          
          {/* Decorative SVG Curves */}
          <svg className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M0,30 Q50,50 100,20" fill="none" stroke="#F59E0B" strokeWidth="0.5" />
            <path d="M0,70 Q50,90 100,80" fill="none" stroke="#3B82F6" strokeWidth="0.5" />
          </svg>

          <div className="w-16 h-16 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-center mb-6 z-10 shadow-sm">
            <Layers className="text-amber-500 w-8 h-8" />
          </div>
          
          <div className="bg-emerald-50 text-emerald-600 text-[10px] font-bold px-3 py-1 rounded border border-emerald-100 tracking-widest uppercase mb-4 z-10">
            Assigned Territory
          </div>
          
          <h3 className="text-4xl font-black text-[#0F172A] z-10 mb-6 tracking-tight">BLR-SOUTH</h3>
          
          <div className="w-10 h-1 bg-amber-500 mb-6 z-10 rounded-full"></div>
          
          <p className="text-[13px] text-slate-500 font-medium z-10">
            Active Micro-Areas: <span className="text-slate-900 font-black">{territoriesData.length}</span>
          </p>
        </div>

        {/* Right Card: Territory List */}
        <div className="w-full lg:w-2/3 bg-white rounded-[1.5rem] border border-slate-200 shadow-sm flex flex-col h-[600px]">
          
          <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5 font-bold text-slate-900 text-[15px]">
              <MapPin className="w-5 h-5 text-amber-500" />
              Micro-Areas under BLR-SOUTH
            </div>
            <div className="bg-slate-50 text-slate-500 text-[11px] font-bold px-4 py-1.5 rounded-lg border border-slate-200">
              {territoriesData.length} Localities Listed
            </div>
          </div>

          {/* Table Header */}
          <div className="grid grid-cols-12 gap-4 px-8 py-4 border-b border-slate-100 text-[10px] font-bold text-slate-400 tracking-widest uppercase bg-slate-50/30 shrink-0">
            <div className="col-span-3">CODE</div>
            <div className="col-span-5">NAME / LOCALITY</div>
            <div className="col-span-4 text-right pr-2">ASSIGNED REPS</div>
          </div>

          {/* Table Body */}
          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
            {filteredTerritories.map((territory) => (
              <div
                key={territory.code}
                onClick={() => handleRowClick(territory)}
                className="grid grid-cols-12 gap-4 px-4 py-5 items-center hover:bg-slate-50 rounded-xl cursor-pointer transition-colors border border-transparent hover:border-slate-100 mb-1 group"
              >
                <div className="col-span-3 font-bold text-amber-600 text-[13px]">
                  {territory.code}
                </div>
                <div className="col-span-5 font-bold text-slate-900 text-[14px]">
                  {territory.microArea}
                </div>
                
                {/* Assigned MR & Dropdown */}
                <div className="col-span-4 flex items-center justify-end gap-2 relative">
                  <span className="text-[13px] font-bold text-slate-700 whitespace-nowrap">
                    {territory.assignedMR}
                  </span>
                  
                  {/* Invisible area to capture clicks for dropdown without triggering row click */}
                  <div 
                    onClick={(e) => { e.stopPropagation(); handleDropdownClick(e, territory.code); }}
                    className="p-1.5 hover:bg-slate-200 rounded-md transition-colors invisible group-hover:visible"
                  >
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  </div>

                  {/* Swap/Suspend Dropdown Menu */}
                  {openDropdownCode === territory.code && (
                    <div 
                      ref={dropdownRef}
                      className="absolute top-10 right-0 w-36 bg-white border border-slate-100 shadow-xl rounded-xl py-1 z-50 animate-in fade-in zoom-in-95 duration-100"
                    >
                      <button 
                        onClick={(e) => handleActionSelect(e, "swap")}
                        className="w-full text-left px-4 py-2 text-[12px] font-bold hover:bg-slate-50 text-slate-700"
                      >
                        Swap Reps
                      </button>
                      <button 
                        onClick={(e) => handleActionSelect(e, "suspend")}
                        className="w-full text-left px-4 py-2 text-[12px] font-bold hover:bg-red-50 text-red-600"
                      >
                        Suspend
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* --- MODALS --- */}

      {/* 1. Sub-localities Modal */}
      {selectedTerritory && !showSplitDialog && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in p-4">
          <div className="bg-white w-full max-w-[500px] rounded-[1.5rem] shadow-2xl flex flex-col max-h-[85vh]">
            
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xl font-bold text-[#0F172A]">
                Sub-localities in <span className="text-amber-500">{selectedTerritory.code}</span>
              </h3>
              <button onClick={() => setSelectedTerritory(null)} className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 space-y-3 bg-white custom-scrollbar">
              {selectedTerritory.subLocalities.map((loc, idx) => {
                const [title, desc] = loc.split(':');
                const isSelected = selectedSubLocalities.includes(loc);
                return (
                  <div 
                    key={idx} 
                    onClick={() => handleSubLocalityToggle(loc)}
                    className={cn(
                      "bg-white p-4 border rounded-xl flex items-center justify-between cursor-pointer transition-colors shadow-sm",
                      isSelected ? "border-amber-500 ring-1 ring-amber-500 bg-amber-50/10" : "border-slate-200 hover:border-slate-300"
                    )}
                  >
                    <div>
                      <h4 className="font-bold text-slate-900 text-[14px] mb-1">{title}</h4>
                      {desc && <p className="text-[12px] text-slate-500 font-medium">{desc.trim()}</p>}
                    </div>
                    {/* Checkbox UI */}
                    <div className={cn(
                      "w-5 h-5 rounded-md flex items-center justify-center border transition-all",
                      isSelected ? "bg-amber-500 border-amber-500 text-white" : "border-slate-300 bg-white"
                    )}>
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                    </div>
                  </div>
                );
              })}

              {/* Add New Sub-locality Section */}
              {isAddingSub ? (
                <div className="mt-4 bg-slate-50 border border-slate-200 rounded-xl p-4 animate-in fade-in slide-in-from-top-2">
                  <div className="space-y-3">
                    <input 
                      type="text"
                      placeholder="Main Heading (e.g. 5th Block)"
                      value={newSubTitle}
                      onChange={(e) => setNewSubTitle(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-[13px] font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500"
                    />
                    <input 
                      type="text"
                      placeholder="Description (Optional)"
                      value={newSubDesc}
                      onChange={(e) => setNewSubDesc(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-[12px] font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500"
                    />
                    <div className="flex justify-end gap-2 pt-1">
                      <button 
                        onClick={() => { setIsAddingSub(false); setNewSubTitle(""); setNewSubDesc(""); }}
                        className="px-3 py-1.5 text-[12px] font-bold text-slate-500 hover:bg-slate-200 rounded-md transition"
                      >
                        Cancel
                      </button>
                      <button 
                        onClick={handleAddSubLocality}
                        disabled={!newSubTitle.trim()}
                        className="px-4 py-1.5 bg-amber-500 disabled:bg-slate-200 disabled:text-slate-400 hover:bg-amber-600 text-white text-[12px] font-bold rounded-md transition shadow-sm"
                      >
                        Send to RBM
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <button 
                  onClick={() => setIsAddingSub(true)}
                  className="w-full mt-2 py-3 flex items-center justify-center gap-2 text-[13px] font-bold text-amber-600 border border-dashed border-amber-200 rounded-xl hover:bg-amber-50 hover:border-amber-400 transition-colors"
                >
                  <Plus className="w-4 h-4" /> Add new sub-locality
                </button>
              )}
            </div>

            {/* Split Button Footer */}
            <div className="p-5 border-t border-slate-100 bg-white rounded-b-[1.5rem] flex justify-center">
              <button 
                onClick={handleInitiateSplit}
                disabled={selectedSubLocalities.length === 0}
                className={cn(
                  "font-bold py-3 px-8 rounded-xl text-[13px] transition-colors shadow-sm",
                  selectedSubLocalities.length === 0 
                    ? "bg-[#E2E8F0] text-[#94A3B8] cursor-not-allowed" 
                    : "bg-[#0F172A] text-white hover:bg-slate-800"
                )}
              >
                Split Territory ({selectedSubLocalities.length} selected)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Confirm Territory Split Modal */}
      {showSplitDialog && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in p-4">
          <div className="bg-white w-full max-w-[450px] rounded-[1.5rem] shadow-2xl p-8">
            <h3 className="text-2xl font-bold text-[#0F172A] mb-8 text-center">Confirm Territory Split</h3>
            
            <div className="space-y-6 mb-8">
              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2 block">Original Code</label>
                <input 
                  type="text" 
                  value={selectedTerritory?.code || ""} 
                  disabled 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[14px] text-slate-600 font-bold"
                />
              </div>
              
              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2 block">New Generated Code</label>
                <input 
                  type="text" 
                  value={newSplitCode}
                  onChange={(e) => setNewSplitCode(e.target.value)}
                  className="w-full bg-white border border-amber-400 focus:ring-1 focus:ring-amber-500 focus:border-amber-500 rounded-xl px-4 py-3 text-[14px] text-[#0F172A] font-bold outline-none shadow-sm transition"
                />
              </div>

              {/* Selected Areas Details */}
              <div className="pt-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2 block">Selected Areas to Move</label>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 max-h-36 overflow-y-auto custom-scrollbar space-y-2">
                  {selectedSubLocalities.map((loc, idx) => {
                    const [title] = loc.split(':');
                    return (
                      <div key={idx} className="flex items-center gap-2.5 text-[13px] font-bold text-slate-700 bg-white border border-slate-100 p-2.5 rounded-lg shadow-sm">
                        <div className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"></div>
                        {title}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <button 
                onClick={() => setShowSplitDialog(false)}
                className="flex-1 py-3.5 border border-slate-200 rounded-xl text-[14px] font-bold text-slate-600 hover:bg-slate-50 transition"
              >
                Cancel
              </button>
              <button 
                onClick={handleSubmitSplit}
                className="flex-1 py-3.5 bg-[#0F172A] hover:bg-slate-800 text-white rounded-xl text-[14px] font-bold shadow-sm transition"
              >
                Submit Split
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Swap MR Modal */}
      {showSwapDialog && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in p-4">
          <div className="bg-white w-full max-w-sm rounded-[1.5rem] shadow-2xl p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Swap Assigned Rep</h3>
            <div className="space-y-2 mb-6 max-h-60 overflow-y-auto custom-scrollbar">
              {MR_LIST.map((mr) => (
                <div key={mr} className="p-3.5 border border-slate-200 rounded-xl hover:border-amber-500 hover:bg-amber-50 cursor-pointer text-[13px] font-bold text-slate-700 transition">
                  {mr}
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => setShowSwapDialog(false)}
                className="flex-1 py-2.5 border border-slate-200 rounded-xl text-[13px] font-bold text-slate-600 hover:bg-slate-50 transition"
              >
                Cancel
              </button>
              <button 
                onClick={() => { setShowSwapDialog(false); setToastMessage("Reps Swapped successfully"); setTimeout(() => setToastMessage(""), 3000); }}
                className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-[13px] font-bold shadow-sm transition"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Suspend Confirmation Modal */}
      {showSuspendDialog && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in p-4">
          <div className="bg-white w-full max-w-sm rounded-[1.5rem] shadow-2xl p-6 text-center">
            <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-100">
              <X className="w-6 h-6 text-red-500" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Suspend Assignment?</h3>
            <p className="text-[13px] text-slate-500 font-medium mb-6 leading-relaxed">
              Are you sure you want to suspend this rep from this territory? This action can be undone later.
              To undone this action, you need to go to Route Planning tab            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setShowSuspendDialog(false)}
                className="flex-1 py-2.5 border border-slate-200 rounded-xl text-[13px] font-bold text-slate-600 hover:bg-slate-50 transition"
              >
                Cancel
              </button>
              <button 
                onClick={() => { setShowSuspendDialog(false); setToastMessage("Assignment Suspended"); setTimeout(() => setToastMessage(""), 3000); }}
                className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-[13px] font-bold shadow-sm transition"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-[#0F172A] text-white px-6 py-3.5 rounded-xl shadow-2xl font-bold text-[13px] animate-in slide-in-from-bottom-5 z-50 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" /> {toastMessage}
        </div>
      )}
    </div>
  );
}