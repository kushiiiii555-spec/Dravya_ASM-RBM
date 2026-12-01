"use client";

import React, { useState, useEffect } from "react";
import { Mail, Lock, ArrowRight, ShieldCheck, User } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<"LOGIN" | "SIGNUP">("LOGIN");

  // Trigger the entrance animations on mount
  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center relative overflow-hidden font-sans">
      
      {/* --- DYNAMIC AMBIENT BACKGROUND --- */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className={cn(
          "absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-amber-200/40 blur-[100px] transition-all duration-[2000ms] ease-out",
          isLoaded ? "translate-x-10 translate-y-10 scale-100 opacity-100" : "-translate-x-20 -translate-y-20 scale-50 opacity-0"
        )}></div>
        <div className={cn(
          "absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-blue-200/40 blur-[120px] transition-all duration-[2500ms] ease-out delay-300",
          isLoaded ? "-translate-x-10 -translate-y-10 scale-100 opacity-100" : "translate-x-20 translate-y-20 scale-50 opacity-0"
        )}></div>
      </div>

      {/* --- MAIN AUTH CARD --- */}
      <div className={cn(
        "z-10 w-full max-w-md bg-white/80 backdrop-blur-xl border border-white rounded-[2rem] shadow-2xl p-10 flex flex-col items-center transition-all duration-1000 ease-out",
        isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
      )}>
        
        {/* LOGO ANIMATION */}
        <div className={cn(
          "flex flex-col items-center mb-8 transition-all duration-1000 delay-300 ease-out",
          isLoaded ? "opacity-100 scale-100" : "opacity-0 scale-50"
        )}>
          <div className="w-20 h-20 rounded-full bg-white shadow-xl shadow-amber-500/10 border-4 border-amber-50 flex items-center justify-center mb-4 relative group">
            {/* Spinning background effect on hover */}
            <div className="absolute inset-0 rounded-full border border-amber-200 border-dashed animate-[spin_10s_linear_infinite] group-hover:border-amber-400 transition-colors"></div>
            {/* Inner Logo Icon */}
            <ShieldCheck className="w-10 h-10 text-amber-500 z-10" />
          </div>
          <h1 className="text-3xl font-black text-[#0F172A] tracking-tight">DRAVYA HEALTH</h1>
          <p className="text-[11px] font-bold text-amber-500 tracking-[0.2em] uppercase mt-1">Area Manager Hub</p>
        </div>

        {/* TAB TOGGLE */}
        <div className={cn(
          "w-full flex bg-slate-100/80 p-1 rounded-xl mb-8 transition-all duration-700 delay-500",
          isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        )}>
          <button 
            onClick={() => setActiveTab("LOGIN")}
            className={cn(
              "flex-1 py-2 rounded-lg text-[13px] font-bold transition-all",
              activeTab === "LOGIN" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
            )}
          >
            Login
          </button>
          <button 
            onClick={() => setActiveTab("SIGNUP")}
            className={cn(
              "flex-1 py-2 rounded-lg text-[13px] font-bold transition-all",
              activeTab === "SIGNUP" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
            )}
          >
            Sign Up
          </button>
        </div>

        {/* FORM */}
        <form className="w-full flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
          
          {activeTab === "SIGNUP" && (
            <div className={cn(
              "relative transition-all duration-700 delay-[600ms]",
              isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}>
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Full Name" 
                className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-xl text-[14px] font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all shadow-sm"
              />
            </div>
          )}

          <div className={cn(
            "relative transition-all duration-700 delay-[700ms]",
            isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          )}>
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="email" 
              placeholder="Email Address" 
              className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-xl text-[14px] font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all shadow-sm"
            />
          </div>

          <div className={cn(
            "relative transition-all duration-700 delay-[800ms]",
            isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          )}>
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="password" 
              placeholder="Password" 
              className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-xl text-[14px] font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all shadow-sm"
            />
          </div>

          {activeTab === "LOGIN" && (
            <div className={cn(
              "flex justify-end transition-all duration-700 delay-[900ms]",
              isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}>
              <a href="#" className="text-[12px] font-bold text-amber-600 hover:text-amber-700">Forgot Password?</a>
            </div>
          )}

          {/* BUTTON (Links directly to your directory/overview) */}
          <Link 
            href="/directory"
            className={cn(
              "mt-4 w-full bg-[#0F172A] hover:bg-slate-800 text-white rounded-xl py-4 flex items-center justify-center gap-2 text-[14px] font-bold shadow-lg shadow-slate-900/20 transition-all duration-700 delay-[1000ms] group hover:scale-[1.02]",
              isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
          >
            {activeTab === "LOGIN" ? "Secure Login" : "Create Account"} 
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </form>

      </div>
    </div>
  );
}