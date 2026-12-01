"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  Search, Plus, BookOpen, Stethoscope, Store, 
  ChevronRight, ChevronLeft, MapPin, CheckCircle2,
  X, Crosshair, UserPlus, AlertCircle, Link2, Map, List
} from "lucide-react";
import { cn } from "@/lib/utils";

// --- EXPANDED MOCK DATA ---
const DOCTORS = [
  { id: "DHC-HCP-001", name: "Dr. Sarah Wilson", specialty: "Cardiology", hospital: "City General Hospital", location: "Bengaluru South (Jayanagar)", mr: "Meera V.", lastVisit: "Today, 10:30 AM", badge: "A+ KOL", linkedChemists: ["DHC-PHR-001", "DHC-PHR-002"] },
  { id: "DHC-HCP-002", name: "Dr. Rajesh Rao", specialty: "Orthopedics", hospital: "Rao Ortho Center", location: "Bengaluru Central (Indiranagar)", mr: "Rajesh K.", lastVisit: "Yesterday, 04:15 PM", badge: "A CLASS", linkedChemists: ["DHC-PHR-003"] },
  { id: "DHC-HCP-003", name: "Dr. Anil Shah", specialty: "Neurology", hospital: "Shah Neuro Clinic", location: "Bengaluru South (JP Nagar)", mr: "Priyansh", lastVisit: "Sep 12, 2026", badge: "KOL", linkedChemists: ["DHC-PHR-004"] },
  { id: "DHC-HCP-004", name: "Dr. Kavitha Iyer", specialty: "Pediatrician", hospital: "Little Smiles Care", location: "Bengaluru North (Malleswaram)", mr: "Suresh Pillai", lastVisit: "Sep 14, 2026", badge: "B CLASS", linkedChemists: ["DHC-PHR-005", "DHC-PHR-006"] },
  { id: "DHC-HCP-005", name: "Dr. Deepak Verma", specialty: "Orthopedics", hospital: "Verma Bone & Joint", location: "Outer Ring Road", mr: "Meenal Joshi", lastVisit: "Today, 11:00 AM", badge: "A CLASS", linkedChemists: ["DHC-PHR-007"] },
  { id: "DHC-HCP-006", name: "Dr. Priya Nair", specialty: "Gynecologist", hospital: "Womens Wellness", location: "Bengaluru West", mr: "Ananya Rao", lastVisit: "Sep 10, 2026", badge: "A+ KOL", linkedChemists: ["DHC-PHR-008"] },
  { id: "DHC-HCP-007", name: "Dr. Manoj Kulkarni", specialty: "General Physician", hospital: "Kulkarni Clinic", location: "Old Airport Road", mr: "Farhan Sheikh", lastVisit: "Sep 15, 2026", badge: "C CLASS", linkedChemists: ["DHC-PHR-009"] },
  { id: "DHC-HCP-008", name: "Dr. Swati Reddy", specialty: "Cardiology", hospital: "Reddy Heart Center", location: "Electronic City", mr: "Kishore Iyer", lastVisit: "Yesterday, 02:30 PM", badge: "B CLASS", linkedChemists: ["DHC-PHR-010"] },
  { id: "DHC-HCP-009", name: "Dr. Prakash Pillai", specialty: "General Physician", hospital: "Pillai Family Care", location: "HSR Layout", mr: "Rahul Sharma", lastVisit: "Sep 01, 2026", badge: "C CLASS", linkedChemists: ["DHC-PHR-011"] },
  { id: "DHC-HCP-010", name: "Dr. Neha Gupta", specialty: "Pediatrician", hospital: "Gupta Childrens Hosp", location: "Koramangala", mr: "Vivek Singh", lastVisit: "Today, 09:15 AM", badge: "A CLASS", linkedChemists: ["DHC-PHR-012"] },
  { id: "DHC-HCP-011", name: "Dr. Suresh Menon", specialty: "Cardiology", hospital: "Menon Cardiac Clinic", location: "BTM Layout", mr: "Priyansh", lastVisit: "Sep 14, 2026", badge: "KOL", linkedChemists: ["DHC-PHR-001"] },
  { id: "DHC-HCP-012", name: "Dr. Ramesh Kumar", specialty: "Orthopedics", hospital: "Kumar Bone Care", location: "Banashankari", mr: "Nithin Gowda", lastVisit: "Yesterday, 05:00 PM", badge: "B CLASS", linkedChemists: ["DHC-PHR-002"] },
  // Standalone Doctors (Geography Gaps)
  { id: "DHC-HCP-013", name: "Dr. Anjali Desai", specialty: "Gynecologist", hospital: "Desai Maternity", location: "Whitefield", mr: "Amit B.", lastVisit: "Sep 11, 2026", badge: "A CLASS", linkedChemists: [] },
  { id: "DHC-HCP-014", name: "Dr. Vikram Singh", specialty: "Neurology", hospital: "Singh Neuro Care", location: "Hebbal", mr: "Sneha R.", lastVisit: "Today, 01:00 PM", badge: "KOL", linkedChemists: [] },
  { id: "DHC-HCP-015", name: "Dr. Anita Das", specialty: "General Physician", hospital: "Das Health Clinic", location: "Yelahanka", mr: "Karthik N.", lastVisit: "Sep 09, 2026", badge: "C CLASS", linkedChemists: [] }
];

const CHEMISTS = [
  { id: "DHC-PHR-001", name: "Apollo Pharmacy — 11th Main", type: "Retail & Institutional", location: "11th Main Road, Jayanagar", lastDispensed: "Aug 25, 2026", badge: "GRADE A STOCKIST", linkedDoctors: ["DHC-HCP-001", "DHC-HCP-011"] },
  { id: "DHC-PHR-002", name: "MedPlus Jayanagar 4th T Block", type: "Retail Chemist", location: "4th T Block, Jayanagar", lastDispensed: "Aug 20, 2026", badge: "GRADE A STOCKIST", linkedDoctors: ["DHC-HCP-001", "DHC-HCP-012"] },
  { id: "DHC-PHR-003", name: "Trust Chemists & Druggists", type: "Retail Chemist", location: "100ft Road, Indiranagar", lastDispensed: "Sep 1, 2026", badge: "GRADE B STOCKIST", linkedDoctors: ["DHC-HCP-002"] },
  { id: "DHC-PHR-004", name: "Wellness Forever JP Nagar", type: "Retail & Institutional", location: "JP Nagar 2nd Phase", lastDispensed: "Sep 10, 2026", badge: "GRADE A STOCKIST", linkedDoctors: ["DHC-HCP-003"] },
  { id: "DHC-PHR-005", name: "Malleswaram Medicals", type: "Retail Chemist", location: "8th Cross, Malleswaram", lastDispensed: "Sep 13, 2026", badge: "GRADE C STOCKIST", linkedDoctors: ["DHC-HCP-004"] },
  { id: "DHC-PHR-006", name: "Guardian Pharmacy", type: "Retail Chemist", location: "15th Cross, Malleswaram", lastDispensed: "Sep 05, 2026", badge: "GRADE B STOCKIST", linkedDoctors: ["DHC-HCP-004"] },
  { id: "DHC-PHR-007", name: "Ring Road Pharma", type: "Institutional Supplier", location: "Outer Ring Road", lastDispensed: "Today", badge: "GRADE A STOCKIST", linkedDoctors: ["DHC-HCP-005"] },
  { id: "DHC-PHR-008", name: "Westside Care Chemists", type: "Retail Chemist", location: "Bengaluru West", lastDispensed: "Sep 08, 2026", badge: "GRADE B STOCKIST", linkedDoctors: ["DHC-HCP-006"] },
  { id: "DHC-PHR-009", name: "Airport Road Meds", type: "Retail Chemist", location: "Old Airport Road", lastDispensed: "Sep 14, 2026", badge: "GRADE C STOCKIST", linkedDoctors: ["DHC-HCP-007"] },
  { id: "DHC-PHR-010", name: "Electronic City Pharmacy", type: "Retail & Institutional", location: "Electronic City Phase 1", lastDispensed: "Yesterday", badge: "GRADE A STOCKIST", linkedDoctors: ["DHC-HCP-008"] },
  { id: "DHC-PHR-011", name: "HSR Layout Medicals", type: "Retail Chemist", location: "Sector 2, HSR Layout", lastDispensed: "Aug 30, 2026", badge: "GRADE B STOCKIST", linkedDoctors: ["DHC-HCP-009"] },
  { id: "DHC-PHR-012", name: "Koramangala Care", type: "Retail Chemist", location: "5th Block, Koramangala", lastDispensed: "Sep 15, 2026", badge: "GRADE B STOCKIST", linkedDoctors: ["DHC-HCP-010"] },
  // Standalone Chemists (Geography Gaps)
  { id: "DHC-PHR-013", name: "Whitefield Health Pharma", type: "Institutional Supplier", location: "Whitefield Main Road", lastDispensed: "Sep 02, 2026", badge: "GRADE A STOCKIST", linkedDoctors: [] },
  { id: "DHC-PHR-014", name: "Hebbal Drugs", type: "Retail Chemist", location: "Hebbal Junction", lastDispensed: "Sep 11, 2026", badge: "GRADE C STOCKIST", linkedDoctors: [] },
  { id: "DHC-PHR-015", name: "Yelahanka MedPoint", type: "Retail Chemist", location: "Yelahanka New Town", lastDispensed: "Sep 07, 2026", badge: "GRADE B STOCKIST", linkedDoctors: [] }
];

const CATEGORIES = [
  "All", 
  "Cardiology", 
  "Pediatrician", 
  "Gynecologist", 
  "Orthopedics", 
  "General Physician",
  "Neurology"
];

// --- GENERIC SLIDING ROW COMPONENT ---
function EntityRow({ primaryType, primaryId }: { primaryType: "DOCTOR" | "CHEMIST", primaryId: string }) {
  const [slideIdx, setSlideIdx] = useState(0);

  const primaryDoc = primaryType === "DOCTOR" ? DOCTORS.find(d => d.id === primaryId) : null;
  const primaryChem = primaryType === "CHEMIST" ? CHEMISTS.find(c => c.id === primaryId) : null;

  const linkedItems = primaryType === "DOCTOR" 
    ? CHEMISTS.filter(c => primaryDoc?.linkedChemists.includes(c.id))
    : DOCTORS.filter(d => primaryChem?.linkedDoctors.includes(d.id));

  const hasMultiple = linkedItems.length > 1;
  const activeSecondary = linkedItems[slideIdx];

  const handleNext = () => setSlideIdx((prev) => (prev < linkedItems.length - 1 ? prev + 1 : 0));
  const handlePrev = () => setSlideIdx((prev) => (prev > 0 ? prev - 1 : linkedItems.length - 1));

  // Render Doctor Card Layout
  const renderDoctorCard = (doc: typeof DOCTORS[0], isPrimary: boolean) => (
    <div className={cn(
      "flex-1 bg-white border border-slate-200 rounded-[1.25rem] p-6 shadow-sm relative overflow-hidden group hover:shadow-md transition-all",
      !isPrimary && "bg-slate-50/50"
    )}>
      <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-blue-500"></div>
      <div className="flex justify-between items-start mb-6">
        <div className="flex gap-4">
          <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 shrink-0">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-[16px] font-bold text-slate-900 leading-tight mb-0.5">{doc.name}</h3>
            {/* NO GRAY BACKGROUND, PLACED DIRECTLY BELOW NAME */}
            <p className="text-[11px] font-bold text-slate-400 font-mono tracking-widest uppercase mb-1.5 whitespace-nowrap">{doc.id}</p>
            <p className="text-[12px] text-slate-500 font-medium">{doc.specialty} • {doc.hospital}</p>
          </div>
        </div>
        {(!isPrimary && hasMultiple) ? (
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-2 py-1 text-[11px] font-bold text-slate-500 shadow-sm">
            <ChevronLeft onClick={handlePrev} className="w-4 h-4 hover:text-slate-900 cursor-pointer transition-colors" />
            <span className="w-8 text-center">{slideIdx + 1} of {linkedItems.length}</span>
            <ChevronRight onClick={handleNext} className="w-4 h-4 hover:text-slate-900 cursor-pointer transition-colors" />
          </div>
        ) : doc.badge ? (
          <span className="bg-slate-50 border border-slate-200 text-slate-600 px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest shrink-0">
            {doc.badge}
          </span>
        ) : null}
      </div>

      <div className="flex justify-between items-end">
        <div>
          <p className="flex items-center gap-1.5 text-[12px] text-slate-500 font-medium mb-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400" /> {doc.location}
          </p>
        </div>
        <div className="text-right flex flex-col items-end gap-3">
          <p className="text-[12px] font-medium text-slate-500">
            MR: <span className="font-bold text-slate-900">{doc.mr}</span>
          </p>
          {doc.lastVisit && (
            <div className="text-right">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Last Visit</p>
              <p className="text-[13px] font-bold text-slate-900">{doc.lastVisit}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // Render Chemist Card Layout
  const renderChemistCard = (chem: typeof CHEMISTS[0], isPrimary: boolean) => (
    <div className={cn(
      "flex-1 bg-white border border-slate-200 rounded-[1.25rem] p-6 shadow-sm relative overflow-hidden group hover:shadow-md transition-all",
      !isPrimary && "bg-slate-50/50"
    )}>
      <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-amber-500"></div>
      <div className="flex justify-between items-start mb-6">
        <div className="flex gap-4">
          <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100 shrink-0">
            <Store className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-[16px] font-bold text-slate-900 leading-tight mb-0.5">{chem.name}</h3>
            {/* NO GRAY BACKGROUND, PLACED DIRECTLY BELOW NAME */}
            <p className="text-[11px] font-bold text-slate-400 font-mono tracking-widest uppercase mb-1.5 whitespace-nowrap">{chem.id}</p>
            <p className="text-[12px] text-slate-500 font-medium">{chem.type}</p>
          </div>
        </div>

        {(!isPrimary && hasMultiple) ? (
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-2 py-1 text-[11px] font-bold text-slate-500 shadow-sm">
            <ChevronLeft onClick={handlePrev} className="w-4 h-4 hover:text-slate-900 cursor-pointer transition-colors" />
            <span className="w-8 text-center">{slideIdx + 1} of {linkedItems.length}</span>
            <ChevronRight onClick={handleNext} className="w-4 h-4 hover:text-slate-900 cursor-pointer transition-colors" />
          </div>
        ) : chem.badge ? (
          <span className="bg-slate-50 border border-slate-200 text-slate-600 px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest shrink-0">
            {chem.badge}
          </span>
        ) : null}
      </div>

      <div className="flex justify-between items-end">
        <div>
          <p className="flex items-center gap-1.5 text-[12px] text-slate-500 font-medium mb-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400" /> {chem.location}
          </p>
        </div>
        {chem.lastDispensed && (
          <div className="text-right">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Last Dispensed</p>
            <p className="text-[13px] font-bold text-slate-900">{chem.lastDispensed}</p>
          </div>
        )}
      </div>
    </div>
  );

  // Render Standalone Placeholder
  const renderStandaloneCard = () => (
    <div className="flex-1 bg-slate-50/40 border border-dashed border-slate-200 rounded-[1.25rem] p-6 flex flex-col items-center justify-center text-center opacity-80">
      <AlertCircle className="w-8 h-8 text-slate-300 mb-3" />
      <h3 className="text-[14px] font-bold text-slate-700">Geography Gap Detected</h3>
      <p className="text-[12px] text-slate-500 mt-1 max-w-[250px]">
        No linked {primaryType === "DOCTOR" ? "chemists" : "doctors"} were found for this profile.
      </p>
    </div>
  );

  return (
    <div className="flex flex-col lg:flex-row items-stretch gap-4">
      {/* PRIMARY CARD */}
      {primaryType === "DOCTOR" && primaryDoc && renderDoctorCard(primaryDoc, true)}
      {primaryType === "CHEMIST" && primaryChem && renderChemistCard(primaryChem, true)}

      {/* LINKAGE ARROW */}
      <div className="hidden lg:flex items-center justify-center shrink-0 w-8">
        <ChevronRight className="w-5 h-5 text-slate-300" />
      </div>

      {/* SECONDARY CARD OR PLACEHOLDER */}
      {linkedItems.length > 0 ? (
        primaryType === "DOCTOR" ? renderChemistCard(activeSecondary as any, false) : renderDoctorCard(activeSecondary as any, false)
      ) : (
        renderStandaloneCard()
      )}
    </div>
  );
}


// --- MAIN PAGE COMPONENT ---
export default function DirectoryPage() {
  const [activeView, setActiveView] = useState<"DOCTORS" | "CHEMISTS">("DOCTORS");
  const [activeFilter, setActiveFilter] = useState<"LINKED" | "STANDALONE">("LINKED");
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const [isFilterMenuOpen, setIsFilterMenuOpen] = useState(false);
  const [isViewMenuOpen, setIsViewMenuOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<"DOCTOR_ADD" | "CHEMIST_ADD" | "DOCTOR_LIST" | "CHEMIST_LIST" | null>(null);
  const [toastMessage, setToastMessage] = useState("");
  
  const addMenuRef = useRef<HTMLDivElement>(null);
  const filterMenuRef = useRef<HTMLDivElement>(null);
  const viewMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (addMenuRef.current && !addMenuRef.current.contains(event.target as Node)) setIsAddMenuOpen(false);
      if (filterMenuRef.current && !filterMenuRef.current.contains(event.target as Node)) setIsFilterMenuOpen(false);
      if (viewMenuRef.current && !viewMenuRef.current.contains(event.target as Node)) setIsViewMenuOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSubmit = () => {
    setActiveModal(null);
    setToastMessage("Sent to RBM for approval!");
    setTimeout(() => setToastMessage(""), 3500);
  };

  // FILTERING LOGIC
  let unifiedData: { type: "DOCTOR" | "CHEMIST", id: string }[] = [];
  
  if (activeFilter === "LINKED") {
    if (activeView === "DOCTORS") {
      unifiedData = DOCTORS.filter(d => 
        d.linkedChemists.length > 0 &&
        (activeCategory === "All" || d.specialty === activeCategory) &&
        (d.name.toLowerCase().includes(searchQuery.toLowerCase()) || d.id.toLowerCase().includes(searchQuery.toLowerCase()))
      ).map(d => ({ type: "DOCTOR", id: d.id }));
    } else {
      unifiedData = CHEMISTS.filter(c => 
        c.linkedDoctors.length > 0 &&
        (c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.id.toLowerCase().includes(searchQuery.toLowerCase()))
      ).map(c => ({ type: "CHEMIST", id: c.id }));
    }
  } else {
    // For STANDALONE (Geography Gaps) - Show BOTH doctors and chemists
    const sDocs = DOCTORS.filter(d => 
      d.linkedChemists.length === 0 &&
      (activeCategory === "All" || d.specialty === activeCategory) &&
      (d.name.toLowerCase().includes(searchQuery.toLowerCase()) || d.id.toLowerCase().includes(searchQuery.toLowerCase()))
    ).map(d => ({ type: "DOCTOR" as const, id: d.id }));

    const sChems = CHEMISTS.filter(c => 
      c.linkedDoctors.length === 0 &&
      (c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.id.toLowerCase().includes(searchQuery.toLowerCase()))
    ).map(c => ({ type: "CHEMIST" as const, id: c.id }));

    unifiedData = [...sDocs, ...sChems];
  }

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#FDFBF7] font-sans text-slate-800 relative">
      
      {/* HEADER */}
      <div className="px-8 pt-6 pb-4 border-b border-slate-200/60 flex items-center justify-between sticky top-0 bg-[#FDFBF7] z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center border border-amber-100 shrink-0">
            <BookOpen className="text-amber-600 w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#0F172A] tracking-tight">Directory</h1>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">Comprehensive database of medical professionals</p>
          </div>
        </div>
        
        {/* Right Header Actions */}
        <div className="flex items-center gap-4 w-full justify-end">
          
          {/* WIDER SEARCH BAR */}
          <div className="relative w-full max-w-[450px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search directory..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-[13px] font-medium w-full focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all shadow-sm h-[42px]"
            />
          </div>

          {/* VIEW LISTS MODALS TRIGGERS */}
          <div className="relative shrink-0" ref={viewMenuRef}>
            <button 
              onClick={() => setIsViewMenuOpen(!isViewMenuOpen)}
              className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2.5 rounded-lg text-[13px] font-bold shadow-sm hover:bg-slate-50 transition-colors h-[42px]"
            >
              <List className="w-4 h-4" /> View Lists
            </button>
            {isViewMenuOpen && (
              <div className="absolute right-0 top-12 w-48 bg-white border border-slate-200 shadow-xl rounded-xl py-1 z-50 animate-in fade-in zoom-in-95">
                <button onClick={() => { setActiveModal("DOCTOR_LIST"); setIsViewMenuOpen(false); }} className="w-full text-left px-4 py-2.5 text-[13px] font-bold hover:bg-slate-50 text-slate-700 flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-blue-500" /> Doctors List
                </button>
                <button onClick={() => { setActiveModal("CHEMIST_LIST"); setIsViewMenuOpen(false); }} className="w-full text-left px-4 py-2.5 text-[13px] font-bold hover:bg-slate-50 text-slate-700 flex items-center gap-2">
                  <Store className="w-4 h-4 text-amber-500" /> Chemists List
                </button>
              </div>
            )}
          </div>
          
          {/* ADD CONTACT DROPDOWN */}
          <div className="relative shrink-0" ref={addMenuRef}>
            <button 
              onClick={() => setIsAddMenuOpen(!isAddMenuOpen)}
              className="flex items-center gap-2 bg-[#0F172A] text-white px-5 py-2.5 rounded-lg text-[13px] font-bold shadow-sm hover:bg-slate-800 transition-colors h-[42px]"
            >
              <Plus className="w-4 h-4" /> Add Doctor / Chemist
            </button>
            {isAddMenuOpen && (
              <div className="absolute right-0 top-12 w-52 bg-white border border-slate-200 shadow-xl rounded-xl py-1 z-50 animate-in fade-in zoom-in-95">
                <button onClick={() => { setActiveModal("DOCTOR_ADD"); setIsAddMenuOpen(false); }} className="w-full text-left px-4 py-2.5 text-[13px] font-bold hover:bg-slate-50 text-slate-700 flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-blue-500" /> Add New Doctor
                </button>
                <button onClick={() => { setActiveModal("CHEMIST_ADD"); setIsAddMenuOpen(false); }} className="w-full text-left px-4 py-2.5 text-[13px] font-bold hover:bg-slate-50 text-slate-700 flex items-center gap-2">
                  <Store className="w-4 h-4 text-amber-500" /> Add New Chemist
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* CONTENT BODY */}
      <div className="flex-1 overflow-auto p-8 max-w-7xl mx-auto w-full">

        {/* TOOLBAR: CATEGORIES & GAP TOGGLES */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          
          {/* Left: Categories (Only visible for Linked view or when viewing docs) */}
          <div className="flex-1">
            <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar pb-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    "px-5 py-2 rounded-full text-[13px] font-bold whitespace-nowrap transition-colors border",
                    activeCategory === cat 
                      ? "bg-[#0F172A] border-[#0F172A] text-white shadow-sm" 
                      : "bg-white border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Custom Dark Dropdown for Linked vs Gaps */}
          <div className="relative shrink-0 pb-1" ref={filterMenuRef}>
            <button 
              onClick={() => setIsFilterMenuOpen(!isFilterMenuOpen)}
              className="flex items-center gap-2.5 bg-[#222222] border border-[#333333] text-white px-4 py-2 rounded-md text-[13px] font-medium shadow-md transition-colors hover:bg-[#1a1a1a]"
            >
              {activeFilter === "LINKED" ? <Link2 className="w-4 h-4 text-emerald-400" /> : <Map className="w-4 h-4 text-blue-400" />}
              {activeFilter === "LINKED" ? "linked partner" : "geography gap"}
            </button>

            {isFilterMenuOpen && (
              <div className="absolute right-0 top-12 w-48 bg-[#222222] border border-[#333333] shadow-xl rounded-md flex flex-col overflow-hidden z-50 animate-in fade-in zoom-in-95">
                <button 
                  onClick={() => { setActiveFilter("LINKED"); setIsFilterMenuOpen(false); }}
                  className="text-left px-4 py-3 text-[13px] font-medium text-white hover:bg-[#333333] flex items-center gap-2.5 border-b border-[#333333] transition-colors"
                >
                  <Link2 className="w-4 h-4 text-emerald-400" /> linked partner
                </button>
                <button 
                  onClick={() => { setActiveFilter("STANDALONE"); setIsFilterMenuOpen(false); }}
                  className="text-left px-4 py-3 text-[13px] font-medium text-white hover:bg-[#333333] flex items-center gap-2.5 transition-colors"
                >
                  <Map className="w-4 h-4 text-blue-400" /> geography gap
                </button>
              </div>
            )}
          </div>
        </div>

        {/* DATA GRID */}
        <div className="space-y-6 pb-12 mt-2">
          {unifiedData.map((item) => (
            <EntityRow key={item.id} primaryType={item.type} primaryId={item.id} />
          ))}
          
          {unifiedData.length === 0 && (
            <div className="py-24 text-center bg-white border border-slate-200 rounded-[1.5rem] shadow-sm">
              <Search className="w-12 h-12 text-slate-200 mx-auto mb-4" />
              <h3 className="text-[16px] font-bold text-slate-700">No matching records found</h3>
              <p className="text-[13px] text-slate-500 mt-1 max-w-md mx-auto">
                Try adjusting your search criteria, clearing the active category, or toggling between Linked Partners and Geography Gaps.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ========================================== */}
      {/* 🔴 MODALS */}
      {/* ========================================== */}

      {/* 1. DOCTORS LIST MODAL */}
      {activeModal === "DOCTOR_LIST" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-[1.5rem] w-full max-w-5xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="px-8 py-5 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center border border-blue-100">
                  <Stethoscope className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Master Doctors List</h2>
                  <p className="text-[12px] text-slate-500 font-medium">Overview of all registered doctors.</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="bg-blue-50 border border-blue-200 text-blue-700 px-3 py-1 rounded-full text-[12px] font-bold shadow-sm">
                  Total Doctors: {DOCTORS.length}
                </span>
                <button onClick={() => setActiveModal(null)} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-6 bg-slate-50/50">
              <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-50/80 border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                    <tr>
                      <th className="py-4 px-6 w-[30%]">Doctor & Specialty</th>
                      <th className="py-4 px-6 w-[20%]">Micro Area</th>
                      <th className="py-4 px-6 w-[20%]">Assigned MR</th>
                      <th className="py-4 px-6 w-[30%]">Connected Chemists</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {DOCTORS.map((doc) => (
                      <tr key={doc.id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="py-4 px-6">
                          <p className="text-[14px] font-bold text-slate-900">{doc.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">{doc.id}</span>
                            <span className="text-[11px] font-medium text-slate-500">{doc.specialty}</span>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-[13px] font-medium text-slate-700">{doc.location}</td>
                        <td className="py-4 px-6 text-[13px] font-bold text-slate-900">{doc.mr}</td>
                        <td className="py-4 px-6">
                          {doc.linkedChemists.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5">
                              {doc.linkedChemists.map(chemId => {
                                const chem = CHEMISTS.find(c => c.id === chemId);
                                return chem ? (
                                  <span key={chem.id} className="inline-flex items-center gap-1 bg-amber-50 border border-amber-100 text-amber-700 text-[11px] font-bold px-2 py-1 rounded">
                                    <Store className="w-3 h-3" /> {chem.name.substring(0, 15)}...
                                  </span>
                                ) : null;
                              })}
                            </div>
                          ) : (
                            <span className="text-[11px] font-medium text-slate-400 italic">No chemists linked</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. CHEMISTS LIST MODAL */}
      {activeModal === "CHEMIST_LIST" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-[1.5rem] w-full max-w-5xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="px-8 py-5 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center border border-amber-100">
                  <Store className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Master Chemists List</h2>
                  <p className="text-[12px] text-slate-500 font-medium">Overview of all registered pharmacies and stockists.</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="bg-amber-50 border border-amber-200 text-amber-700 px-3 py-1 rounded-full text-[12px] font-bold shadow-sm">
                  Total Chemists: {CHEMISTS.length}
                </span>
                <button onClick={() => setActiveModal(null)} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-6 bg-slate-50/50">
              <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-50/80 border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                    <tr>
                      <th className="py-4 px-6 w-[35%]">Chemist & Type</th>
                      <th className="py-4 px-6 w-[25%]">Micro Area</th>
                      <th className="py-4 px-6 w-[40%]">Connected Doctors</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {CHEMISTS.map((chem) => (
                      <tr key={chem.id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="py-4 px-6">
                          <p className="text-[14px] font-bold text-slate-900">{chem.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">{chem.id}</span>
                            <span className="text-[11px] font-medium text-slate-500">{chem.type}</span>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-[13px] font-medium text-slate-700">{chem.location}</td>
                        <td className="py-4 px-6">
                          {chem.linkedDoctors.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5">
                              {chem.linkedDoctors.map(docId => {
                                const doc = DOCTORS.find(d => d.id === docId);
                                return doc ? (
                                  <span key={doc.id} className="inline-flex items-center gap-1 bg-blue-50 border border-blue-100 text-blue-700 text-[11px] font-bold px-2 py-1 rounded">
                                    <Stethoscope className="w-3 h-3" /> {doc.name}
                                  </span>
                                ) : null;
                              })}
                            </div>
                          ) : (
                            <span className="text-[11px] font-medium text-slate-400 italic">No doctors linked</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. ADD DOCTOR MODAL */}
      {activeModal === "DOCTOR_ADD" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-[1.5rem] w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="px-8 py-5 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center border border-blue-100">
                  <UserPlus className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Add New Doctor</h2>
                  <p className="text-[12px] text-slate-500 font-medium">Create a new professional profile.</p>
                </div>
              </div>
              <button onClick={() => setActiveModal(null)} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-8 overflow-y-auto custom-scrollbar bg-slate-50/50 flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">First Name</label>
                  <input type="text" placeholder="e.g. Sarah" className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-[13px] font-medium outline-none focus:border-blue-500 shadow-sm" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Last Name</label>
                  <input type="text" placeholder="e.g. Wilson" className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-[13px] font-medium outline-none focus:border-blue-500 shadow-sm" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Date of Birth</label>
                  <input type="date" className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-[13px] font-medium outline-none focus:border-blue-500 shadow-sm text-slate-600" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Specialization</label>
                  <select className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-[13px] font-medium outline-none focus:border-blue-500 shadow-sm cursor-pointer">
                    <option>Select specialization...</option>
                    <option>Cardiology</option>
                    <option>Pediatrics</option>
                    <option>Orthopedics</option>
                    <option>Neurology</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Qualification</label>
                  <input type="text" placeholder="e.g. MBBS, MD" className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-[13px] font-medium outline-none focus:border-blue-500 shadow-sm" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Email Address</label>
                  <input type="email" placeholder="doctor@clinic.com" className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-[13px] font-medium outline-none focus:border-blue-500 shadow-sm" />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">First Meet Anniversary</label>
                  <input type="date" className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-[13px] font-medium outline-none focus:border-blue-500 shadow-sm text-slate-600" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Wedding Anniversary</label>
                  <input type="date" className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-[13px] font-medium outline-none focus:border-blue-500 shadow-sm text-slate-600" />
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Hospital / Clinic Name</label>
                  <input type="text" placeholder="e.g. Apollo Hospital" className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-[13px] font-medium outline-none focus:border-blue-500 shadow-sm" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">City</label>
                  <input type="text" placeholder="e.g. Bengaluru" className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-[13px] font-medium outline-none focus:border-blue-500 shadow-sm" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Micro Area</label>
                  <input type="text" placeholder="e.g. Jayanagar 4th Block" className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-[13px] font-medium outline-none focus:border-blue-500 shadow-sm" />
                </div>
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Connected / Geographed Chemist</label>
                  <select className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-[13px] font-medium outline-none focus:border-blue-500 shadow-sm cursor-pointer">
                    <option>Select a chemist to link...</option>
                    <option>Apollo Pharmacy — 11th Main</option>
                    <option>Trust Chemists & Druggists</option>
                  </select>
                </div>
                
                <div className="space-y-1.5 md:col-span-2 mt-2">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Location Verification</label>
                  <button className="w-full flex items-center justify-center gap-2 py-3 bg-blue-50 border border-dashed border-blue-300 text-blue-600 rounded-xl text-[13px] font-bold hover:bg-blue-100 transition">
                    <Crosshair className="w-4 h-4" /> Get Current Location for Geo Tag
                  </button>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-slate-100 bg-white flex justify-end gap-3">
              <button onClick={() => setActiveModal(null)} className="px-5 py-2.5 border border-slate-200 rounded-xl text-[13px] font-bold text-slate-600 hover:bg-slate-50 transition">
                Cancel
              </button>
              <button onClick={handleSubmit} className="px-6 py-2.5 bg-[#0F172A] hover:bg-slate-800 text-white rounded-xl text-[13px] font-bold shadow-sm transition">
                Send to RBM
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. ADD CHEMIST MODAL */}
      {activeModal === "CHEMIST_ADD" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-[1.5rem] w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="px-8 py-5 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center border border-amber-100">
                  <Store className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Add New Chemist</h2>
                  <p className="text-[12px] text-slate-500 font-medium">Register a new pharmacy or stockist.</p>
                </div>
              </div>
              <button onClick={() => setActiveModal(null)} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-8 overflow-y-auto custom-scrollbar bg-slate-50/50 flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Shop / Business Name</label>
                  <input type="text" placeholder="e.g. Apollo Pharmacy" className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-[13px] font-medium outline-none focus:border-amber-500 shadow-sm" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Owner / Chemist Name</label>
                  <input type="text" placeholder="e.g. Ramesh Kumar" className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-[13px] font-medium outline-none focus:border-amber-500 shadow-sm" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Mobile Number</label>
                  <input type="tel" placeholder="+91 XXX XXX XXXX" className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-[13px] font-medium outline-none focus:border-amber-500 shadow-sm" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Chemist Class</label>
                  <select className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-[13px] font-medium outline-none focus:border-amber-500 shadow-sm cursor-pointer">
                    <option>Select class...</option>
                    <option>Class A (High Volume)</option>
                    <option>Class B</option>
                    <option>Class C</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Stockist (Yes/No)</label>
                  <select className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-[13px] font-medium outline-none focus:border-amber-500 shadow-sm cursor-pointer">
                    <option>No, Retail Only</option>
                    <option>Yes, Stockist</option>
                    <option>Retail & Institutional</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">City</label>
                  <input type="text" placeholder="e.g. Bengaluru" className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-[13px] font-medium outline-none focus:border-amber-500 shadow-sm" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Micro Area</label>
                  <input type="text" placeholder="e.g. Indiranagar" className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-[13px] font-medium outline-none focus:border-amber-500 shadow-sm" />
                </div>
                
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Connected / Geographed Doctor</label>
                  <select className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-[13px] font-medium outline-none focus:border-amber-500 shadow-sm cursor-pointer">
                    <option>Select a doctor to link...</option>
                    <option>Dr. Sarah Wilson</option>
                    <option>Dr. Rajesh Rao</option>
                  </select>
                </div>
                
                <div className="space-y-1.5 md:col-span-2 mt-2">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Location Verification</label>
                  <button className="w-full flex items-center justify-center gap-2 py-3 bg-amber-50 border border-dashed border-amber-300 text-amber-600 rounded-xl text-[13px] font-bold hover:bg-amber-100 transition">
                    <Crosshair className="w-4 h-4" /> Get Current Location for Geo Tag
                  </button>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-slate-100 bg-white flex justify-end gap-3">
              <button onClick={() => setActiveModal(null)} className="px-5 py-2.5 border border-slate-200 rounded-xl text-[13px] font-bold text-slate-600 hover:bg-slate-50 transition">
                Cancel
              </button>
              <button onClick={handleSubmit} className="px-6 py-2.5 bg-[#0F172A] hover:bg-slate-800 text-white rounded-xl text-[13px] font-bold shadow-sm transition">
                Send to RBM
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-[#0F172A] text-white px-6 py-3.5 rounded-xl shadow-2xl font-bold text-[13px] animate-in slide-in-from-bottom-5 z-50 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" /> {toastMessage}
        </div>
      )}

    </div>
  );
}