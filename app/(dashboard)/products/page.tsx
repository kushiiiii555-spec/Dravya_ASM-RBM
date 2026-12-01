"use client";

import React, { useState } from "react";
import { Search, Filter, Image as ImageIcon, Package } from "lucide-react";
import { cn } from "@/lib/utils";

// --- MOCK DATA FROM ORDER SHEET ---
const PRODUCTS = [
  { id: 1, name: "PNEUMABUD RESPULES", packing: "5x2 ml", category: "Respiratory" },
  { id: 2, name: "PNEUMAPRA-L RESPULES", packing: "5x2.5 ml", category: "Respiratory" },
  { id: 3, name: "PNEUMAFOR RESPULES", packing: "5x2 ml", category: "Respiratory" },
  { id: 4, name: "PNEUMALEV RESPULES", packing: "5x2.5 ml", category: "Respiratory" },
  { id: 5, name: "PNEUMANEB 3% RESPULES", packing: "1x4 ml", category: "Respiratory" },
  { id: 6, name: "PNEUMALEV 0.63 RESPULES", packing: "5x2.5 ml", category: "Respiratory" },
  { id: 7, name: "DRAMONT LC TABLETS", packing: "10's", category: "Anti-Infective" },
  { id: 8, name: "DRAMONT LC KIDS SYRUP", packing: "60 ml", category: "Pediatrics" },
  { id: 9, name: "DRAX LS SYRUP", packing: "100 ml", category: "General" },
  { id: 10, name: "DRAX DX SYRUP", packing: "100 ml", category: "General" },
  { id: 11, name: "DRAX LS JUNIOR DROPS", packing: "15 ml", category: "Pediatrics" },
  { id: 12, name: "DROFOL B12 TABLETS", packing: "15's", category: "Neurology" },
  { id: 13, name: "CARNOXYL Q300", packing: "15's", category: "Cardiology" },
  { id: 14, name: "EXAPRO", packing: "10 x 5 ml", category: "General" },
  { id: 15, name: "ZYVIFOL FORTE TABLETS", packing: "10's", category: "Gynecology" },
];

const CATEGORIES = [
  "All Products", 
  "Gynecology", 
  "Urology", 
  "Cardiology", 
  "Diabetology", 
  "Orthopedics", 
  "Anti-Infective", 
  "Neurology"
];

export default function ProductsPage() {
  const [activeTab, setActiveTab] = useState("All Products");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredProducts = PRODUCTS.filter((product) => 
    product.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#FDFBF7] font-sans text-slate-800">
      
      {/* HEADER */}
      <div className="px-8 pt-6 pb-4 border-b border-slate-200/60 flex items-center justify-between sticky top-0 bg-[#FDFBF7] z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center border border-orange-100 shrink-0">
            <Package className="text-orange-500 w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#0F172A] tracking-tight">Product Portfolio</h1>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">Browse and manage medical product catalogs</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by product name or category"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 bg-slate-50/50 border border-slate-200 rounded-lg text-[13px] font-medium w-72 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>
          <button className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg text-[13px] font-bold shadow-sm hover:bg-slate-50 transition-colors">
            <Filter className="w-4 h-4" /> Categories
          </button>
        </div>
      </div>

      {/* CATEGORY TABS */}
      <div className="px-8 py-5 border-b border-slate-100">
        <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveTab(cat)}
              className={cn(
                "px-5 py-2 rounded-full text-[13px] font-bold whitespace-nowrap transition-colors",
                activeTab === cat 
                  ? "bg-[#0F172A] text-white shadow-sm" 
                  : "bg-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-100"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* PRODUCT GRID */}
      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {filteredProducts.map((product) => (
            
            /* OUTER SKETCH CONTAINER */
            <div 
              key={product.id} 
              className="bg-white rounded-[1.5rem] p-3 border border-slate-200 shadow-sm hover:shadow-md transition-all group"
            >
              {/* INNER BORDERED CONTAINER */}
              <div className="border border-slate-200 rounded-[1rem] overflow-hidden relative flex flex-col h-full bg-white">
                
                {/* 1. TOP IMAGE BOX */}
                <div className="h-[180px] bg-slate-50/50 flex flex-col items-center justify-center border-b border-slate-200 relative">
                  <ImageIcon className="w-12 h-12 text-slate-200 mb-2 transition-transform group-hover:scale-110" />
                </div>

                {/* 2. OVERLAPPING PACKING BADGE */}
                <div className="absolute right-3 top-[166px] bg-[#0F172A] border border-[#0F172A] text-white text-[11px] font-bold px-3 py-1 rounded shadow-md z-10">
                  {product.packing}
                </div>

                {/* 3. BOTTOM PRODUCT NAME BOX */}
                <div className="p-4 pt-6 pb-5 flex-1 flex items-start">
                  <h3 className="text-[14px] font-bold text-slate-900 leading-tight">
                    {product.name}
                  </h3>
                </div>

              </div>
            </div>

          ))}
        </div>
      </div>

    </div>
  );
}