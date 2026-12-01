"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { 
  Users, Stethoscope, Sparkles, MapPin, BellRing, AlertTriangle, 
  Calendar as CalendarIcon, ChevronRight, ChevronLeft, ChevronDown, 
  Clock, ShieldCheck, X, FileText, CheckSquare, PieChart, TrendingUp, 
  TrendingDown, LayoutGrid, Package, Plus, ArrowUpRight, ArrowDownRight,
  CheckCircle2, Check, Star, RotateCcw
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { 
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
  ResponsiveContainer, Cell, LabelList, BarChart, Bar 
} from "recharts";
import { cn } from "@/lib/utils";

// --- MOCK DATA ---
const alertsData = [
  { id: "ALT-1", text: "MR Meera V. missed Dr. Anil Shah — 2nd time this week", time: "34m ago", type: "warning" },
  { id: "ALT-2", text: "Pending Approval: Dr. Ramesh Rao in queue for 4 days", time: "1h ago", type: "critical" },
  { id: "ALT-3", text: "Whitefield micro-area coverage dropped below 60%", time: "2h ago", type: "warning" },
];

const mrPerformanceData = [
  { name: "Priyansh", sales: 94, compliance: 91, category: "High Performer", color: "#10B981" },
  { name: "Kishore", sales: 88, compliance: 95, category: "High Performer", color: "#10B981" },
  { name: "Farhan", sales: 90, compliance: 85, category: "High Performer", color: "#10B981" },
  { name: "Deepak", sales: 83, compliance: 79, category: "High Performer", color: "#10B981" },
  { name: "Suresh", sales: 76, compliance: 82, category: "High Performer", color: "#10B981" },
  { name: "Ananth", sales: 71, compliance: 74, category: "Needs Attention", color: "#EF4444" },
  { name: "Mohan", sales: 67, compliance: 71, category: "Needs Attention", color: "#EF4444" },
  { name: "Rajesh", sales: 58, compliance: 66, category: "Needs Attention", color: "#EF4444" },
  { name: "Harshal", sales: 35, compliance: 60, category: "Needs Attention", color: "#EF4444"},
  { name: "Suman", sales: 70, compliance: 87, category: "High Performer", color: "#10B981" },
  { name: "Sundhar", sales: 72, compliance: 84, category: "High Performer", color: "#10B981" },
];

const fullCatalogData = [
  {
    id: 'p1', name: 'Dravya-Cardio 20mg', desc: '5×2 ml Injection', units: 420, trend: '+18%', trendUp: true,
    history: [{ month: 'Apr', sales: 150 }, { month: 'May', sales: 180 }, { month: 'Jun', sales: 220 }, { month: 'Jul', sales: 290 }, { month: 'Aug', sales: 340 }, { month: 'Sep', sales: 420 }]
  },
  {
    id: 'p2', name: 'ImmunoBoost Forte', desc: '10×1 Tablet Strip', units: 365, trend: '+9%', trendUp: true,
    history: [{ month: 'Apr', sales: 200 }, { month: 'May', sales: 210 }, { month: 'Jun', sales: 240 }, { month: 'Jul', sales: 280 }, { month: 'Aug', sales: 320 }, { month: 'Sep', sales: 365 }]
  },
  {
    id: 'p3', name: 'RespireEase Syrup', desc: '100 ml Bottle', units: 290, trend: '+5%', trendUp: true,
    history: [{ month: 'Apr', sales: 220 }, { month: 'May', sales: 230 }, { month: 'Jun', sales: 250 }, { month: 'Jul', sales: 260 }, { month: 'Aug', sales: 275 }, { month: 'Sep', sales: 290 }]
  },
  {
    id: 'p4', name: 'CardioFlex 10mg', desc: '5×2 ml Injection', units: 60, trend: '-42%', trendUp: false,
    history: [{ month: 'Apr', sales: 180 }, { month: 'May', sales: 160 }, { month: 'Jun', sales: 140 }, { month: 'Jul', sales: 100 }, { month: 'Aug', sales: 85 }, { month: 'Sep', sales: 60 }]
  },
  {
    id: 'p5', name: 'GastroCalm 40mg', desc: '10×1 Tablet Strip', units: 85, trend: '-15%', trendUp: false,
    history: [{ month: 'Apr', sales: 140 }, { month: 'May', sales: 135 }, { month: 'Jun', sales: 120 }, { month: 'Jul', sales: 110 }, { month: 'Aug', sales: 95 }, { month: 'Sep', sales: 85 }]
  },
  {
    id: 'p6', name: 'NeuroVit Plus', desc: '30 ml Bottle', units: 102, trend: '-8%', trendUp: false,
    history: [{ month: 'Apr', sales: 150 }, { month: 'May', sales: 145 }, { month: 'Jun', sales: 140 }, { month: 'Jul', sales: 130 }, { month: 'Aug', sales: 115 }, { month: 'Sep', sales: 102 }]
  }
];

const topPerformers = fullCatalogData.filter(p => p.trendUp);
const stallingSKUs = fullCatalogData.filter(p => !p.trendUp);

const initialEvents: Record<number, { title: string; time: string; type: string }[]> = {
  5: [{ title: "Monthly Strategy Alignment", time: "11:00 AM – 12:30 PM", type: "MEETING" }],
  8: [{ title: "KOL Doctor Meet", time: "10:00 AM", type: "VISIT" }],
  15: [{ title: "Stockist Audit", time: "02:30 PM", type: "AUDIT" }],
};

const coverageMRs = [
  {
    name: "Rajeev Menon", loc: "Bengaluru East (BLR)", status: "Failing", visited: 55, target: 90, percent: 61,
    doctors: [
      { name: "Dr. Meena Kapoor", spec: "Cardiology", mr: "Divya J.", tags: ["KOL", "2 Months"] },
      { name: "Dr. Pooja Acharya", spec: "Orthopedics", mr: "Karthik H.", tags: [] },
      { name: "Dr. Manoj Kulkarni", spec: "Neurology", mr: "Priyanka L.", tags: [] },
      { name: "Dr. Radhika Iyengar", spec: "General Physician", mr: "Nikhil C.", tags: [] },
      { name: "Dr. Prakash Pillai", spec: "ENT", mr: "Shreya V.", tags: [] },
      { name: "Dr. Suresh Menon", spec: "Pediatrics", mr: "Ritu B.", tags: ["KOL"] },
      { name: "Dr. Deepa Krishnan", spec: "Gastroenterology", mr: "Sandeep R.", tags: [] }
    ]
  },
  {
    name: "Meenal Joshi", loc: "Electronic City", status: "Warning", visited: 68, target: 100, percent: 68,
    doctors: [
      { name: "Dr. Anil Shah", spec: "Pediatrics", mr: "Rahul V.", tags: ["KOL"] },
      { name: "Dr. Sunita Rao", spec: "Gynecology", mr: "Sneha M.", tags: [] },
      { name: "Dr. Kiran Kumar", spec: "Cardiology", mr: "Vikram S.", tags: ["2 Months"] },
      { name: "Dr. Ramesh Patel", spec: "Orthopedics", mr: "Amit P.", tags: [] }
    ]
  },
  {
    name: "Ananya Rao", loc: "Bengaluru West", status: "Warning", visited: 91, target: 120, percent: 76,
    doctors: [
      { name: "Dr. Sanjay Gupta", spec: "Neurology", mr: "Priya S.", tags: [] },
      { name: "Dr. Neha Sharma", spec: "Dermatology", mr: "Arun T.", tags: ["KOL"] }
    ]
  },
  {
    name: "Suresh Pillai", loc: "Bengaluru South", status: "Good", visited: 120, target: 150, percent: 80,
    doctors: [
      { name: "Dr. Arvind Iyer", spec: "Neurology", mr: "Rakesh D.", tags: [] }
    ]
  }
];

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const YEARS = [2026, 2027, 2028, 2029, 2030];

const getEventColors = (type: string) => {
  switch(type.toUpperCase()) {
    case 'VISIT': return { badgeBg: 'bg-emerald-500', cardBg: 'bg-emerald-50/60', cardBorder: 'border-emerald-200', tagBg: 'bg-emerald-200', tagText: 'text-emerald-800', timeText: 'text-emerald-700' };
    case 'AUDIT': return { badgeBg: 'bg-blue-500', cardBg: 'bg-blue-50/60', cardBorder: 'border-blue-200', tagBg: 'bg-blue-200', tagText: 'text-blue-800', timeText: 'text-blue-700' };
    default: return { badgeBg: 'bg-amber-500', cardBg: 'bg-amber-50/60', cardBorder: 'border-amber-200', tagBg: 'bg-amber-200', tagText: 'text-amber-800', timeText: 'text-amber-700' };
  }
};

const CustomScatterTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl text-xs border border-slate-700">
        <p className="font-bold text-sm mb-1">{data.name}</p>
        <p><span className="text-slate-400">Sales Achievement:</span> <span className="font-bold">{data.sales}%</span></p>
        <p><span className="text-slate-400">Visit Compliance:</span> <span className="font-bold">{data.compliance}%</span></p>
        <div className="mt-2 inline-block px-2 py-0.5 rounded-full bg-white/10 font-bold" style={{ color: data.color }}>
          {data.category}
        </div>
      </div>
    );
  }
  return null;
};

const CustomBarTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 text-white p-2 px-3 rounded-lg shadow-xl text-xs font-bold">
        {payload[0].value} units
      </div>
    );
  }
  return null;
};

export default function OverviewPage() {
  const [showNotifications, setShowNotifications] = useState(false);
  
  // Overlay States
  const [isCatalogModalOpen, setIsCatalogModalOpen] = useState(false);
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
  
  // Specific Tab Modals
  const [activeModal, setActiveModal] = useState<"EOD" | "APPROVALS" | "COVERAGE" | null>(null);
  const [verifyingDoc, setVerifyingDoc] = useState<{name: string} | null>(null);
  const [expandedMR, setExpandedMR] = useState<string | null>("Rajeev Menon");

  const [selectedProduct, setSelectedProduct] = useState(fullCatalogData[0]);
  const [calendarDate, setCalendarDate] = useState(new Date(2026, 8, 1)); 
  const [selectedDay, setSelectedDay] = useState<number | null>(5);
  const [events, setEvents] = useState(initialEvents);
  
  const [isAddingEvent, setIsAddingEvent] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventTime, setNewEventTime] = useState("");
  const [newEventType, setNewEventType] = useState("MEETING");

  const currentYear = calendarDate.getFullYear();
  const currentMonth = calendarDate.getMonth();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const allGridSlots = [...Array(firstDayOfMonth).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];

  const isCurrentViewSept2026 = currentMonth === 8 && currentYear === 2026;
  const activeDayEvents = (selectedDay && isCurrentViewSept2026) ? events[selectedDay] || [] : [];

  const allUpcomingEvents = useMemo(() => {
    return Object.entries(events)
      .flatMap(([dayStr, dayEvents]) => 
        dayEvents.map(ev => ({ day: parseInt(dayStr), ...ev }))
      )
      .sort((a, b) => a.day - b.day);
  }, [events]);

  const handleAddEvent = () => {
    if (!selectedDay || !newEventTitle || !newEventTime) return;
    setEvents(prev => ({
      ...prev,
      [selectedDay]: [...(prev[selectedDay] || []), { title: newEventTitle, time: newEventTime, type: newEventType }]
    }));
    setNewEventTitle("");
    setNewEventTime("");
    setIsAddingEvent(false);
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#FDFBF7] relative">
      
      {/* GOLDEN HEADER */}
      <header className="bg-amber-500 px-8 py-8 flex flex-col justify-end relative rounded-b-[2.5rem] shadow-sm z-40 mb-8">
        <div className="absolute top-6 right-8 z-50">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative bg-white/20 p-2.5 rounded-full cursor-pointer hover:bg-white/30 transition outline-none shadow-sm"
          >
            <BellRing className="w-5 h-5 text-slate-900" />
            {alertsData.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-amber-500 animate-pulse">
                {alertsData.length}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                  <BellRing className="w-3.5 h-3.5 text-amber-400" /> Important Alerts
                </h3>
                <button onClick={() => setShowNotifications(false)} className="text-slate-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                {alertsData.map(alt => (
                  <div key={alt.id} className="p-3.5 hover:bg-slate-50 transition-colors flex items-start gap-3 text-left">
                    <div className={cn("w-2 h-2 rounded-full mt-1.5 shrink-0", alt.type === "critical" ? "bg-red-600" : "bg-amber-500")}></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-800 leading-tight">{alt.text}</p>
                      <span className="text-[10px] text-slate-400 mt-1 block">{alt.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-900/10 rounded-full text-xs font-bold text-slate-900 mb-4">
            <ShieldCheck className="w-3.5 h-3.5" /> Area Manager
          </div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Good morning, Rohan</h1>
          <p className="text-sm font-medium text-slate-800 flex items-center gap-1.5 mt-2">
            <MapPin className="w-4 h-4" /> Bengaluru East Area
          </p>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="px-8 pb-8 space-y-6 max-w-7xl mx-auto w-full z-10">
        
        {/* ROW 1: THE 5 ACTION TABS */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Link href="/active-mrs" className="block group">
            <Card className="bg-white border border-slate-200 shadow-sm hover:shadow-md transition h-[120px] rounded-3xl relative overflow-hidden">
              <CardContent className="p-5 flex flex-col justify-between h-full">
                <div className="flex justify-between items-start">
                  <Users className="w-5 h-5 text-blue-600 group-hover:scale-110 transition" />
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded">Today's Cycle</span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 leading-tight">Active MRs</h3>
                  <p className="text-[10px] text-slate-500 mt-0.5">Live status & timestamps</p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/doctors-visited" className="block group">
            <Card className="bg-white border border-slate-200 shadow-sm hover:shadow-md transition h-[120px] rounded-3xl">
              <CardContent className="p-5 flex flex-col justify-between h-full">
                <div className="flex justify-between items-start">
                  <Stethoscope className="w-5 h-5 text-orange-500 group-hover:scale-110 transition" />
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded">Today's Cycle</span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 leading-tight">Doctors Visited</h3>
                  <p className="text-[10px] text-slate-500 mt-0.5">Visited vs Missed today</p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <button onClick={() => setActiveModal("EOD")} className="block group text-left w-full">
            <Card className="bg-white border border-slate-200 shadow-sm hover:shadow-md transition h-[120px] rounded-3xl">
              <CardContent className="p-5 flex flex-col justify-between h-full">
                <div className="flex justify-between items-start">
                  <FileText className="w-5 h-5 text-purple-600 group-hover:scale-110 transition" />
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded">Today's Cycle</span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 leading-tight">Pending EOD Reports</h3>
                  <p className="text-[10px] text-slate-500 mt-0.5">Questionnaire audits</p>
                </div>
              </CardContent>
            </Card>
          </button>

          <button onClick={() => setActiveModal("APPROVALS")} className="block group text-left w-full">
            <Card className="bg-white border border-slate-200 shadow-sm hover:shadow-md transition h-[120px] rounded-3xl relative">
              <span className="absolute top-3 right-3 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <CardContent className="p-5 flex flex-col justify-between h-full">
                <div className="flex justify-between items-start">
                  <CheckSquare className="w-5 h-5 text-emerald-600 group-hover:scale-110 transition" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 leading-tight">Pending Approvals</h3>
                  <p className="text-[10px] text-slate-500 mt-0.5">Verify doctor coordinates</p>
                </div>
              </CardContent>
            </Card>
          </button>

          <button onClick={() => setActiveModal("COVERAGE")} className="block group text-left w-full">
            <Card className="bg-white border border-slate-200 shadow-sm hover:shadow-md transition h-[120px] rounded-3xl">
              <CardContent className="p-5 flex flex-col justify-between h-full">
                <div className="flex justify-between items-start">
                  <PieChart className="w-5 h-5 text-sky-500 group-hover:scale-110 transition" />
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded">Today's Cycle</span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 leading-tight">MR Coverage Breakdown</h3>
                  <p className="text-[10px] text-slate-500 mt-0.5">Tap to view full chart</p>
                </div>
              </CardContent>
            </Card>
          </button>
        </div>

        {/* ROW 2: MR PERFORMANCE GRAPH & IMPORTANT ALERTS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="bg-white border border-slate-200 shadow-sm rounded-3xl lg:col-span-2 overflow-hidden flex flex-col">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-white">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 tracking-tight">
                  <LayoutGrid className="w-4 h-4 text-indigo-600" /> MR Performance Matrix
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">Sales Achievement vs. Visit Compliance</p>
              </div>
              <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-emerald-500"/> High Performer</span>
                <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-500"/> Needs Attention</span>
              </div>
            </div>
            
            <div className="p-6 h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis 
                    type="number" dataKey="compliance" name="Visit Compliance" 
                    domain={[45, 100]} tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false}
                  />
                  <YAxis 
                    type="number" dataKey="sales" name="Sales Achievement" 
                    domain={[45, 100]} tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false}
                  />
                  <RechartsTooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomScatterTooltip />} />
                  <Scatter name="MRs" data={mrPerformanceData}>
                    {mrPerformanceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                    <LabelList dataKey="name" position="top" fill="#475569" fontSize={10} fontWeight={600} dy={-5} />
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="bg-white border border-slate-200 shadow-sm rounded-3xl flex flex-col">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-white">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 tracking-tight">
                <AlertTriangle className="w-4 h-4 text-red-500" /> Important Alerts
              </h3>
            </div>
            <div className="p-4 flex-1 flex flex-col gap-3 overflow-y-auto">
              {alertsData.map(alt => (
                <div key={alt.id} className={cn(
                  "p-4 rounded-xl border-l-4 shadow-sm",
                  alt.type === "critical" ? "bg-red-50 border-red-500" : "bg-amber-50 border-amber-500"
                )}>
                  <p className={cn("text-xs font-bold leading-relaxed", alt.type === "critical" ? "text-red-900" : "text-amber-900")}>
                    {alt.text}
                  </p>
                  <span className="text-[10px] font-semibold text-slate-500 mt-2 block">{alt.time}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* ROW 3: DYNAMIC SCHEDULE & PRODUCT MOVERS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          <button onClick={() => setIsCalendarModalOpen(true)} className="text-left w-full block group h-full">
            <Card className="bg-white border border-slate-200 shadow-sm rounded-3xl flex flex-col hover:shadow-md transition h-full hover:border-slate-300">
              <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-white rounded-t-3xl">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 tracking-tight">
                  <CalendarIcon className="w-4 h-4 text-amber-500" /> Upcoming Schedule
                </h3>
                <span className="text-xs text-amber-600 font-bold flex items-center gap-1 group-hover:text-amber-700 transition-colors">
                  Open Calendar <ChevronRight className="w-3 h-3" />
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col gap-3">
                {allUpcomingEvents.slice(0, 3).length > 0 ? (
                  allUpcomingEvents.slice(0, 3).map((ev, idx) => {
                    const colorTheme = getEventColors(ev.type);
                    return (
                      <div key={idx} className="flex gap-3 items-center">
                        <div className={cn("w-10 h-10 rounded-xl text-white flex flex-col items-center justify-center shrink-0 shadow-sm", colorTheme.badgeBg)}>
                          <span className="text-[8px] font-bold uppercase opacity-90 leading-none mb-0.5">{MONTHS[currentMonth].slice(0, 3)}</span>
                          <span className="text-sm font-black leading-none">{ev.day.toString().padStart(2, '0')}</span>
                        </div>
                        <div className={cn("flex-1 border rounded-xl p-2.5 shadow-sm min-w-0", colorTheme.cardBg, colorTheme.cardBorder)}>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-slate-900 font-bold text-[11px] truncate">{ev.title}</span>
                            <span className={cn("text-[8px] font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider shrink-0", colorTheme.tagBg, colorTheme.tagText)}>{ev.type}</span>
                          </div>
                          <span className={cn("text-[10px] font-semibold mt-1 flex items-center gap-1", colorTheme.timeText)}>
                            <Clock className="w-3 h-3" /> {ev.time}
                          </span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-8 text-center text-xs font-medium text-slate-400">
                    No upcoming events.
                  </div>
                )}
              </div>
            </Card>
          </button>

          <button onClick={() => setIsCatalogModalOpen(true)} className="text-left w-full block group h-full lg:col-span-2">
            <Card className="bg-white border border-slate-200 shadow-sm rounded-3xl flex flex-col hover:shadow-md transition h-full hover:border-slate-300">
              <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-white rounded-t-3xl">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 tracking-tight uppercase">
                  <Package className="w-4 h-4 text-blue-500" /> Product Movers
                </h3>
                <div className="flex items-center gap-4">
                  <span className="text-xs text-slate-400 font-medium hidden sm:block">MoM growth · raw units sold</span>
                  <span className="text-xs text-amber-600 font-bold flex items-center gap-1 group-hover:text-amber-700 transition-colors">
                    View Full Catalog <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
              
              <div className="flex flex-1 divide-x divide-slate-100">
                <div className="flex-1 p-6 space-y-5">
                  <h4 className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                    <ArrowUpRight className="w-3.5 h-3.5" /> Top Performers
                  </h4>
                  {topPerformers.slice(0, 3).map(item => (
                    <div key={item.id} className="relative">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-sm font-bold text-slate-900">{item.name}</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">{item.desc}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-slate-900">{item.units} <span className="text-[10px] text-slate-400 font-medium">units</span></p>
                          <p className="text-[11px] font-bold text-emerald-600 mt-0.5">{item.trend}</p>
                        </div>
                      </div>
                      <svg className="w-full h-3 mt-2 overflow-visible"><line x1="0" y1="12" x2="100%" y2="0" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" /></svg>
                    </div>
                  ))}
                </div>

                <div className="flex-1 p-6 space-y-5">
                  <h4 className="text-[11px] font-bold text-red-500 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                    <ArrowDownRight className="w-3.5 h-3.5" /> Stalling SKUs
                  </h4>
                  {stallingSKUs.slice(0, 3).map(item => (
                    <div key={item.id} className="relative">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-sm font-bold text-slate-900">{item.name}</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">{item.desc}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-slate-900">{item.units} <span className="text-[10px] text-slate-400 font-medium">units</span></p>
                          <p className="text-[11px] font-bold text-red-500 mt-0.5">{item.trend}</p>
                        </div>
                      </div>
                      <svg className="w-full h-3 mt-2 overflow-visible"><line x1="0" y1="0" x2="100%" y2="12" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round" /></svg>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </button>
        </div>
      </main>

      {/* =========================================
          CUSTOM OVERLAYS (BASE DASHBOARD)
          ========================================= */}
      
      {/* 1. FULL PRODUCT CATALOG OVERLAY */}
      {isCatalogModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 sm:p-8 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-5xl rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-white z-10 shrink-0">
              <div>
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">Full Product Catalog</h2>
                <p className="text-xs text-slate-500 mt-1">Raw unit sales by SKU, region-wide. Click any product to see its 6-month trend.</p>
              </div>
              <button onClick={() => setIsCatalogModalOpen(false)} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-500 transition">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex flex-1 min-h-0 bg-slate-50/50">
              <div className="w-full md:w-2/5 border-r border-slate-200 bg-white overflow-y-auto custom-scrollbar">
                {fullCatalogData.map(product => (
                  <div 
                    key={product.id}
                    onClick={() => setSelectedProduct(product)}
                    className={cn(
                      "p-4 border-b border-slate-100 cursor-pointer transition flex items-center justify-between",
                      selectedProduct.id === product.id ? "bg-amber-50 border-l-4 border-l-amber-400 shadow-inner" : "hover:bg-slate-50 border-l-4 border-l-transparent"
                    )}
                  >
                    <div className="pr-4">
                      <p className="text-sm font-bold text-slate-900 leading-tight">{product.name}</p>
                      <p className="text-[10px] text-slate-500 mt-1">{product.desc}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-slate-900">{product.units} <span className="text-[10px] text-slate-400 font-medium">units</span></p>
                      <p className={cn("text-[10px] font-bold mt-1 flex items-center justify-end gap-1", product.trendUp ? "text-emerald-600" : "text-red-500")}>
                        {product.trendUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                        {product.trend}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="w-full md:w-3/5 p-6 flex flex-col bg-white">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 shadow-sm">
                      <Package className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 tracking-tight">{selectedProduct.name}</h3>
                      <p className="text-xs text-slate-500 mt-1">{selectedProduct.desc}</p>
                    </div>
                  </div>
                  <div className={cn(
                    "px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 shadow-sm border",
                    selectedProduct.trendUp ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-red-50 text-red-700 border-red-100"
                  )}>
                    {selectedProduct.trendUp ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                    {selectedProduct.trend} MOM
                  </div>
                </div>

                <div className="flex-1 w-full min-h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={selectedProduct.history} margin={{ top: 10, right: 10, bottom: 20, left: -20 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 11, fontWeight: 600 }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                      <RechartsTooltip cursor={{ fill: 'transparent' }} content={<CustomBarTooltip />} />
                      <Bar dataKey="sales" radius={[4, 4, 0, 0]}>
                        {selectedProduct.history.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={
                              selectedProduct.trendUp 
                                ? (entry.month === 'Sep' ? '#10B981' : '#A7F3D0') 
                                : (entry.month === 'Sep' ? '#EF4444' : '#FECACA')
                            } 
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <p className="text-[10px] text-center text-slate-400 mt-4 font-medium">Last 6 months, raw units sold · Sep highlighted as the current month</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. REBUILT COMPACT CALENDAR OVERLAY */}
      {isCalendarModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh]">
            
            {/* Header */}
            <div className="px-6 py-5 flex justify-between items-start bg-white z-10 shrink-0">
              <div>
                <h2 className="text-[22px] font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  <CalendarIcon className="w-[22px] h-[22px] text-slate-700" /> Interactive Area Planner
                </h2>
                <p className="text-xs text-slate-500 mt-1.5 font-medium">Select any date to view schedule or add new field events.</p>
              </div>
              <button onClick={() => setIsCalendarModalOpen(false)} className="w-8 h-8 flex items-center justify-center bg-slate-100 hover:bg-slate-200 rounded-full text-slate-500 transition">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="px-6 pb-6 overflow-y-auto custom-scrollbar">
              
              {/* Date Nav */}
              <div className="flex justify-between items-center p-1.5 rounded-2xl border border-slate-200 mb-6">
                <button onClick={() => setCalendarDate(new Date(currentYear, currentMonth - 1, 1))} className="h-8 w-8 flex items-center justify-center text-slate-600 bg-white rounded-xl border border-slate-200 shadow-sm hover:bg-slate-50 transition">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-2">
                  <select value={currentMonth} onChange={(e) => setCalendarDate(new Date(currentYear, parseInt(e.target.value), 1))} className="bg-white text-sm font-bold text-slate-800 outline-none cursor-pointer">
                    {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
                  </select>
                  <select value={currentYear} onChange={(e) => setCalendarDate(new Date(parseInt(e.target.value), currentMonth, 1))} className="bg-white text-sm font-bold text-slate-800 outline-none cursor-pointer">
                    {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
                <button onClick={() => setCalendarDate(new Date(currentYear, currentMonth + 1, 1))} className="h-8 w-8 flex items-center justify-center text-slate-600 bg-white rounded-xl border border-slate-200 shadow-sm hover:bg-slate-50 transition">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Grid */}
              <div className="grid grid-cols-7 gap-2 mb-4 px-1">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-center text-[10px] font-bold text-slate-400 py-1 uppercase tracking-wider">{day}</div>
                ))}
                
                {allGridSlots.map((day, i) => {
                  const dayEvents = (day && isCurrentViewSept2026) ? events[day] : [];
                  const hasEvents = dayEvents && dayEvents.length > 0;
                  const isToday = day === 5 && isCurrentViewSept2026;
                  const isSelected = day === selectedDay;
                  
                  if (!day) return <div key={i} className="aspect-square bg-transparent pointer-events-none" />;
                  
                  return (
                    <div 
                      key={i} 
                      onClick={() => { setSelectedDay(day); setIsAddingEvent(false); }}
                      className={cn(
                        "aspect-square w-full max-w-[3rem] mx-auto rounded-[14px] border flex flex-col items-center justify-center relative cursor-pointer transition-all select-none",
                        isSelected ? "bg-slate-900 border-slate-900 text-white" : 
                        isToday ? "border-amber-500 bg-amber-50/70" : "bg-white border-slate-200 hover:border-slate-300"
                      )}
                    >
                      <span className={cn("text-sm font-semibold", isSelected ? "text-white" : isToday ? "text-amber-900" : "text-slate-800")}>{day}</span>
                      {hasEvents && <span className={cn("w-1 h-1 rounded-full absolute bottom-1.5", isSelected ? "bg-amber-400" : "bg-amber-500")} />}
                    </div>
                  );
                })}
              </div>

              {/* Compact Agenda Block */}
              <div className="bg-slate-50 border border-slate-200 rounded-[1.25rem] p-5 shadow-sm mt-2">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex gap-2">
                    Agenda <span className="text-slate-800">{selectedDay ? `${selectedDay} ${MONTHS[currentMonth]}` : ""}</span>
                  </h4>
                  {selectedDay && isCurrentViewSept2026 && !isAddingEvent && (
                    <button onClick={() => setIsAddingEvent(true)} className="flex items-center gap-1 bg-white border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-bold hover:text-slate-900 shadow-sm transition">
                      <Plus className="w-3.5 h-3.5" /> Add Event
                    </button>
                  )}
                </div>

                {isAddingEvent ? (
                  <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-3 animate-in fade-in slide-in-from-top-2">
                    <input type="text" placeholder="Event Title (e.g. Doctor Meet)" value={newEventTitle} onChange={e => setNewEventTitle(e.target.value)} className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-slate-300 mb-2" />
                    <div className="flex gap-2 mb-3">
                      <input type="text" placeholder="Time (e.g. 10:00 AM)" value={newEventTime} onChange={e => setNewEventTime(e.target.value)} className="w-1/2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-slate-300" />
                      <select value={newEventType} onChange={e => setNewEventType(e.target.value)} className="w-1/2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-slate-300 cursor-pointer">
                        <option value="MEETING">Meeting</option>
                        <option value="VISIT">Field Visit</option>
                        <option value="AUDIT">Audit</option>
                      </select>
                    </div>
                    <div className="flex justify-end gap-2">
                      <button onClick={() => setIsAddingEvent(false)} className="text-[10px] font-bold text-slate-500 px-3 py-1.5 hover:text-slate-800 transition">Cancel</button>
                      <button onClick={handleAddEvent} className="text-[10px] font-bold bg-slate-900 text-white px-3 py-1.5 rounded-lg shadow-sm transition">Save Event</button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {activeDayEvents.length > 0 ? (
                      activeDayEvents.map((ev, idx) => {
                        const colorTheme = getEventColors(ev.type);
                        return (
                          <div key={idx} className={cn("bg-white border rounded-xl p-3 flex items-center justify-between shadow-sm", colorTheme.cardBorder)}>
                            <div>
                              <p className="text-xs font-bold text-slate-900">{ev.title}</p>
                              <p className={cn("text-[10px] font-semibold flex items-center gap-1 mt-0.5", colorTheme.timeText)}>
                                <Clock className="w-3 h-3" /> {ev.time}
                              </p>
                            </div>
                            <span className={cn("text-[9px] uppercase font-extrabold tracking-wider px-2 py-1 rounded-md", colorTheme.tagBg, colorTheme.tagText)}>
                              {ev.type}
                            </span>
                          </div>
                        );
                      })
                    ) : (
                      <div className="py-4 text-center text-[11px] font-medium text-slate-400">
                        {selectedDay ? "No events scheduled for this date." : "Select a day to view its agenda."}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* 🔴 TAB-SPECIFIC ACTION MODALS */}
      {/* ========================================== */}

      {/* MODAL 3: PENDING EOD REPORTS */}
      {activeModal === "EOD" && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-[1.5rem] w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
              <div>
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <FileText className="w-6 h-6 text-purple-600" /> End of Week Reports
                </h2>
                <p className="text-[13px] text-slate-500 font-medium mt-1">3 joint-visit summaries are still awaiting review.</p>
              </div>
              <button onClick={() => setActiveModal(null)} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition"><X className="w-4 h-4" /></button>
            </div>
            <div className="overflow-y-auto custom-scrollbar">
              <div className="divide-y divide-slate-100">
                {[
                  { init: "AR", name: "Ananya Rao", loc: "Bengaluru West", status: "Overdue" },
                  { init: "MJ", name: "Meenal Joshi", loc: "Electronic City", status: "Overdue" },
                  { init: "RM", name: "Rajeev Menon", loc: "Bengaluru East (BLR)", status: "Overdue" },
                  { init: "PN", name: "Priya Nair", loc: "Bengaluru Central", status: "Submitted" },
                  { init: "KI", name: "Kavita Iyer", loc: "Bengaluru North", status: "Submitted" },
                  { init: "FS", name: "Farhan Sheikh", loc: "Old Airport Road", status: "Submitted" },
                  { init: "DV", name: "Deepak Verma", loc: "Outer Ring Road", status: "Submitted" }
                ].map((item, idx) => (
                  <div key={idx} className="p-5 flex items-center justify-between hover:bg-slate-50 transition">
                    <div className="flex items-center gap-4">
                      <div className={cn("w-10 h-10 rounded-full flex items-center justify-center font-bold text-[12px] border", item.status === "Overdue" ? "bg-blue-50 text-blue-600 border-blue-100" : "bg-slate-50 text-slate-500 border-slate-200")}>
                        {item.init}
                      </div>
                      <div>
                        <h3 className="text-[14px] font-bold text-slate-900">{item.name}</h3>
                        <p className="text-[12px] text-slate-500 font-medium">{item.loc}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {item.status === "Overdue" ? (
                        <>
                          <span className="bg-[#E11D48] text-white text-[11px] font-bold px-2.5 py-1 rounded">Overdue</span>
                          <button className="flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 rounded-lg text-[12px] font-bold text-slate-900 shadow-sm hover:bg-slate-50 transition">
                            <BellRing className="w-3.5 h-3.5" /> Remind MR
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="text-emerald-500 text-[12px] font-bold flex items-center gap-1"><Check className="w-4 h-4" /> Submitted</span>
                          <Link href="/sales-reports" className="px-4 py-2 bg-transparent text-[13px] font-bold text-slate-900 hover:underline">
                            View Report
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: PENDING APPROVALS / VERIFICATION QUEUE */}
      {activeModal === "APPROVALS" && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-[1.5rem] w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] relative">
            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
              <div>
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <CheckSquare className="w-6 h-6 text-emerald-600" /> Pending Approvals
                </h2>
                <p className="text-[13px] text-slate-500 font-medium mt-1">MR-submitted clinic locations awaiting your authenticity audit.</p>
              </div>
              <button onClick={() => setActiveModal(null)} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition"><X className="w-4 h-4" /></button>
            </div>
            <div className="overflow-y-auto custom-scrollbar">
              <div className="divide-y divide-slate-100">
                {[
                  { doc: "Dr. Kavya Acharya", loc: "Cardiology • Electronic City", sub: "Approved by MR Meenal Joshi — 11 days ago • Escalated to Senior Manager", isRed: true },
                  { doc: "Dr. Pooja Iyengar", loc: "Cardiology • Bengaluru South", sub: "Approved by MR Suresh Pillai — 9 days ago • Escalated to Senior Manager", isRed: true },
                  { doc: "Dr. Rakesh Pillai", loc: "Cardiology • Outer Ring Road", sub: "Approved by MR Deepak Verma — 6 days ago", isRed: false },
                  { doc: "Dr. Manoj Menon", loc: "Cardiology • Bengaluru North", sub: "Approved by MR Kavita Iyer — 5 days ago", isRed: false },
                  { doc: "Dr. Anjali Reddy", loc: "Cardiology • Old Airport Road", sub: "Approved by MR Farhan Sheikh — 4 days ago", isRed: false },
                  { doc: "Dr. Pooja Acharya", loc: "Orthopedics • Bengaluru East (BLR)", sub: "Approved by MR Rajeev Menon — 4 days ago", isRed: false }
                ].map((item, idx) => (
                  <div key={idx} className="p-6 flex items-center justify-between hover:bg-slate-50 transition">
                    <div>
                      <h3 className="text-[16px] font-bold text-slate-900">{item.doc}</h3>
                      <p className="text-[13px] text-slate-500 font-medium mt-0.5">{item.loc}</p>
                      <p className={cn("text-[12px] font-medium mt-1.5", item.isRed ? "text-red-500" : "text-slate-400")}>{item.sub}</p>
                    </div>
                    <button 
                      onClick={() => setVerifyingDoc({ name: item.doc })}
                      className="px-5 py-2.5 bg-[#0F172A] text-white rounded-lg text-[13px] font-bold shadow-sm hover:bg-slate-800 transition"
                    >
                      Verify Identity
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Sub-Modal / Alert Dialog */}
            {verifyingDoc && (
              <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/30 backdrop-blur-[2px] animate-in fade-in">
                <div className="bg-white rounded-2xl p-8 max-w-md w-[90%] shadow-2xl animate-in zoom-in-95">
                  <h3 className="text-xl font-bold text-slate-900 mb-2">Confirm Entity Verification</h3>
                  <p className="text-[14px] text-slate-600 font-medium leading-relaxed mb-4">
                    Are you sure you want to verify this entity? This confirms you have audited their credentials or location. This will permanently grant them a Verified badge across the network.
                  </p>
                  <p className="text-[14px] font-bold text-slate-900 mb-8">{verifyingDoc.name}</p>
                  <div className="flex justify-end gap-3">
                    <button 
                      onClick={() => setVerifyingDoc(null)}
                      className="px-5 py-2.5 text-[13px] font-bold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={() => setVerifyingDoc(null)}
                      className="px-5 py-2.5 text-[13px] font-bold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 shadow-sm transition"
                    >
                      Confirm Verification
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL 5: MR COVERAGE BREAKDOWN (FULLY DYNAMIC, COMPACT & SQUARE) */}
      {activeModal === "COVERAGE" && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-[1.25rem] w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-20">
              <div>
                <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-sky-500" /> MR Coverage Breakdown
                </h2>
                <p className="text-[11px] text-slate-500 font-medium mt-0.5">Unique doctors visited this month vs. total registered, by ASM territory.</p>
              </div>
              <button onClick={() => setActiveModal(null)} className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition"><X className="w-3.5 h-3.5" /></button>
            </div>
            
            <div className="overflow-y-auto custom-scrollbar p-5 bg-slate-50/50">
              
              {/* Top Dark Card */}
              <div className="bg-[#111827] text-white rounded-xl p-4 flex justify-between items-center mb-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
                     <PieChart className="w-5 h-5 text-amber-500" />
                  </div>
                  <div>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">REGION TOTAL</p>
                    <p className="text-lg font-bold"><span className="text-white">820</span> <span className="text-slate-500 font-medium text-xs">/ 1,000</span> <span className="text-[10px] font-medium text-slate-400 ml-1">Doctors Visited</span></p>
                  </div>
                </div>
                <div className="text-2xl font-black text-amber-500">82%</div>
              </div>

              {/* Grid of MRs - Compact 2 columns, items-start to prevent stretching */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
                 {coverageMRs.map((mr, idx) => {
                    const isExpanded = expandedMR === mr.name;
                    
                    let theme = {
                      tagBg: "bg-red-50", tagText: "text-red-500", tagBorder: "border-red-100", 
                      barBg: "bg-[#FB7185]", textValue: "text-red-500",
                      btnBg: "bg-red-50 hover:bg-red-100", btnText: "text-[#E11D48]"
                    };
                    if (mr.percent >= 80) {
                      theme = {
                        tagBg: "bg-emerald-50", tagText: "text-emerald-500", tagBorder: "border-emerald-100", 
                        barBg: "bg-emerald-400", textValue: "text-emerald-500",
                        btnBg: "bg-emerald-50 hover:bg-emerald-100", btnText: "text-emerald-700"
                      };
                    } else if (mr.percent >= 65) {
                      theme = {
                        tagBg: "bg-amber-50", tagText: "text-amber-500", tagBorder: "border-amber-100", 
                        barBg: "bg-amber-400", textValue: "text-amber-500",
                        btnBg: "bg-amber-50 hover:bg-amber-100", btnText: "text-amber-700"
                      };
                    }

                    return (
                      <div key={idx} className={cn("bg-white border border-slate-200 rounded-xl p-4 shadow-sm transition-all duration-200 flex flex-col", isExpanded ? "col-span-1 sm:col-span-2" : "col-span-1")}>
                        <div className="flex justify-between items-start mb-3">
                           <div>
                             <h4 className="text-sm font-bold text-slate-900">{mr.name}</h4>
                             <p className="text-[10px] text-slate-500 font-medium mt-0.5">{mr.loc}</p>
                           </div>
                           {mr.status === "Failing" && (
                              <span className={cn("text-[9px] font-bold flex items-center gap-1 px-1.5 py-0.5 rounded border", theme.tagBg, theme.tagText, theme.tagBorder)}>
                                 <AlertTriangle className="w-3 h-3"/> Failing
                              </span>
                           )}
                        </div>
                        <div className="flex justify-between items-end mb-2">
                           <p className="text-lg font-bold text-slate-900">{mr.visited} <span className="text-xs text-slate-400 font-medium">/ {mr.target} Visited</span></p>
                           <p className={cn("text-sm font-black", theme.textValue)}>{mr.percent}%</p>
                        </div>
                        <div className="h-1.5 bg-slate-100 rounded-full w-full mb-3 overflow-hidden">
                           <div className={cn("h-full rounded-full", theme.barBg)} style={{ width: `${mr.percent}%` }}></div>
                        </div>
                        
                        <button 
                           onClick={() => setExpandedMR(isExpanded ? null : mr.name)} 
                           className={cn("w-full py-1.5 px-2.5 rounded-lg text-[10px] font-bold flex justify-between items-center transition mt-auto", theme.btnBg, theme.btnText)}
                        >
                           {mr.target - mr.visited} doctors remaining <ChevronDown className={cn("w-3.5 h-3.5 transition-transform duration-200", isExpanded ? "rotate-180" : "")} />
                        </button>
                        
                        {isExpanded && (
                          <div className="mt-3 pt-3 border-t border-slate-100 animate-in fade-in slide-in-from-top-2">
                             <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2">UNVISITED DOCTORS ({mr.target - mr.visited})</p>
                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[160px] overflow-y-auto custom-scrollbar pr-1">
                                {mr.doctors.map((doc, i) => (
                                  <div key={i} className="border border-slate-200 rounded-lg p-2 bg-slate-50/50 shadow-sm hover:border-blue-300 transition">
                                     <div className="flex justify-between items-start">
                                       <div>
                                         <p className="text-[11px] font-bold text-slate-900 flex items-center gap-1">{doc.name} {i !== 1 && <CheckCircle2 className="w-3 h-3 text-emerald-500" />}</p>
                                         <p className="text-[9px] font-medium text-slate-500 mt-0.5">{doc.spec} • MR: <span className="font-bold text-slate-700">{doc.mr}</span></p>
                                       </div>
                                       <div className="flex flex-col gap-1 items-end">
                                          {doc.tags.includes("KOL") && <span className="bg-amber-100 text-amber-700 text-[8px] font-bold px-1 py-0.5 rounded flex items-center gap-0.5"><Star className="w-2.5 h-2.5 fill-amber-700" /> KOL</span>}
                                          {doc.tags.includes("2 Months") && <span className="bg-slate-800 text-white text-[8px] font-bold px-1 py-0.5 rounded flex items-center gap-0.5"><RotateCcw className="w-2.5 h-2.5" /> 2M</span>}
                                       </div>
                                     </div>
                                  </div>
                                ))}
                             </div>
                          </div>
                        )}
                      </div>
                    );
                 })}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}