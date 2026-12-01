"use client";

import React, { useState, useMemo } from "react";
import { 
  CheckCircle2, AlertTriangle, ArrowRight, Check, 
  IndianRupee, Target, Trophy, Send, TrendingUp, 
  Store, Package, Users, Stethoscope, Clock, XCircle, FileText,
  ChevronLeft, ChevronRight, Calendar, User, Activity, ChevronDown
} from "lucide-react";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
  ResponsiveContainer, Legend 
} from "recharts";
import { cn } from "@/lib/utils";

// ==========================================
// MOCK DATA: ASM SECONDARY SALES WORKFLOW
// ==========================================
const PENDING_ORDERS = [
  {
    mrName: "Priyansh",
    mrId: "DRA-MR-001",
    territory: "Bengaluru South",
    totalValue: 34500,
    orders: [
      { id: "ORD-901", chemist: "Apollo Pharmacy", product: "Dravya-Cardio 20mg", qty: "50 Boxes", amount: 15000, stockist: "South-End Distributors" },
      { id: "ORD-902", chemist: "MedPlus Jayanagar", product: "ImmunoBoost Forte", qty: "30 Boxes", amount: 12000, stockist: "South-End Distributors" },
      { id: "ORD-903", chemist: "Wellness Forever", product: "RespireEase Syrup", qty: "25 Bottles", amount: 7500, stockist: "South-End Distributors" }
    ]
  },
  {
    mrName: "Kishore Iyer",
    mrId: "DRA-MR-002",
    territory: "Bengaluru North",
    totalValue: 22000,
    orders: [
      { id: "ORD-904", chemist: "Frank Ross Pharmacy", product: "NeuroVit Plus", qty: "40 Bottles", amount: 14000, stockist: "North-Care Pharma" },
      { id: "ORD-905", chemist: "Guardian Pharmacy", product: "GastroCalm 40mg", qty: "20 Boxes", amount: 8000, stockist: "North-Care Pharma" }
    ]
  }
];

// ==========================================
// MOCK DATA: SALES ANALYTICS & AUDIT TABLE
// ==========================================
const CHART_DATA = [
  { name: 'Apr', target: 6.5, achieved: 6.2 },
  { name: 'May', target: 6.5, achieved: 6.8 },
  { name: 'Jun', target: 7.0, achieved: 7.1 },
  { name: 'Jul', target: 7.0, achieved: 6.9 },
  { name: 'Aug', target: 7.5, achieved: 7.6 },
  { name: 'Sep (MTD)', target: 7.75, achieved: 4.25 },
];

const AUDIT_DATA = [
  { mr: "Priya Nair", territory: "Bengaluru Central", target: "₹2.77L", achieved: "₹3.10L", variance: "+12%", isPositive: true },
  { mr: "Kavita Iyer", territory: "Bengaluru North", target: "₹3.00L", achieved: "₹2.80L", variance: "-7%", isPositive: false },
  { mr: "Farhan Sheikh", territory: "Old Airport Road", target: "₹2.80L", achieved: "₹2.55L", variance: "-9%", isPositive: false },
  { mr: "Deepak Verma", territory: "Outer Ring Road", target: "₹2.70L", achieved: "₹2.30L", variance: "-15%", isPositive: false },
  { mr: "Suresh Pillai", territory: "Bengaluru South", target: "₹2.60L", achieved: "₹2.05L", variance: "-21%", isPositive: false }
];

// ==========================================
// MOCK DATA: MR REPORTS (DOCTORS & CHEMISTS)
// ==========================================
const MR_VISITS: Record<string, any[]> = {
  "Priyansh (BLR-South)": [
    {
      id: "v1",
      type: "Doctor",
      name: "Dr. Sarah Wilson",
      spec: "Cardiology",
      code: "DHC-HCP-001",
      time: "10:30 AM",
      status: "Completed",
      questionnaire: [
        { q: "Best visit window", a: "10:00 AM - 11:30 AM" },
        { q: "Best day to schedule meetings", a: "Tuesdays & Thursdays" },
        { q: "How many patients will the doctor be seeing in a day?", a: "Approx. 40 - 50 patients" },
        { q: "What kind of patients are visiting the doctor?", a: "Mostly Geriatric, Hypertension, and Angina cases" }
      ],
      quickNotes: [
        "Highly receptive",
        "Requested trial data",
        "Follow-up scheduled"
      ],
      chemistQuestionnaire: [
        { q: "Which doctor's prescriptions do you see more at this counter?", a: "Dr. Sarah Wilson and Dr. Ramesh Patel" },
        { q: "What kind of margin do companies generally offer you in this segment?", a: "Standard 20% - 22% plus occasional volume schemes" },
        { q: "How do you handle near expiry stock with companies?", a: "We require replacement policies 3 months prior to the expiry date" }
      ]
    },
    {
      id: "v2",
      type: "Doctor",
      name: "Dr. Anil Shah",
      spec: "Pediatrics",
      code: "DHC-HCP-044",
      time: "11:15 AM",
      status: "Missed",
      reason: "Doctor was pulled into emergency surgery. Clinic staff advised to reschedule for next week."
    },
    {
      id: "v3",
      type: "Chemist",
      name: "Apollo Pharmacy",
      spec: "Retail Chemist",
      code: "DHC-CHM-012",
      time: "12:30 PM",
      status: "Completed",
      questionnaire: [
        { q: "Fastest moving SKU this week?", a: "RespireEase Syrup & Paracetamol variants" },
        { q: "Any stock-outs reported?", a: "ImmunoBoost Forte ran out on Tuesday" },
        { q: "Competitor activity noticed?", a: "Sun Pharma offering 10+2 scheme on similar category" }
      ],
      quickNotes: [
        "Stock-out noted",
        "Bulk order placed",
        "Standee requested"
      ]
    },
    {
      id: "v4",
      type: "Doctor",
      name: "Dr. Rajesh Kumar",
      spec: "General Physician",
      code: "DHC-HCP-089",
      time: "02:00 PM",
      status: "Completed",
      questionnaire: [
        { q: "Best visit window", a: "02:00 PM - 03:00 PM" },
        { q: "Best day to schedule meetings", a: "Wednesdays" },
        { q: "How many patients will the doctor be seeing in a day?", a: "60+ patients" },
        { q: "What kind of patients are visiting the doctor?", a: "Viral fevers, seasonal flus, generic consults" }
      ],
      quickNotes: [
        "Samples left (10x)",
        "Discussed flu trends",
        "Positive feedback"
      ],
      chemistQuestionnaire: [
        { q: "Which doctor's prescriptions do you see more at this counter?", a: "Dr. Rajesh Kumar and Dr. Sneha Rao" },
        { q: "What kind of margin do companies generally offer you in this segment?", a: "Standard 18% - 20%" },
        { q: "How do you handle near expiry stock with companies?", a: "Exchange with fresh stock or credit notes" }
      ]
    }
  ],
  "Kishore Iyer (BLR-North)": [
    {
      id: "v5",
      type: "Doctor",
      name: "Dr. Meena Kapoor",
      spec: "Neurology",
      code: "DHC-HCP-102",
      time: "10:00 AM",
      status: "Completed",
      questionnaire: [
        { q: "Best visit window", a: "09:30 AM - 10:30 AM" },
        { q: "Best day to schedule meetings", a: "Fridays" },
        { q: "How many patients will the doctor be seeing in a day?", a: "20 - 30 patients" },
        { q: "What kind of patients are visiting the doctor?", a: "Migraine, Neuropathy, chronic pain" }
      ],
      quickNotes: [
        "Queried contraindications",
        "Ready to prescribe",
        "Samples left (5x)"
      ],
      chemistQuestionnaire: [
        { q: "Which doctor's prescriptions do you see more at this counter?", a: "Dr. Meena Kapoor" },
        { q: "What kind of margin do companies generally offer you in this segment?", a: "25% on CNS drugs" },
        { q: "How do you handle near expiry stock with companies?", a: "We don't stock near expiry items." }
      ]
    },
    {
      id: "v6",
      type: "Chemist",
      name: "Frank Ross Pharmacy",
      spec: "Retail Chemist",
      code: "DHC-CHM-055",
      time: "11:30 AM",
      status: "Completed",
      questionnaire: [
        { q: "Which doctor's prescriptions do you see more at this counter?", a: "Dr. Meena Kapoor & Dr. Venkatesh" },
        { q: "What kind of margin do companies generally offer you in this segment?", a: "22% base margin" },
        { q: "How do you handle near expiry stock with companies?", a: "Return to stockist 2 months before expiry" }
      ],
      quickNotes: [
        "Order placed (40x)",
        "Payment cleared"
      ]
    }
  ],
  "Suresh Pillai (BLR-Central)": [
    {
      id: "v7",
      type: "Doctor",
      name: "Dr. Arvind Iyer",
      spec: "Neurology",
      code: "DHC-HCP-045",
      time: "11:00 AM",
      status: "Completed",
      questionnaire: [
        { q: "Best visit window", a: "11:00 AM - 12:30 PM" },
        { q: "Best day to schedule meetings", a: "Mondays" },
        { q: "How many patients will the doctor be seeing in a day?", a: "35 patients" },
        { q: "What kind of patients are visiting the doctor?", a: "Stroke recovery, Vertigo" }
      ],
      quickNotes: [
        "Discussed CNS portfolio",
        "CME requested"
      ]
    }
  ],
  "Ananya Rao (BLR-West)": [
    {
      id: "v8",
      type: "Doctor",
      name: "Dr. Neha Sharma",
      spec: "Dermatology",
      code: "DHC-HCP-122",
      time: "01:00 PM",
      status: "Missed",
      reason: "Clinic was unexpectedly closed today due to a local holiday."
    }
  ]
};

const CustomBarTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl text-xs border border-slate-700">
        <p className="font-bold text-sm mb-2">{label}</p>
        <p className="flex justify-between gap-4 mb-1">
          <span className="text-slate-400">Achieved:</span> 
          <span className="font-bold text-amber-400">₹{payload[1].value}L</span>
        </p>
        <p className="flex justify-between gap-4">
          <span className="text-slate-400">Target:</span> 
          <span className="font-bold text-slate-200">₹{payload[0].value}L</span>
        </p>
      </div>
    );
  }
  return null;
};

// ==========================================
// MAIN COMPONENT
// ==========================================
export default function ASMSalesPage() {
  const [activeTab, setActiveTab] = useState<"SALES_DATA" | "MR_ORDERS" | "MR_REPORTS" | "JOINT_REPORTS">("SALES_DATA");
  
  // Order Approval State
  const [ordersData, setOrdersData] = useState(PENDING_ORDERS);
  const [isApproved, setIsApproved] = useState(false);
  const [chartMetric, setChartMetric] = useState<"REVENUE" | "UNITS">("REVENUE");
  
  // Joint Report State
  const [selectedJointMR, setSelectedJointMR] = useState("Priya Nair");

  // MR Report State
  const [selectedReportMR, setSelectedReportMR] = useState("Priyansh (BLR-South)");
  const [selectedVisitId, setSelectedVisitId] = useState("v1");

  // Format helpers
  const formatMoney = (val: number) => "₹" + val.toLocaleString("en-IN");
  const grandTotal = ordersData.reduce((acc, mr) => acc + mr.totalValue, 0);
  const totalOrders = ordersData.reduce((acc, mr) => acc + mr.orders.length, 0);

  const handleApproveAll = () => setIsApproved(true);

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex flex-col">
      
      {/* --- HEADER --- */}
      <div className="px-8 pt-6 pb-4 flex flex-col lg:flex-row items-start lg:items-center justify-between sticky top-0 z-10 bg-[#FDFBF7] gap-4 border-b border-slate-200/60">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center border border-amber-100 shrink-0">
            <TrendingUp className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight leading-tight">Sales & Reports</h1>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">Secondary sales approvals, area rollup, and MR reports</p>
          </div>
        </div>

        {/* 4-Pill Tab Switcher */}
        <div className="bg-amber-100/50 p-1 rounded-full flex items-center border border-amber-200/50 shrink-0 overflow-x-auto max-w-full">
          <button 
            onClick={() => setActiveTab("SALES_DATA")}
            className={cn("px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap", activeTab === "SALES_DATA" ? "bg-amber-500 text-white shadow-sm" : "text-amber-700 hover:bg-amber-200/50")}
          >
            Sales Data
          </button>
          <button 
            onClick={() => setActiveTab("MR_ORDERS")}
            className={cn("px-4 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap", activeTab === "MR_ORDERS" ? "bg-amber-500 text-white shadow-sm" : "text-amber-700 hover:bg-amber-200/50")}
          >
            MR Orders {!isApproved && <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />}
          </button>
          <button 
            onClick={() => setActiveTab("MR_REPORTS")}
            className={cn("px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap", activeTab === "MR_REPORTS" ? "bg-amber-500 text-white shadow-sm" : "text-amber-700 hover:bg-amber-200/50")}
          >
            MR Reports
          </button>
          <button 
            onClick={() => setActiveTab("JOINT_REPORTS")}
            className={cn("px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap", activeTab === "JOINT_REPORTS" ? "bg-amber-500 text-white shadow-sm" : "text-amber-700 hover:bg-amber-200/50")}
          >
            My Joint Report
          </button>
        </div>
      </div>

      <div className="flex-1 p-8 max-w-7xl mx-auto w-full">

        {/* ==========================================
            TAB 1: SALES DATA DASHBOARD
            ========================================== */}
        {activeTab === "SALES_DATA" && (
          <div className="animate-in fade-in duration-500">
            <div className="mb-5">
              <h2 className="text-xl font-bold text-slate-900">Area Sales Data</h2>
              <p className="text-[11px] text-slate-500 mt-1 font-medium">September 2026 MTD · Approved secondary sales waterfill the area total</p>
            </div>

            {/* Top 4 KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center mb-4">
                  <IndianRupee className="w-4 h-4 text-emerald-600" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">₹4.25L</h3>
                <p className="text-[13px] font-bold text-slate-800 mt-1">Area Revenue (MTD)</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Aggregated from 8 MRs</p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center mb-4">
                  <Target className="w-4 h-4 text-orange-600" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">55% to Target</h3>
                <p className="text-[13px] font-bold text-slate-800 mt-1">Target vs. Achieved</p>
                <p className="text-[11px] text-slate-500 mt-0.5">₹4.25L of ₹7.75L</p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center mb-4">
                  <Trophy className="w-4 h-4 text-blue-600" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">Priyansh</h3>
                <p className="text-[13px] font-bold text-slate-800 mt-1">Leading MR</p>
                <p className="text-[11px] text-slate-500 mt-0.5">₹1.10L • 115% to target</p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center mb-4">
                    <Package className="w-4 h-4 text-purple-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 tracking-tight truncate">Dravya-Cardio</h3>
                  <p className="text-[13px] font-bold text-slate-800 mt-1 flex items-center gap-1.5">
                    Top Product <span className="text-[10px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded font-extrabold">+18%</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Chart Area */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Monthly Area Trend</h3>
                  <p className="text-[11px] text-slate-500 mt-0.5 font-medium">Last 6 months - target vs achieved</p>
                </div>
                <div className="flex bg-slate-50 border border-slate-200 rounded-xl p-1">
                  <button 
                    onClick={() => setChartMetric("REVENUE")}
                    className={cn("px-4 py-1 text-[11px] font-bold rounded-lg transition", chartMetric === "REVENUE" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500")}
                  >
                    Revenue (₹)
                  </button>
                  <button 
                    onClick={() => setChartMetric("UNITS")}
                    className={cn("px-4 py-1 text-[11px] font-bold rounded-lg transition", chartMetric === "UNITS" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500")}
                  >
                    Units Sold
                  </button>
                </div>
              </div>

              <div className="w-full h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={CHART_DATA} margin={{ top: 10, right: 10, bottom: 0, left: -20 }} barGap={4}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 11, fontWeight: 600 }} dy={8} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 11 }} tickFormatter={(val) => `₹${val}L`} />
                    <RechartsTooltip cursor={{ fill: 'transparent' }} content={<CustomBarTooltip />} />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 600, color: '#64748B', paddingTop: '15px' }} />
                    <Bar dataKey="target" name="Target (Lakhs)" fill="#CBD5E1" radius={[4, 4, 0, 0]} maxBarSize={30} />
                    <Bar dataKey="achieved" name="Achieved (Lakhs)" fill="#F59E0B" radius={[4, 4, 0, 0]} maxBarSize={30} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* MR Audit Table */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <div className="mb-5">
                <h3 className="text-base font-bold text-slate-900">ASM Audit Table</h3>
                <p className="text-[11px] text-slate-500 font-medium mt-0.5">Approve a submitted filing, or send it back with a reason</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-white border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4 w-1/5">ASM NAME</th>
                      <th className="py-3 px-4 w-1/5">TERRITORY</th>
                      <th className="py-3 px-4 w-1/5">TARGET (₹)</th>
                      <th className="py-3 px-4 w-1/5">ACHIEVED (₹)</th>
                      <th className="py-3 px-4 w-1/5 text-right">VARIANCE (%)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {AUDIT_DATA.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-4 px-4 font-bold text-blue-600 text-[13px]">{row.mr}</td>
                        <td className="py-4 px-4 text-slate-500 text-[13px]">{row.territory}</td>
                        <td className="py-4 px-4 font-semibold text-slate-700 text-[13px]">{row.target}</td>
                        <td className="py-4 px-4 font-black text-slate-900 text-[13px]">{row.achieved}</td>
                        <td className="py-4 px-4 text-right">
                          <span className={cn("text-[13px] font-bold", row.isPositive ? "text-emerald-600" : "text-red-500")}>
                            {row.variance}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==========================================
            TAB 2: MR SECONDARY SALES APPROVALS
            ========================================== */}
        {activeTab === "MR_ORDERS" && (
          <div className="max-w-5xl mx-auto animate-in fade-in duration-300">
            {!isApproved ? (
              <>
                <div className="bg-[#111827] text-white px-6 py-5 rounded-2xl flex justify-between items-center shadow-md mb-6">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight">Pending MR Orders</h2>
                    <p className="text-slate-400 text-[13px] font-medium mt-0.5">Review secondary sales collected by MRs today before routing.</p>
                  </div>
                  <div className="text-right">
                    <p className="text-emerald-400 font-bold text-[10px] uppercase tracking-widest mb-0.5">Total Value</p>
                    <p className="text-2xl font-black">{formatMoney(grandTotal)}</p>
                  </div>
                </div>

                <div className="space-y-6 pb-24">
                  {ordersData.map((mr) => (
                    <div key={mr.mrId} className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                      <div className="bg-slate-50/50 px-5 py-4 border-b border-slate-100 flex justify-between items-center">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 shadow-sm">
                            <Users className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="text-base font-bold text-slate-900">{mr.mrName}</h3>
                            <p className="text-[11px] font-medium text-slate-500">{mr.territory} · {mr.orders.length} Orders</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">MR Total</p>
                          <p className="text-lg font-black text-slate-900">{formatMoney(mr.totalValue)}</p>
                        </div>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left">
                          <thead className="bg-white border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                            <tr>
                              <th className="py-3 px-5 w-1/4">Chemist Name</th>
                              <th className="py-3 px-5 w-1/4">Product & Qty</th>
                              <th className="py-3 px-5 w-1/4">Routed Stockist</th>
                              <th className="py-3 px-5 text-right w-1/4">Amount</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50">
                            {mr.orders.map((ord) => (
                              <tr key={ord.id} className="transition-colors hover:bg-slate-50/50">
                                <td className="py-4 px-5">
                                  <div className="flex items-center gap-2.5">
                                    <Store className="w-4 h-4 text-slate-400" />
                                    <span className="text-[13px] font-semibold text-slate-800">{ord.chemist}</span>
                                  </div>
                                </td>
                                <td className="py-4 px-5">
                                  <p className="text-[13px] font-bold text-slate-900">{ord.product}</p>
                                  <p className="text-[11px] font-medium text-slate-500 mt-0.5 flex items-center gap-1">
                                    <Package className="w-3 h-3" /> {ord.qty}
                                  </p>
                                </td>
                                <td className="py-4 px-5">
                                  <span className="inline-flex px-2 py-1 rounded border border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600">
                                    {ord.stockist}
                                  </span>
                                </td>
                                <td className="py-4 px-5 text-right text-[13px] font-bold text-slate-900">
                                  {formatMoney(ord.amount)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[90%] max-w-2xl bg-white border border-slate-200 p-4 rounded-2xl shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)] flex items-center justify-between z-50">
                  <div className="flex items-center gap-3 px-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    <div>
                      <p className="text-sm font-bold text-emerald-700">Ready for approval.</p>
                      <p className="text-[11px] font-medium text-slate-500">Orders will be forwarded to respective stockists immediately.</p>
                    </div>
                  </div>
                  <button 
                    onClick={handleApproveAll}
                    className="px-6 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-sm bg-emerald-500 text-white hover:bg-emerald-600 hover:shadow-md"
                  >
                    Approve & Route Orders <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </>
            ) : (
              <div className="bg-white border border-slate-200 rounded-3xl p-16 text-center shadow-sm h-[50vh] flex flex-col items-center justify-center animate-in zoom-in-95 duration-500">
                <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-100">
                  <Check className="w-8 h-8 text-emerald-500" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2 tracking-tight">{totalOrders} Orders Routed Successfully!</h2>
                <p className="text-[13px] font-medium text-slate-500 mb-8 max-w-sm mx-auto">
                  Stockists have been notified via SMS and email. MR targets have been instantly updated.
                </p>
                <button 
                  onClick={() => setActiveTab("SALES_DATA")}
                  className="bg-slate-900 text-white px-6 py-2.5 rounded-lg text-xs font-bold shadow-sm hover:bg-slate-800 transition"
                >
                  Return to Dashboard
                </button>
              </div>
            )}
          </div>
        )}

        {/* ==========================================
            TAB 3: MR REPORTS (DYNAMIC SPLIT VIEW)
            ========================================== */}
        {activeTab === "MR_REPORTS" && (
          <div className="flex flex-col lg:flex-row bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm h-[750px] animate-in fade-in">
            
            {/* Left Sidebar: Selectors & Visit List */}
            <div className="w-full lg:w-[320px] bg-[#FDFBF7] border-r border-slate-200 flex flex-col shrink-0">
              <div className="p-6">
                
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">
                  SELECT MR
                </label>
                <div className="relative mb-5">
                  <select 
                    value={selectedReportMR}
                    onChange={(e) => { 
                      const newMr = e.target.value;
                      setSelectedReportMR(newMr); 
                      if (MR_VISITS[newMr]?.length > 0) {
                        setSelectedVisitId(MR_VISITS[newMr][0].id); 
                      }
                    }}
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-[13px] font-bold text-slate-900 outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 shadow-sm cursor-pointer appearance-none"
                  >
                    {Object.keys(MR_VISITS).map(mr => <option key={mr} value={mr}>{mr}</option>)}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">
                  DATE OF REPORT
                </label>
                <div className="relative">
                  <input 
                    type="date" 
                    defaultValue="2026-09-14"
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-[13px] font-bold text-slate-900 outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 shadow-sm cursor-pointer transition appearance-none"
                  />
                  <Calendar className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {/* Dynamic Visit List */}
              <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-3">
                {MR_VISITS[selectedReportMR]?.map((visit) => (
                  <div 
                    key={visit.id}
                    onClick={() => setSelectedVisitId(visit.id)}
                    className={cn(
                      "p-4 rounded-xl border cursor-pointer transition-all", 
                      selectedVisitId === visit.id ? "bg-white border-blue-400 ring-1 ring-blue-400 shadow-sm" : "bg-transparent border-transparent hover:bg-slate-100"
                    )}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex gap-3">
                        <div className={cn("w-8 h-8 rounded-full flex items-center justify-center shrink-0 border", visit.type === "Doctor" ? "bg-amber-50 text-amber-600 border-amber-100" : "bg-purple-50 text-purple-600 border-purple-100")}>
                          {visit.type === "Doctor" ? <Stethoscope className="w-4 h-4" /> : <Store className="w-4 h-4" />}
                        </div>
                        <div>
                          <p className="text-[13px] font-bold text-slate-900">{visit.name}</p>
                          <p className="text-[11px] text-slate-500 font-medium mt-0.5">{visit.time}</p>
                        </div>
                      </div>
                      {visit.status === "Missed" ? (
                        <span className="text-[9px] font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded border border-red-100 tracking-wider">MISSED</span>
                      ) : (
                        <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 tracking-wider">VISITED</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT CONTENT: Detailed Scrollable View */}
            <div className="flex-1 overflow-y-auto bg-white p-8 lg:p-12 custom-scrollbar relative">
              
              {(() => {
                const visit = MR_VISITS[selectedReportMR]?.find(v => v.id === selectedVisitId);
                if (!visit) return <div className="text-center text-slate-500">Select a visit</div>;

                return (
                  <>
                    <div className="flex justify-between items-start mb-10">
                      <div>
                        <h2 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
                          {visit.type === "Doctor" ? <Stethoscope className="w-7 h-7 text-amber-500" /> : <Store className="w-7 h-7 text-purple-500" />}
                          {visit.name}
                        </h2>
                        <p className="text-[14px] font-medium text-slate-500 mt-2">{visit.code} • {visit.spec}</p>
                      </div>
                      <div className="text-right">
                        <span className={cn("inline-flex px-3 py-1 text-[11px] font-bold rounded-md uppercase tracking-wider mb-2 border", visit.status === "Completed" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-red-50 text-red-600 border-red-200")}>
                          {visit.status === "Completed" ? "Report Submitted" : "Visit Missed"}
                        </span>
                        <p className="text-[13px] font-bold text-slate-500 flex items-center justify-end gap-1.5"><Clock className="w-4 h-4 text-slate-400" /> {visit.time}</p>
                      </div>
                    </div>

                    {visit.status === "Missed" ? (
                      <div className="bg-red-50/50 border border-red-100 rounded-[1rem] p-8 mt-2">
                        <h3 className="text-[11px] font-bold text-red-500 uppercase tracking-widest mb-3 flex items-center gap-2"><AlertTriangle className="w-4 h-4"/> REASON FOR MISSED VISIT</h3>
                        <p className="text-sm text-slate-700 font-medium leading-relaxed">{visit.reason}</p>
                      </div>
                    ) : (
                      <div className="space-y-10 animate-in fade-in slide-in-from-bottom-2">
                        
                        {/* HCP / CHEMIST QUESTIONNAIRE */}
                        {visit.questionnaire && (
                          <div className="bg-slate-50 border border-slate-100 rounded-[1.25rem] p-8">
                            <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                              <FileText className="w-4 h-4" /> {visit.type === "Doctor" ? "HCP QUESTIONNAIRE" : "CHEMIST QUESTIONNAIRE"}
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              {visit.questionnaire.map((item: any, idx: number) => (
                                <div key={idx} className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-relaxed mb-2">{item.q}</p>
                                  <p className="text-[14px] font-bold text-slate-900 leading-snug">{item.a}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* QUICK NOTES */}
                        {visit.quickNotes && (
                          <div>
                            <h3 className="text-[11px] font-bold text-amber-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                              <CheckCircle2 className="w-4 h-4" /> QUICK NOTES & OUTCOMES
                            </h3>
                            <div className="bg-white border border-slate-100 shadow-sm rounded-xl p-6">
                              <ul className="space-y-3">
                                {Array.isArray(visit.quickNotes) ? visit.quickNotes.map((note: string, idx: number) => (
                                  <li key={idx} className="flex items-start gap-3">
                                    <div className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 shrink-0" />
                                    <span className="text-[14px] font-medium text-slate-700 leading-relaxed">{note}</span>
                                  </li>
                                )) : (
                                  <p className="text-[14px] font-medium text-slate-700 leading-relaxed">{visit.quickNotes}</p>
                                )}
                              </ul>
                            </div>
                          </div>
                        )}

                        {/* CHEMIST QUESTIONNAIRE (Appears for Doctors who have associated chemist feedback) */}
                        {visit.chemistQuestionnaire && (
                          <div className="bg-purple-50/50 border border-purple-100/60 rounded-[1.25rem] p-8">
                            <h3 className="text-[11px] font-bold text-purple-500 uppercase tracking-widest mb-6 flex items-center gap-2">
                              <Store className="w-4 h-4" /> ASSOCIATED CHEMIST FEEDBACK
                            </h3>
                            <div className="space-y-4">
                              {visit.chemistQuestionnaire.map((item: any, idx: number) => (
                                <div key={idx} className="bg-white p-5 rounded-xl border border-purple-50 shadow-sm">
                                  <p className="text-[10px] font-bold text-purple-400 uppercase tracking-widest leading-relaxed mb-2">{item.q}</p>
                                  <p className="text-[14px] font-bold text-slate-900 leading-snug">{item.a}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                      </div>
                    )}
                  </>
                );
              })()}
            </div>

          </div>
        )}

        {/* ==========================================
            TAB 4: MY JOINT REPORT (SPLIT PANE SUMMARY)
            ========================================== */}
        {activeTab === "JOINT_REPORTS" && (
          <div className="flex bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm h-[650px] animate-in fade-in">
            
            {/* LEFT SIDEBAR: Teams & Weeks */}
            <div className="w-[320px] bg-slate-50/50 border-r border-slate-100 flex flex-col shrink-0">
              
              <div className="p-4 px-5 border-b border-slate-200/60 flex items-center justify-between bg-white">
                 <button className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition">
                   <ChevronLeft className="w-5 h-5" />
                 </button>
                 <div className="text-center">
                   <p className="text-[13px] font-bold text-slate-900">Sept Week 1</p>
                   <p className="text-[10px] font-medium text-slate-500 mt-0.5">Aug 31 - Sept 6</p>
                 </div>
                 <button className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition">
                   <ChevronRight className="w-5 h-5" />
                 </button>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-1">
                <div 
                  onClick={() => setSelectedJointMR("Priya Nair")}
                  className={cn("p-4 rounded-xl border cursor-pointer transition-all", selectedJointMR === "Priya Nair" ? "bg-white border-blue-200 ring-1 ring-blue-500 shadow-sm" : "bg-transparent border-transparent hover:bg-white")}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-[11px] shrink-0 border border-blue-100">
                        PN
                      </div>
                      <div>
                        <p className="text-[13px] font-bold text-slate-900">Priya Nair</p>
                        <p className="text-[11px] text-slate-500 font-medium mt-0.5">BLR/cen/01</p>
                      </div>
                    </div>
                    <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-sm border border-emerald-100 tracking-wider">
                      SUBMITTED
                    </span>
                  </div>
                </div>

                <div 
                  onClick={() => setSelectedJointMR("Kavita Iyer")}
                  className={cn("p-4 rounded-xl border cursor-pointer transition-all", selectedJointMR === "Kavita Iyer" ? "bg-white border-blue-200 ring-1 ring-blue-500 shadow-sm" : "bg-transparent border-transparent hover:bg-white")}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center font-bold text-[11px] shrink-0 border border-slate-200">
                        KI
                      </div>
                      <div>
                        <p className="text-[13px] font-bold text-slate-900">Kavita Iyer</p>
                        <p className="text-[11px] text-slate-500 font-medium mt-0.5">BLR/nor/02</p>
                      </div>
                    </div>
                    <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-sm border border-emerald-100 tracking-wider">
                      SUBMITTED
                    </span>
                  </div>
                </div>

                <div 
                  onClick={() => setSelectedJointMR("Farhan Sheikh")}
                  className={cn("p-4 rounded-xl border cursor-pointer transition-all", selectedJointMR === "Farhan Sheikh" ? "bg-white border-blue-200 ring-1 ring-blue-500 shadow-sm" : "bg-transparent border-transparent hover:bg-white")}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center font-bold text-[11px] shrink-0 border border-slate-200">
                        FS
                      </div>
                      <div>
                        <p className="text-[13px] font-bold text-slate-900">Farhan Sheikh</p>
                        <p className="text-[11px] text-slate-500 font-medium mt-0.5">BLR/oar/03</p>
                      </div>
                    </div>
                    <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-sm border border-emerald-100 tracking-wider">
                      SUBMITTED
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-transparent hover:bg-white cursor-pointer transition-all">
                  <div className="flex justify-between items-start">
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center font-bold text-[11px] shrink-0 border border-slate-200">
                        AR
                      </div>
                      <div>
                        <p className="text-[13px] font-bold text-slate-900">Ananya Rao</p>
                        <p className="text-[11px] text-slate-500 font-medium mt-0.5">BLR/wes/06</p>
                      </div>
                    </div>
                    <span className="text-[9px] font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded-sm border border-red-100 tracking-wider">
                      OVERDUE
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT CONTENT: Joint Visit Summary */}
            <div className="flex-1 overflow-y-auto bg-white p-10 custom-scrollbar relative">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h2 className="text-3xl font-bold text-slate-900 tracking-tight">{selectedJointMR}</h2>
                  <p className="text-[13px] font-medium text-slate-400 mt-1.5">BLR/cen/01 • Sept Week 1 joint-visit summary</p>
                </div>
                <span className="inline-flex px-3 py-1 bg-emerald-50 text-emerald-600 text-[11px] font-bold rounded-md">
                  Report submitted
                </span>
              </div>

              {/* Blue Executive Summary Box */}
              <div className="bg-[#F8FAFC] rounded-[1rem] p-8 mb-10">
                <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-5">EXECUTIVE SUMMARY</h3>
                <div className="space-y-4 text-[14px] text-slate-700 leading-relaxed font-medium">
                  <p>
                    This week I accompanied MR Sneha to visit Dr. Deshpande (Neurology) in Bengaluru Central. The call covered protocol adherence and stock visibility on the shelf; the clinic was receptive and we left a focused literature pack for the consulting room.
                  </p>
                  <p>
                    On Sept 2 I joined MR Meera for Dr. Khanna. We reviewed last week's sample consumption and locked a follow-up for the coming cycle. Joint presence helped close a few open questions the MR could not settle alone.
                  </p>
                  <p>
                    Sept Week 1 also included a stop with MR Rajesh at Dr. Nambiar. Overall coverage across the micro-areas stayed on plan; I have flagged any thin pockets to the MRs for next week's route. Full field logs from each accompanied day are attached below as internal records.
                  </p>
                </div>
              </div>

              {/* Forwarded Logs */}
              <div>
                <h3 className="text-[14px] font-bold text-slate-900 mb-5">Forwarded MR Field Logs</h3>
                <div className="flex flex-wrap gap-3">
                  <button className="flex items-center gap-2.5 px-5 py-2.5 bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50 rounded-full text-[13px] font-bold text-slate-700 hover:text-blue-700 transition shadow-sm">
                    <Activity className="w-4 h-4 text-blue-500" /> MR Sneha — Route Log (Aug 31)
                  </button>
                  <button className="flex items-center gap-2.5 px-5 py-2.5 bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50 rounded-full text-[13px] font-bold text-slate-700 hover:text-blue-700 transition shadow-sm">
                    <Activity className="w-4 h-4 text-blue-500" /> MR Meera — Route Log (Sept 2)
                  </button>
                  <button className="flex items-center gap-2.5 px-5 py-2.5 bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50 rounded-full text-[13px] font-bold text-slate-700 hover:text-blue-700 transition shadow-sm">
                    <Activity className="w-4 h-4 text-blue-500" /> MR Rajesh — Route Log (Sept 3)
                  </button>
                </div>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}