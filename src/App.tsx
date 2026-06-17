import React, { useState } from "react";
import { ArchitectureTab } from "./components/ArchitectureTab";
import { DatabaseTab } from "./components/DatabaseTab";
import { ComposeTab } from "./components/ComposeTab";
import { CampusEngineTab } from "./components/CampusEngineTab";
import { 
  Compass, LayoutGrid, Database, Smartphone, ShieldCheck, HeartHandshake, Laptop, 
  MapPin, Coins, Sparkles, BookOpen, ExternalLink, GraduationCap
} from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"arch" | "db" | "compose" | "campus">("arch");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans" id="campus-ride-portal">
      {/* 1. Header Navigation Bar */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            
            {/* Visual Brand Logo */}
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#009663] flex items-center justify-center shadow-md shadow-emerald-900/35 relative">
                <Compass className="w-5 h-5 text-white animate-spin-slow" />
              </div>
              <div>
                <span className="text-base font-extrabold font-mono tracking-tight text-white flex items-center gap-1.5">
                  CAMPUS RIDE
                </span>
                <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider block -mt-1 font-mono">
                  Ghana Student Portal
                </span>
              </div>
            </div>

            {/* Quick Status Pill */}
            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-1.5 bg-slate-800 border border-slate-750 p-1 px-2.5 rounded-full text-xs text-slate-300 font-mono">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
                <span>SYSTEM STATE: LIVE</span>
              </div>
            </div>

          </div>
        </div>
      </header>

      {/* 2. Brand Hero Segment */}
      <section className="bg-gradient-to-r from-slate-900 via-[#003823] to-slate-900 text-white py-10 px-4 shadow-md relative overflow-hidden">
        {/* Dynamic visual overlay */}
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#ffffff_1.2px,transparent_1.2px)] [background-size:16px_16px]"></div>
        
        <div className="max-w-7xl mx-auto text-center space-y-3 relative z-10">
          <div className="inline-flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full text-xs text-emerald-300 font-bold tracking-wide font-mono">
            <GraduationCap className="w-4 h-4 text-emerald-400" />
            <span>EXPERT FULL-STACK INTERACTIVE WORKSPACE</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-mono tracking-tight leading-none text-white">
            Campus Ride Mobile Lead Workspace
          </h1>
          <p className="text-sm max-w-2xl mx-auto text-slate-300 leading-relaxed font-sans">
            A production-ready implementation, design-color matrix, dynamic WebSockets coordinate tracker simulator, and PostgreSQL PostGIS database blueprint for university ride-hailing in Ghana.
          </p>
        </div>
      </section>

      {/* 3. Interactive Metrics Bar */}
      <section className="bg-white border-b border-slate-200 py-3 px-4 shadow-sm">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex items-center gap-2.5 p-2 px-3 border-r border-slate-100 last:border-none">
            <Laptop className="w-5 h-5 text-[#009663]" id="metric-architecture" />
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Architecture</p>
              <p className="text-xs font-semibold text-slate-800 font-mono">Clean MVVM / NodeESM</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 p-2 px-3 border-r border-slate-100 last:border-none">
            <Database className="w-5 h-5 text-[#009663]" id="metric-database" />
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Database Engine</p>
              <p className="text-xs font-semibold text-slate-800 font-mono">PostgreSQL + PostGIS</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 p-2 px-3 border-r border-slate-100 last:border-none">
            <Coins className="w-5 h-5 text-[#009663]" id="metric-gateway" />
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Ghana Gateway</p>
              <p className="text-xs font-semibold text-slate-800 font-mono">Paystack MoMo API</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 p-2 px-3 last:border-none">
            <Smartphone className="w-5 h-5 text-[#009663]" id="metric-screens" />
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">UI Composites</p>
              <p className="text-xs font-semibold text-slate-800 font-mono">Jetpack Compose M3</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Tab Navigation Links */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        
        {/* Workspace Tab Switcher container */}
        <div className="flex overflow-x-auto pb-1.5 scrollbar-thin gap-2 border-b border-slate-200">
          <button
            onClick={() => setActiveTab("arch")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs sm:text-xs font-bold font-mono tracking-wider transition-all whitespace-nowrap ${
              activeTab === "arch"
                ? "bg-slate-900 text-white border-b-2 border-[#009663]"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            <span>1. PROJECT ARCHITECTURE</span>
          </button>
          
          <button
            onClick={() => setActiveTab("db")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs sm:text-xs font-bold font-mono tracking-wider transition-all whitespace-nowrap ${
              activeTab === "db"
                ? "bg-slate-900 text-white border-b-2 border-[#009663]"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"
            }`}
          >
            <Database className="w-4 h-4" />
            <span>2. SCHEMAS & PAYLOADS</span>
          </button>

          <button
            onClick={() => setActiveTab("compose")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs sm:text-xs font-bold font-mono tracking-wider transition-all whitespace-nowrap ${
              activeTab === "compose"
                ? "bg-slate-900 text-white border-b-2 border-[#009663]"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>3. COMPOSE SIMULATOR</span>
          </button>

          <button
            onClick={() => setActiveTab("campus")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs sm:text-xs font-bold font-mono tracking-wider transition-all whitespace-nowrap ${
              activeTab === "campus"
                ? "bg-slate-900 text-white border-b-2 border-[#009663]"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>4. CAMPUS ROUTING ENGINE</span>
          </button>
        </div>

        {/* 5. Render active Workspace Panel */}
        <div className="bg-transparent" id="active-tab-content">
          {activeTab === "arch" && <ArchitectureTab />}
          {activeTab === "db" && <DatabaseTab />}
          {activeTab === "compose" && <ComposeTab />}
          {activeTab === "campus" && <CampusEngineTab />}
        </div>
      </main>

      {/* 6. Footer block */}
      <footer className="bg-slate-900 border-t border-slate-850 py-8 px-4 text-slate-400 text-xs text-center font-mono mt-10">
        <div className="max-w-7xl mx-auto space-y-3">
          <div className="flex justify-center gap-6 text-slate-300">
            <span className="flex items-center gap-1"><ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" /> Campus Police Synced</span>
            <span className="flex items-center gap-1"><HeartHandshake className="w-4 h-4 text-emerald-400 shrink-0" /> Paystack Ghana Compliant</span>
          </div>
          <p>
            Campus Ride Mobile System Blueprint · Engineered for UG Legon, KNUST, UCC, and Ashesi University.
          </p>
          <p className="text-[10px] text-slate-500">
            © 2026 Campus Ride Inc. All design models and architectures compiled successfully on Cloud Run.
          </p>
        </div>
      </footer>
    </div>
  );
}
