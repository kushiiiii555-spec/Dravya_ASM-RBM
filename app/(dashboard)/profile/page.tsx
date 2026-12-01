"use client";

import { useState } from "react";
import { 
  ShieldCheck, 
  Save, 
  LogOut, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Briefcase,
  Calendar,
  Lock,
  KeyRound
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ProfilePage() {
  // Mock State for Form
  const [formData, setFormData] = useState({
    fullName: "Rohan Desai",
    email: "rohan.desai@dravya.health",
    phone: "+91 98765 43210",
    area: "Bengaluru East Area",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#FDFBF7] p-8 overflow-y-auto">
      
      {/* Top Action Header */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Area Manager Profile</h1>
          <p className="text-xs font-semibold text-slate-500 mt-1">
            Dravya Healthcare • Manager Level
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            className="text-rose-600 border-rose-200 bg-white hover:bg-rose-50 hover:text-rose-700 font-bold shadow-sm"
          >
            <LogOut className="w-4 h-4 mr-2" /> Sign Out
          </Button>
          <Button 
            className="bg-amber-500 hover:bg-amber-600 text-white font-bold shadow-sm"
          >
            <Save className="w-4 h-4 mr-2" /> Save Profile
          </Button>
        </div>
      </div>

      {/* Main Profile Content */}
      <div className="max-w-6xl space-y-6">
        
        {/* Hero Banner Card */}
        <Card className="bg-white border-slate-200 shadow-sm rounded-3xl overflow-hidden">
          {/* Top Amber Banner */}
          <div className="h-32 bg-gradient-to-r from-amber-400 to-amber-500 relative">
            <div className="absolute inset-0 bg-[radial-gradient(#ffffff33_1px,transparent_1px)] [background-size:16px_16px] opacity-30"></div>
            <Badge className="absolute top-5 left-6 bg-white/20 hover:bg-white/30 text-slate-900 font-black border-none shadow-none backdrop-blur-sm px-3 py-1 text-xs">
              ID: DH-AM-402
            </Badge>
          </div>
          
          {/* Profile Info Overlay */}
          <div className="px-8 pb-8 relative flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-end gap-6 -mt-12 relative z-10">
              <div className="w-28 h-28 rounded-2xl bg-slate-900 text-white flex items-center justify-center text-4xl font-black border-4 border-white shadow-md shrink-0">
                RD
              </div>
              <div className="mb-1">
                <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                  {formData.fullName} 
                  <ShieldCheck className="w-6 h-6 text-emerald-500" />
                </h2>
                <p className="text-sm font-bold text-slate-500 flex items-center gap-1.5 mt-1">
                  <Briefcase className="w-4 h-4" /> Area Manager • Karnataka Division
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Detailed Info Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Editable Form (Takes 2 columns) */}
          <Card className="bg-white border-slate-200 shadow-sm rounded-3xl lg:col-span-2">
            <div className="p-6 border-b border-slate-100 bg-slate-50/50">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <User className="w-4 h-4 text-amber-500" /> Personal Details
              </h3>
            </div>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" /> Full Name
                  </label>
                  <Input 
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="bg-slate-50 border-slate-200 font-semibold text-slate-900 focus:ring-amber-500 h-11 rounded-xl shadow-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5" /> Contact Number
                  </label>
                  <Input 
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="bg-slate-50 border-slate-200 font-semibold text-slate-900 focus:ring-amber-500 h-11 rounded-xl shadow-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" /> Official Email <span className="text-[10px] text-slate-400 normal-case ml-1">(Read-only)</span>
                  </label>
                  <Input 
                    readOnly
                    name="email"
                    value={formData.email}
                    className="bg-slate-100 border-slate-200 font-semibold text-slate-500 cursor-not-allowed h-11 rounded-xl shadow-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" /> Assigned Area
                  </label>
                  <Input 
                    readOnly
                    name="area"
                    value={formData.area}
                    className="bg-slate-100 border-slate-200 font-semibold text-slate-500 cursor-not-allowed h-11 rounded-xl shadow-sm"
                  />
                </div>

              </div>
            </CardContent>
          </Card>

          {/* Right Column: Read-Only Stats & Security */}
          <div className="space-y-6 lg:col-span-1">
            
            {/* Scope & Clearance Card */}
            <Card className="bg-white border-slate-200 shadow-sm rounded-3xl overflow-hidden">
              <div className="p-5 border-b border-slate-100 bg-slate-50/50">
                <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" /> Scope & Clearance
                </h3>
              </div>
              <div className="p-5 space-y-4 divide-y divide-slate-100">
                <div className="flex items-center justify-between pb-3">
                  <span className="text-xs font-bold text-slate-500">Supervised Reps</span>
                  <span className="text-sm font-black text-slate-900">20 Active MRs</span>
                </div>
                <div className="flex items-center justify-between py-3">
                  <span className="text-xs font-bold text-slate-500">Zonal Territory</span>
                  <span className="text-sm font-black text-slate-900">Bengaluru East</span>
                </div>
                <div className="flex items-center justify-between py-3">
                  <span className="text-xs font-bold text-slate-500">Joined Date</span>
                  <span className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" /> Jan 2024
                  </span>
                </div>
                <div className="flex items-center justify-between pt-3">
                  <span className="text-xs font-bold text-slate-500">Clearance Level</span>
                  <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 font-bold hover:bg-emerald-50">
                    Admin Verified
                  </Badge>
                </div>
              </div>
            </Card>

            {/* Security Section */}
            <Card className="bg-slate-900 border-none shadow-sm rounded-3xl overflow-hidden text-white">
              <div className="p-5 border-b border-slate-800 flex items-center gap-2">
                <Lock className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-black">Security Settings</h3>
              </div>
              <div className="p-5">
                <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                  Your account is protected with 2FA. To update your password, please verify your identity.
                </p>
                <Button variant="outline" className="w-full bg-slate-800 text-white border-slate-700 hover:bg-slate-700 hover:text-white font-bold shadow-none">
                  <KeyRound className="w-4 h-4 mr-2" /> Change Password
                </Button>
              </div>
            </Card>

          </div>
        </div>
      </div>
    </div>
  );
}