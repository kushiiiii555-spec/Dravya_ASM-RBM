"use client";

import { useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  MapPin,
  CalendarDays,
  X,
  Plus,
  Stethoscope,
  Map,
  Copy,
  Search,
  CalendarOff,
  Filter
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";

// Expanded Team Roster Data with Region Tags
const mrList = [
  { id: "MR-01", name: "Meera V.", territory: "BLR 04 - Jayanagar", region: "BLR-SOUTH", initials: "ME" },
  { id: "MR-02", name: "Rajesh K.", territory: "BLR 07 - Indiranagar", region: "BLR-EAST", initials: "RA" },
  { id: "MR-03", name: "Rahul.", territory: "BLR 08 - Whitefield", region: "BLR-EAST", initials: "RA" },
  { id: "MR-04", name: "Pavan Kumar K.", territory: "BLR 02 - Malleshwaram", region: "BLR-NORTH", initials: "PA" },
  { id: "MR-05", name: "Ananya S.", territory: "BLR 05 - Koramangala", region: "BLR-SOUTH", initials: "AN" },
  { id: "MR-06", name: "Sneha Reddy", territory: "BLR 09 - JP Nagar", region: "BLR-SOUTH", initials: "SN" },
  { id: "MR-07", name: "Vikram Singh", territory: "BLR 11 - Rajajinagar", region: "BLR-WEST", initials: "VI" },
  { id: "MR-08", name: "Anita Desai", territory: "BLR 14 - Hebbal", region: "BLR-NORTH", initials: "AN" },
  { id: "MR-09", name: "Sunil Patil", territory: "BLR 18 - Yelahanka", region: "BLR-NORTH", initials: "SU" },
  { id: "MR-10", name: "Vivek Sharma", territory: "BLR 22 - Banashankari", region: "BLR-SOUTH", initials: "VI" },
  { id: "MR-11", name: "Kavita Iyer", territory: "BLR 12 - Marathahalli", region: "BLR-EAST", initials: "KA" },
  { id: "MR-12", name: "Rohan Gupta", territory: "BLR 16 - Vijayanagar", region: "BLR-WEST", initials: "RO" },
  { id: "MR-13", name: "Pooja Hegde", territory: "BLR 21 - Basaveshwaranagar", region: "BLR-WEST", initials: "PO" },
  { id: "MR-14", name: "Aditi M.", territory: "BLR 04 - Jayanagar", region: "BLR-SOUTH", initials: "AD" },
  { id: "MR-15", name: "Karthik N.", territory: "BLR 07 - Indiranagar", region: "BLR-EAST", initials: "KA" },
  { id: "MR-16", name: "Sanjay R.", territory: "BLR 08 - Whitefield", region: "BLR-EAST", initials: "SA" },
  { id: "MR-17", name: "Neha P.", territory: "BLR 02 - Malleshwaram", region: "BLR-NORTH", initials: "NE" },
  { id: "MR-18", name: "Manoj T.", territory: "BLR 05 - Koramangala", region: "BLR-SOUTH", initials: "MA" },
  { id: "MR-19", name: "Deepa C.", territory: "BLR 09 - JP Nagar", region: "BLR-SOUTH", initials: "DE" },
  { id: "MR-20", name: "Amit B.", territory: "BLR 11 - Rajajinagar", region: "BLR-WEST", initials: "AM" },
];

// Expanded Doctor Database for Dropdowns and Details View
const doctorList = [
  { id: "DOC-101", name: "Dr. Sarah Wilson", spec: "Cardiologist", display: "Dr. Sarah Wilson (Cardio)" },
  { id: "DOC-102", name: "Dr. Ramesh Nair", spec: "Pediatrician", display: "Dr. Ramesh Nair (Pediatrics)" },
  { id: "DOC-103", name: "Dr. Arpan Mehta", spec: "General Physician", display: "Dr. Arpan Mehta (Physician)" },
  { id: "DOC-104", name: "Dr. Priya Deshmukh", spec: "Diabetologist", display: "Dr. Priya Deshmukh (Diabetology)" },
  { id: "DOC-105", name: "Dr. Anand Rao", spec: "Orthopedist", display: "Dr. Anand Rao (Ortho)" },
  { id: "DOC-106", name: "Dr. Kiran Kumar", spec: "Neurologist", display: "Dr. Kiran Kumar (Neuro)" },
  { id: "DOC-107", name: "Dr. Sneha Reddy", spec: "Gynecologist", display: "Dr. Sneha Reddy (OBGYN)" },
  { id: "DOC-108", name: "Dr. Vikram Singh", spec: "Dermatologist", display: "Dr. Vikram Singh (Derm)" },
  { id: "DOC-109", name: "Dr. Anita Desai", spec: "Endocrinologist", display: "Dr. Anita Desai (Endo)" },
  { id: "DOC-110", name: "Dr. Rajeshwari M.", spec: "Pediatrician", display: "Dr. Rajeshwari M. (Pediatrics)" },
  { id: "DOC-111", name: "Dr. Sunil Patil", spec: "Orthopedist", display: "Dr. Sunil Patil (Ortho)" },
  { id: "DOC-112", name: "Dr. Vivek Sharma", spec: "Cardiologist", display: "Dr. Vivek Sharma (Cardio)" },
  { id: "DOC-113", name: "Dr. Kavita Iyer", spec: "General Physician", display: "Dr. Kavita Iyer (Physician)" },
  { id: "DOC-114", name: "Dr. Rohan Gupta", spec: "ENT Specialist", display: "Dr. Rohan Gupta (ENT)" },
  { id: "DOC-115", name: "Dr. Pooja Hegde", spec: "Ophthalmologist", display: "Dr. Pooja Hegde (Eye)" },
  { id: "PHA-201", name: "Apollo Pharmacy", spec: "Chemist", display: "Apollo Pharmacy (Chemist)" },
  { id: "PHA-202", name: "MedPlus Main", spec: "Chemist", display: "MedPlus Main (Chemist)" },
  { id: "PHA-203", name: "Wellness Forever", spec: "Chemist", display: "Wellness Forever (Chemist)" },
  { id: "PHA-204", name: "Frank Ross Pharmacy", spec: "Chemist", display: "Frank Ross Pharmacy (Chemist)" }
];

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export default function RoutePlanningPage() {
  // MR Directory States
  const [mrSearchTerm, setMrSearchTerm] = useState("");
  const [mrRegionFilter, setMrRegionFilter] = useState("All");

  const [selectedMR, setSelectedMR] = useState<typeof mrList[0] | null>(null);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  
  // Weekly Navigation State 
  const [weekStart, setWeekStart] = useState(new Date(2026, 7, 31)); 
  const [miniCalMonth, setMiniCalMonth] = useState(new Date(2026, 8, 1));

  // Store the planned visits: Key = "MR_ID-YYYY-MM-DD", Value = Array of "Doctor IDs" (or ["SYS-LEAVE"])
  const [visitPlans, setVisitPlans] = useState<Record<string, string[]>>({});
  
  // Modal states for Multi-Select
  const [editingDayKey, setEditingDayKey] = useState<string | null>(null);
  const [selectedDocsForDay, setSelectedDocsForDay] = useState<string[]>([]);
  const [directorySearch, setDirectorySearch] = useState("");

  useEffect(() => {
    setMiniCalMonth(new Date(weekStart.getFullYear(), weekStart.getMonth(), 1));
  }, [weekStart]);

  const handlePrevWeek = () => {
    const newDate = new Date(weekStart);
    newDate.setDate(newDate.getDate() - 7);
    setWeekStart(newDate);
  };

  const handleNextWeek = () => {
    const newDate = new Date(weekStart);
    newDate.setDate(newDate.getDate() + 7);
    setWeekStart(newDate);
  };

  const handleToday = () => {
    setWeekStart(new Date(2026, 7, 31));
  };

  const handleMiniCalPrevMonth = () => {
    setMiniCalMonth(new Date(miniCalMonth.getFullYear(), miniCalMonth.getMonth() - 1, 1));
  };

  const handleMiniCalNextMonth = () => {
    setMiniCalMonth(new Date(miniCalMonth.getFullYear(), miniCalMonth.getMonth() + 1, 1));
  };

  const handleMiniCalDayClick = (clickedDate: Date) => {
    const dayOfWeek = clickedDate.getDay();
    const diff = clickedDate.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); 
    const newWeekStart = new Date(clickedDate);
    newWeekStart.setDate(diff);
    setWeekStart(newWeekStart);
  };

  const handleCopyPreviousWeek = () => {
    if (!selectedMR) return;
    const newPlans = { ...visitPlans };
    let copiedCount = 0;

    for (let i = 0; i < 6; i++) { 
      const currDate = new Date(weekStart);
      currDate.setDate(currDate.getDate() + i);
      const currDateStr = currDate.toISOString().split('T')[0];

      const prevDate = new Date(weekStart);
      prevDate.setDate(prevDate.getDate() - 7 + i);
      const prevDateStr = prevDate.toISOString().split('T')[0];

      const prevKey = `${selectedMR.id}-${prevDateStr}`;
      const currKey = `${selectedMR.id}-${currDateStr}`;
      
      if (visitPlans[prevKey] && visitPlans[prevKey].length > 0) {
        newPlans[currKey] = [...visitPlans[prevKey]];
        copiedCount += visitPlans[prevKey].length;
      }
    }

    if (copiedCount > 0) {
      setVisitPlans(newPlans);
      alert(`Successfully copied ${copiedCount} visits from the previous week!`);
    } else {
      alert("No visits found in the previous week to copy.");
    }
  };

  // Generate the 6 days (Mon - Sat)
  const weekDays = Array.from({ length: 6 }).map((_, i) => {
    const date = new Date(weekStart);
    date.setDate(date.getDate() + i);
    const isToday = date.toDateString() === new Date(2026, 8, 3).toDateString(); // Sep 3, 2026 mock
    return {
      dateObj: date,
      dayNum: date.getDate().toString().padStart(2, '0'),
      dayName: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][date.getDay()],
      dateString: date.toISOString().split('T')[0],
      isToday
    };
  });

  const isPlanComplete = selectedMR ? weekDays.every((day) => {
    const key = `${selectedMR.id}-${day.dateString}`;
    return visitPlans[key] && visitPlans[key].length > 0;
  }) : false;

  const generateMiniCalendarGrid = () => {
    const year = miniCalMonth.getFullYear();
    const month = miniCalMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const cells = [];
    for (let i = firstDay - 1; i >= 0; i--) {
      cells.push(new Date(year, month - 1, daysInPrevMonth - i));
    }
    for (let i = 1; i <= daysInMonth; i++) {
      cells.push(new Date(year, month, i));
    }
    const remaining = 42 - cells.length; 
    for (let i = 1; i <= remaining; i++) {
      cells.push(new Date(year, month + 1, i));
    }
    return cells;
  };

  const miniCalendarCells = generateMiniCalendarGrid();
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 5); 

  const startMonth = MONTHS[weekStart.getMonth()];
  const endMonth = MONTHS[weekEnd.getMonth()];
  const headerTitle = startMonth === endMonth 
    ? `${weekStart.getFullYear()} ${startMonth}, ${weekStart.getDate().toString().padStart(2, '0')} – ${weekEnd.getDate().toString().padStart(2, '0')}`
    : `${weekStart.getFullYear()} ${startMonth} ${weekStart.getDate().toString().padStart(2, '0')} – ${endMonth} ${weekEnd.getDate().toString().padStart(2, '0')}`;

  const openMRCalendar = (mr: typeof mrList[0]) => {
    setSelectedMR(mr);
    setIsCalendarOpen(true);
  };

  const closeCalendar = () => {
    setIsCalendarOpen(false);
    setEditingDayKey(null);
  };

  const openDirectoryForDay = (dateStr: string) => {
    if (!selectedMR) return;
    const key = `${selectedMR.id}-${dateStr}`;
    setEditingDayKey(key);
    setSelectedDocsForDay((visitPlans[key] || []).filter(id => id !== "SYS-LEAVE"));
    setDirectorySearch("");
  };

  const toggleDoctorSelection = (docId: string) => {
    setSelectedDocsForDay(prev => 
      prev.includes(docId) 
        ? prev.filter(id => id !== docId) 
        : [...prev, docId]
    );
  };

  const saveDayAssignments = () => {
    if (editingDayKey) {
      setVisitPlans(prev => ({ ...prev, [editingDayKey]: selectedDocsForDay }));
    }
    setEditingDayKey(null);
  };

  const markDayAsLeave = () => {
    if (editingDayKey) {
      setVisitPlans(prev => ({ ...prev, [editingDayKey]: ["SYS-LEAVE"] }));
    }
    setEditingDayKey(null);
  };

  const removeDoctorFromDay = (key: string, docId: string) => {
    setVisitPlans(prev => ({
      ...prev,
      [key]: (prev[key] || []).filter(id => id !== docId)
    }));
  };

  // Directory Filters
  const filteredMRs = mrList.filter(mr => {
    const matchesSearch = mr.name.toLowerCase().includes(mrSearchTerm.toLowerCase()) || 
                          mr.territory.toLowerCase().includes(mrSearchTerm.toLowerCase());
    const matchesRegion = mrRegionFilter === "All" || mr.region === mrRegionFilter;
    return matchesSearch && matchesRegion;
  });

  const filteredDoctorList = doctorList.filter(doc => 
    doc.name.toLowerCase().includes(directorySearch.toLowerCase()) || 
    doc.spec.toLowerCase().includes(directorySearch.toLowerCase()) ||
    doc.id.toLowerCase().includes(directorySearch.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#FDFBF7]">
      {/* Top Dashboard Header */}
      <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <Map className="w-5 h-5 text-amber-500" />
          <div>
            <h1 className="text-base font-bold text-slate-900">Route Planning & Beat Allocation</h1>
            <p className="text-xs text-slate-500">Map out daily doctor visits and territory coverage</p>
          </div>
        </div>
      </header>

      {/* Main MR Selection Screen */}
      <div className="p-8 max-w-6xl mx-auto w-full">
        
        {/* Title & Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            Select Representative
          </h2>
          
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input 
                placeholder="Search MR or Area..." 
                value={mrSearchTerm}
                onChange={(e) => setMrSearchTerm(e.target.value)}
                className="pl-9 bg-white border-slate-200 focus:ring-amber-500 h-10 shadow-sm"
              />
            </div>
            
            <div className="relative w-full sm:w-48">
              <Filter className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 z-10" />
              <select 
                value={mrRegionFilter}
                onChange={(e) => setMrRegionFilter(e.target.value)}
                className="w-full pl-9 pr-9 h-10 bg-white border border-slate-200 text-sm font-semibold text-slate-700 rounded-lg focus:ring-amber-500 outline-none cursor-pointer shadow-sm appearance-none uppercase"
              >
                <option value="All">ALL AREAS</option>
                <option value="BLR-NORTH">BLR-NORTH</option>
                <option value="BLR-SOUTH">BLR-SOUTH</option>
                <option value="BLR-EAST">BLR-EAST</option>
                <option value="BLR-WEST">BLR-WEST</option>
              </select>
              {/* Dropdown Chevron explicitly added */}
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>
        
        {/* 3-Column MR Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMRs.length > 0 ? (
            filteredMRs.map((mr) => (
              <Card 
                key={mr.id} 
                onClick={() => openMRCalendar(mr)}
                className="bg-white border-slate-200 shadow-sm rounded-2xl hover:shadow-md hover:border-amber-400 hover:ring-2 hover:ring-amber-400/20 transition cursor-pointer group"
              >
                <CardContent className="p-5 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-slate-50 border border-slate-100 text-slate-600 flex items-center justify-center font-bold text-sm group-hover:bg-amber-50 group-hover:text-amber-700 group-hover:border-amber-200 transition-colors shrink-0">
                    {mr.initials}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 group-hover:text-amber-900 transition-colors truncate">
                      {mr.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                      <MapPin className="w-3 h-3 shrink-0" /> <span className="truncate">{mr.territory}</span>
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="col-span-1 md:col-span-2 lg:col-span-3 py-12 text-center border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50">
              <p className="text-slate-500 font-medium">No representatives found matching your search.</p>
            </div>
          )}
        </div>
      </div>

      {/* Floating Calendar Page Modal */}
      {isCalendarOpen && selectedMR && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 lg:p-6">
          <div className="bg-white w-full h-full max-w-[1400px] max-h-[900px] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            
            {/* Calendar Header */}
            <div className="h-16 border-b border-slate-200 flex items-center justify-between px-6 bg-white shrink-0">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 border-r border-slate-200 pr-4">
                  <CalendarDays className="w-5 h-5 text-amber-500" />
                  <h2 className="text-sm font-bold text-slate-900">Plan for a week — {selectedMR.name}</h2>
                </div>
                
                {/* Navigation Tools */}
                <div className="flex items-center gap-3">
                  <Button variant="outline" size="sm" onClick={handleToday} className="h-8 text-xs font-bold">
                    Today
                  </Button>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" onClick={handlePrevWeek} className="h-8 w-8 text-slate-500 hover:text-amber-600">
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={handleNextWeek} className="h-8 w-8 text-slate-500 hover:text-amber-600">
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 ml-2 tracking-wide">
                    {headerTitle}
                  </h3>
                </div>
              </div>
              
              <Button variant="ghost" size="icon" onClick={closeCalendar} className="text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-full">
                <X className="w-5 h-5" />
              </Button>
            </div>

            {/* Calendar Body Area */}
            <div className="flex-1 flex overflow-hidden bg-white">
              
              {/* Left Side: Mini Calendar */}
              <div className="hidden lg:flex w-72 border-r border-slate-200 flex-col p-6 bg-slate-50/50 shrink-0">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-sm font-bold text-slate-900">
                    {miniCalMonth.getFullYear()} {MONTHS[miniCalMonth.getMonth()]}
                  </h4>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={handleMiniCalPrevMonth} className="h-6 w-6 text-slate-400 hover:text-amber-600">
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={handleMiniCalNextMonth} className="h-6 w-6 text-slate-400 hover:text-amber-600">
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                
                {/* Mini Calendar Grid */}
                <div className="grid grid-cols-7 gap-y-2 text-center text-xs relative">
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => <div key={d} className="font-bold text-slate-400 pb-2">{d}</div>)}
                  
                  {miniCalendarCells.map((date, i) => {
                    const isCurrentMonth = date.getMonth() === miniCalMonth.getMonth();
                    const isToday = date.toDateString() === new Date(2026, 8, 3).toDateString();
                    const isSelectedWeek = date >= weekStart && date <= weekEnd;
                    const isSunday = date.getDay() === 0;

                    return (
                      <div 
                        key={i} 
                        onClick={() => handleMiniCalDayClick(date)}
                        className={`w-8 h-8 flex items-center justify-center rounded-full mx-auto font-medium cursor-pointer transition-colors relative z-10 ${
                          isSunday ? 'text-slate-300/60' : 
                          isToday && isSelectedWeek ? 'bg-amber-500 text-white font-bold shadow-sm' : 
                          isToday ? 'border border-amber-500 text-amber-600 font-bold' :
                          isSelectedWeek ? 'bg-amber-100 text-amber-900 font-bold' : 
                          isCurrentMonth ? 'text-slate-700 hover:bg-slate-200' : 
                          'text-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {date.getDate()}
                      </div>
                    )
                  })}
                </div>
                
                <div className="mt-auto flex flex-col gap-3 pt-6 border-t border-slate-200">
                  <Button 
                    variant="outline" 
                    onClick={handleCopyPreviousWeek}
                    className="w-full text-slate-700 font-bold bg-white border-slate-200 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200 shadow-sm gap-2"
                  >
                    <Copy className="w-4 h-4" /> Copy Prev Week Plan
                  </Button>

                  {/* Submission Validation Container */}
                  <div className="flex flex-col gap-1.5">
                    <Button 
                      className={`w-full font-bold shadow-sm transition-colors ${
                        isPlanComplete 
                          ? "bg-amber-500 hover:bg-amber-600 text-slate-900" 
                          : "bg-slate-200 text-slate-400 cursor-not-allowed"
                      }`}
                      disabled={!isPlanComplete}
                      onClick={() => alert("Successfully submitted plan!")}
                    >
                      Submit Weekly Plan
                    </Button>
                    {!isPlanComplete && (
                      <span className="text-[10px] text-slate-400 text-center font-medium px-2 leading-tight">
                        Assign at least one visit or leave for every day (Mon-Sat) to submit.
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Side: Main Vertical Lists */}
              <div className="flex-1 flex overflow-hidden bg-slate-50/30">
                <div className="flex w-full overflow-hidden">
                  
                  {/* 6 Days Columns (Mon - Sat) */}
                  {weekDays.map((day) => {
                    const dayKey = `${selectedMR.id}-${day.dateString}`;
                    const assignedDocs = visitPlans[dayKey] || [];

                    return (
                      <div key={day.dateString} className="flex-1 min-w-0 flex flex-col border-r border-slate-200 last:border-0 relative bg-white">
                        
                        {/* Column Header */}
                        <div className="h-20 border-b border-slate-200 flex flex-col items-center justify-center bg-white sticky top-0 z-10 shadow-sm">
                          <span className={`text-[11px] font-bold uppercase tracking-wider ${day.isToday ? 'text-amber-600' : 'text-slate-500'}`}>
                            {day.dayName}
                          </span>
                          <span className={`text-xl mt-0.5 font-bold flex items-center justify-center w-8 h-8 rounded-full ${
                            day.isToday ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-800'
                          }`}>
                            {day.dayNum}
                          </span>
                        </div>

                        {/* Daily Doctors List */}
                        <div className="flex-1 overflow-y-auto p-2 sm:p-3 space-y-3 bg-slate-50/30">
                          {assignedDocs.map((docId) => {
                            if (docId === "SYS-LEAVE") {
                              return (
                                <div key={docId} className="w-full bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg p-2.5 flex flex-col gap-1 shadow-sm relative group/block transition-colors">
                                  <div className="flex items-start justify-between">
                                    <span className="text-xs font-bold text-red-700 flex items-center gap-1.5 leading-tight pr-5">
                                      <CalendarOff className="w-3.5 h-3.5 shrink-0 text-red-600" /> 
                                      <span>Leave / Off-Duty</span>
                                    </span>
                                  </div>
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); removeDoctorFromDay(dayKey, docId); }}
                                    className="absolute top-1.5 right-1.5 p-1 bg-white/90 hover:bg-white text-red-600 rounded opacity-0 group-hover/block:opacity-100 transition-opacity shadow-sm"
                                    title="Remove Visit"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              );
                            }

                            const doc = doctorList.find(d => d.id === docId);
                            if (!doc) return null;

                            return (
                              <div key={docId} className="w-full bg-amber-50/80 hover:bg-amber-100 border border-amber-200 rounded-lg p-2.5 flex flex-col gap-1 shadow-sm relative group/block transition-colors">
                                <div className="flex items-start justify-between">
                                  <span className="text-xs font-bold text-amber-900 flex items-start gap-1.5 leading-tight pr-5">
                                    <Stethoscope className="w-3.5 h-3.5 shrink-0 text-amber-600 mt-0.5 hidden sm:block" /> 
                                    <span className="line-clamp-2">{doc.display}</span>
                                  </span>
                                </div>
                                <button 
                                  onClick={(e) => { e.stopPropagation(); removeDoctorFromDay(dayKey, doc.id); }}
                                  className="absolute top-1.5 right-1.5 p-1 bg-white/90 hover:bg-white text-red-600 rounded opacity-0 group-hover/block:opacity-100 transition-opacity shadow-sm"
                                  title="Remove Visit"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            );
                          })}

                          {/* Add Visits Button (Hide if marked as Leave) */}
                          {!assignedDocs.includes("SYS-LEAVE") && (
                            <button
                              onClick={() => openDirectoryForDay(day.dateString)}
                              className="w-full py-3 flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-lg text-slate-400 hover:border-amber-400 hover:text-amber-600 hover:bg-amber-50 transition-colors group"
                            >
                              <Plus className="w-5 h-5 sm:mb-1 group-hover:scale-110 transition-transform" />
                              <span className="text-[10px] font-bold uppercase tracking-wider hidden sm:block">Assign</span>
                            </button>
                          )}
                        </div>

                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Multiple Selection Modal (Directory View) */}
      <Modal
        isOpen={!!editingDayKey}
        onClose={() => setEditingDayKey(null)}
        title="Select Doctors / Entities"
        description="Search and assign multiple locations for this day."
      >
        {editingDayKey && (
          <div className="mt-4 flex flex-col gap-4">
            
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input 
                placeholder="Search by name, specialization, or code..." 
                value={directorySearch}
                onChange={(e) => setDirectorySearch(e.target.value)}
                className="pl-9 bg-slate-50 focus:ring-amber-500"
              />
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden max-h-[400px] overflow-y-auto bg-white">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 sticky top-0 z-10">
                  <tr>
                    <th className="py-3 px-4 w-10 text-center"></th>
                    <th className="py-3 px-4 font-bold">Code</th>
                    <th className="py-3 px-4 font-bold">Name</th>
                    <th className="py-3 px-4 font-bold">Specialization</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredDoctorList.length > 0 ? (
                    filteredDoctorList.map((doc, idx) => {
                      const isSelected = selectedDocsForDay.includes(doc.id);
                      return (
                        <tr 
                          key={idx} 
                          className={`cursor-pointer transition-colors group ${isSelected ? 'bg-amber-50' : 'hover:bg-slate-50'}`}
                          onClick={() => toggleDoctorSelection(doc.id)}
                        >
                          <td className="py-3 px-4 text-center">
                            <input 
                              type="checkbox" 
                              checked={isSelected}
                              readOnly
                              className="w-4 h-4 text-amber-500 rounded border-slate-300 focus:ring-amber-500 cursor-pointer pointer-events-none"
                            />
                          </td>
                          <td className="py-3 px-4 font-mono text-[10px] text-slate-500">{doc.id}</td>
                          <td className="py-3 px-4 font-bold text-slate-900">{doc.name}</td>
                          <td className="py-3 px-4 font-medium text-slate-600">{doc.spec}</td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-400 font-medium">No results found for "{directorySearch}"</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <Button 
                variant="destructive" 
                onClick={markDayAsLeave}
                className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-bold px-4"
              >
                Mark Leave / Off-Duty
              </Button>
              
              <div className="flex items-center gap-3">
                <Button variant="outline" onClick={() => setEditingDayKey(null)} className="font-bold">
                  Cancel
                </Button>
                <Button onClick={saveDayAssignments} className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold">
                  Assign {selectedDocsForDay.length} {selectedDocsForDay.length === 1 ? 'Visit' : 'Visits'}
                </Button>
              </div>
            </div>

          </div>
        )}
      </Modal>
    </div>
  );
}