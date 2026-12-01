"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronRight, FilePlus, Save } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";

// Matching the specific MRs from your workflow
const initialEntries = [
  { id: 1, name: "Rajesh", target: "", sales: "" },
  { id: 2, name: "Meera", target: "", sales: "" },
  { id: 3, name: "Roshni", target: "", sales: "" },
];

export default function NewEntrySalesPage() {
  const [entries, setEntries] = useState(initialEntries);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [activeMR, setActiveMR] = useState("");

  // Product entry state pre-filled with the categories from your sketch
  const [productEntries, setProductEntries] = useState([
    { id: 1, product: "", category: "Cardiologist", units: "" },
    { id: 2, product: "", category: "Gynac", units: "" },
    { id: 3, product: "", category: "Pediatrician", units: "" },
  ]);

  const handleUpdateEntry = (id: number, field: string, value: string) => {
    setEntries(entries.map(e => e.id === id ? { ...e, [field]: value } : e));
  };

  const handleUpdateProduct = (id: number, field: string, value: string) => {
    setProductEntries(productEntries.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  const openProductEntry = (mrName: string) => {
    setActiveMR(mrName);
    setIsProductModalOpen(true);
  };

  const handleSaveProducts = () => {
    setIsProductModalOpen(false);
    // Reset inputs after entering
    setProductEntries([
      { id: 1, product: "", category: "Cardiologist", units: "" },
      { id: 2, product: "", category: "Gynac", units: "" },
      { id: 3, product: "", category: "Pediatrician", units: "" },
    ]);
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#FDFBF7] p-8">
      {/* Header and Back Button */}
      <div className="mb-6 flex items-center gap-4">
        <Link href="/sales" className="p-2 bg-white rounded-full shadow-sm hover:bg-amber-50 transition border border-slate-100">
          <ArrowLeft className="w-5 h-5 text-slate-700" />
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          New Entry Sales <FilePlus className="w-5 h-5 text-amber-500" />
        </h1>
      </div>

      {/* Main Table from Sketch */}
      <Card className="bg-white border-none shadow-sm rounded-2xl overflow-hidden max-w-4xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-sm text-slate-500 tracking-wide">
              <th className="px-6 py-4 font-bold w-1/3">MR name</th>
              <th className="px-6 py-4 font-bold w-1/3">Target</th>
              <th className="px-6 py-4 font-bold w-1/3">Sales entry</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {entries.map((mr) => (
              <tr key={mr.id} className="hover:bg-amber-50/30 transition group">
                {/* MR Name Column */}
                <td className="px-6 py-5 text-base font-bold text-slate-900">
                  <span className="text-slate-400 mr-2">{mr.id})</span> {mr.name}
                </td>
                
                {/* Target Input Column */}
                <td className="px-6 py-5">
                  <Input 
                    value={mr.target}
                    onChange={(e) => handleUpdateEntry(mr.id, 'target', e.target.value)}
                    placeholder="enter target"
                    className="h-10 text-sm font-bold text-slate-700 border-slate-200 focus:ring-amber-500 w-full max-w-[200px] bg-white shadow-sm" 
                  />
                </td>
                
                {/* Sales Entry Input & Floating Action Button */}
                <td className="px-6 py-5">
                  <div className="flex items-center gap-2">
                    <Input 
                      value={mr.sales}
                      onChange={(e) => handleUpdateEntry(mr.id, 'sales', e.target.value)}
                      placeholder="enter sales"
                      className="h-10 text-sm font-bold text-slate-700 border-slate-200 focus:ring-amber-500 w-full max-w-[200px] bg-white shadow-sm" 
                    />
                    <Button 
                      variant="outline" 
                      size="icon" 
                      onClick={() => openProductEntry(mr.name)}
                      className="h-10 w-10 shrink-0 border-slate-200 text-slate-500 hover:text-amber-700 hover:bg-amber-100 hover:border-amber-300 shadow-sm transition"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {/* Floating Screen / Modal for Product Entries */}
      <Modal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        title="Product Entry"
        description={`Entering data for MR: ${activeMR}`}
      >
        <div className="mt-4 space-y-4">
          <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-3 px-4 font-bold border-r border-slate-200 w-1/3">Product</th>
                  <th className="py-3 px-4 font-bold border-r border-slate-200 w-1/3">Category</th>
                  <th className="py-3 px-4 font-bold w-1/3">Sales Units</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {productEntries.map((prod) => (
                  <tr key={prod.id}>
                    {/* Product Input */}
                    <td className="p-0 border-r border-slate-100">
                      <Input 
                        placeholder="enter"
                        value={prod.product}
                        onChange={(e) => handleUpdateProduct(prod.id, 'product', e.target.value)}
                        className="h-12 border-0 rounded-none focus-visible:ring-1 focus-visible:ring-amber-500 focus-visible:ring-inset bg-transparent px-4 font-medium" 
                      />
                    </td>
                    {/* Category Input (Pre-filled from sketch but editable) */}
                    <td className="p-0 border-r border-slate-100">
                      <Input 
                        placeholder="category"
                        value={prod.category}
                        onChange={(e) => handleUpdateProduct(prod.id, 'category', e.target.value)}
                        className="h-12 border-0 rounded-none focus-visible:ring-1 focus-visible:ring-amber-500 focus-visible:ring-inset bg-transparent px-4 font-medium text-slate-500" 
                      />
                    </td>
                    {/* Units Input */}
                    <td className="p-0">
                      <Input 
                        placeholder="enter"
                        value={prod.units}
                        type="number"
                        onChange={(e) => handleUpdateProduct(prod.id, 'units', e.target.value)}
                        className="h-12 border-0 rounded-none focus-visible:ring-1 focus-visible:ring-amber-500 focus-visible:ring-inset bg-transparent px-4 font-bold text-slate-900" 
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Enter Button at Bottom Right */}
          <div className="flex justify-end pt-2">
            <Button 
              onClick={handleSaveProducts}
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-8 h-10 shadow-sm"
            >
              Enter
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}