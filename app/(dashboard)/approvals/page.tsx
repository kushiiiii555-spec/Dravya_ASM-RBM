"use client";

import { useState } from "react";
import { 
  Search, 
  CheckCircle2, 
  XCircle, 
  Calendar, 
  Package, 
  AlertTriangle,
  CalendarOff,
  BellRing
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// --- MOCK DATA ---
const initialApprovals = [
  { 
    id: "APP-101", 
    type: "Joint Visit Request", 
    priority: "High Priority", 
    desc: "Joint call with Dr. Rajesh Rao (Key Opinion Leader) for CV-Range launch.", 
    submittedBy: "Rajesh K.", 
    territory: "Bengaluru Central", 
    date: "Aug 28, 2026", 
    icon: Calendar, 
    iconColor: "text-blue-600", 
    iconBg: "bg-blue-50" 
  },
  { 
    id: "APP-103", 
    type: "Sample Stock Allocation", 
    priority: "High Priority", 
    desc: "50 Units of Dravya-Cardio 20mg for hospital formulary trial.", 
    submittedBy: "Ananya S.", 
    territory: "Bengaluru North", 
    date: "Aug 27, 2026", 
    icon: Package, 
    iconColor: "text-amber-600", 
    iconBg: "bg-amber-50" 
  },
  { 
    id: "ALT-001", 
    type: "Geofence Mismatch", 
    priority: "Critical Alert", 
    desc: "Visit logged 2.5km away from Dr. Sarah Wilson's clinic coordinates.", 
    submittedBy: "Meera V.", 
    territory: "Bengaluru South", 
    date: "Today", 
    icon: AlertTriangle, 
    iconColor: "text-rose-600", 
    iconBg: "bg-rose-50" 
  },
  { 
    id: "APP-104", 
    type: "Leave Request", 
    priority: "Medium Priority", 
    desc: "Personal leave for family event. Route coverage reassigned to Pavan K.", 
    submittedBy: "Sneha R.", 
    territory: "Bengaluru South", 
    date: "Sep 01, 2026", 
    icon: CalendarOff, 
    iconColor: "text-purple-600", 
    iconBg: "bg-purple-50" 
  }
];

const CATEGORIES = ["All", "Joint Visits", "Samples", "Leaves", "Geo-fence Mismatch"];

export default function ApprovalsPage() {
  const [approvals, setApprovals] = useState(initialApprovals);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const handleAction = (id: string, action: "approve" | "reject") => {
    // Instantly remove the item from the list to simulate an API success
    setApprovals(prev => prev.filter(item => item.id !== id));
  };

  // Filter Logic: Search Term + Category Tab
  const filteredApprovals = approvals.filter(item => {
    const matchesSearch = 
      item.desc.toLowerCase().includes(searchTerm.toLowerCase()) || 
      item.submittedBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.id.toLowerCase().includes(searchTerm.toLowerCase());
    
    let matchesCategory = true;
    if (activeCategory === "Joint Visits") matchesCategory = item.type.includes("Joint Visit");
    if (activeCategory === "Samples") matchesCategory = item.type.includes("Sample");
    if (activeCategory === "Leaves") matchesCategory = item.type.includes("Leave");
    if (activeCategory === "Geo-fence Mismatch") matchesCategory = item.type.includes("Geofence");

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex-1 flex flex-col h-full min-h-screen bg-[#FDFBF7] overflow-y-auto">
      
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 px-8 py-4 sticky top-0 z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <BellRing className="w-5 h-5 text-rose-500" />
          <div>
            <h1 className="text-base font-bold text-slate-900">Approvals & Alerts</h1>
            <p className="text-xs text-slate-500">Review pending field requests and system flags</p>
          </div>
        </div>
        
        {/* Search Bar */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Search by Rep, ID, or keyword..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 bg-slate-50 border-slate-200 focus:ring-blue-500 rounded-lg h-10 text-sm shadow-sm"
          />
        </div>
      </header>

      <div className="p-4 sm:p-8 max-w-5xl mx-auto w-full space-y-6">
        
        {/* Exact Match Category Tabs */}
        <div className="flex flex-nowrap overflow-x-auto gap-2 pb-2">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`whitespace-nowrap px-5 py-2 rounded-full text-[13px] transition-all outline-none ${
                activeCategory === cat 
                  ? "bg-slate-900 text-white font-bold shadow-sm" 
                  : "bg-transparent text-slate-500 font-semibold hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Unified Feed List */}
        <div className="flex flex-col gap-4 pb-12">
          {filteredApprovals.length > 0 ? (
            filteredApprovals.map((item) => (
              <Card key={item.id} className="bg-white border-slate-200 shadow-sm rounded-2xl overflow-hidden hover:shadow-md transition-shadow">
                <CardContent className="p-0 flex flex-col md:flex-row">
                  
                  {/* Left Side: Icon Color Bar & Content */}
                  <div className="flex-1 p-5 flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${item.iconBg} ${item.iconColor}`}>
                      <item.icon className="w-6 h-6" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-1.5">
                        <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">{item.id}</span>
                        <h3 className="text-sm font-bold text-slate-900 truncate">{item.type}</h3>
                        <Badge variant="outline" className={`text-[10px] font-bold uppercase tracking-wider border-slate-200 ${
                          item.priority.includes("High") || item.priority.includes("Critical") 
                            ? "bg-rose-50 text-rose-600" 
                            : "bg-slate-50 text-slate-600"
                        }`}>
                          {item.priority}
                        </Badge>
                      </div>
                      
                      <p className="text-sm text-slate-700 font-medium mb-3 pr-4 leading-relaxed">
                        {item.desc}
                      </p>
                      
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-semibold text-slate-500">
                        <span className="flex items-center gap-1">
                          Submitted by: <strong className="text-slate-800">{item.submittedBy}</strong>
                        </span>
                        <span className="hidden sm:inline text-slate-300">•</span>
                        <span>{item.territory}</span>
                        <span className="hidden sm:inline text-slate-300">•</span>
                        <span>Date: {item.date}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right Side: Action Buttons */}
                  <div className="p-5 bg-slate-50/50 border-t md:border-t-0 md:border-l border-slate-100 flex md:flex-col items-center justify-end md:justify-center gap-3 shrink-0 sm:w-40">
                    <Button 
                      onClick={() => handleAction(item.id, "approve")}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-sm"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-1.5" /> Approve
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => handleAction(item.id, "reject")}
                      className="w-full text-rose-600 border-rose-200 hover:bg-rose-50 hover:text-rose-700 font-bold"
                    >
                      <XCircle className="w-4 h-4 mr-1.5" /> Reject
                    </Button>
                  </div>

                </CardContent>
              </Card>
            ))
          ) : (
            
            /* Empty State */
            <div className="flex flex-col items-center justify-center py-16 text-center border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-4">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                {activeCategory === "All" ? "All Caught Up!" : `No pending ${activeCategory.toLowerCase()}`}
              </h3>
              <p className="text-sm text-slate-500 mt-1 max-w-sm">
                There are no items requiring your attention in this category.
              </p>
            </div>

          )}
        </div>

      </div>
    </div>
  );
}