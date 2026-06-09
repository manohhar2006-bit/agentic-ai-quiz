'use client';

import React from 'react';
import Link from 'next/link';
import { 
  GraduationCap, 
  Cpu, 
  Database, 
  Lock, 
  ArrowRight, 
  CheckCircle,
  FileText,
  BarChart2
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0B0F19] text-gray-150 relative overflow-hidden flex flex-col justify-between antialiased">
      {/* Dynamic Background Blurs */}
      <div className="absolute top-[-10%] left-[-15%] h-[60%] w-[60%] bg-indigo-600/10 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-15%] h-[60%] w-[60%] bg-purple-600/10 rounded-full blur-[140px] pointer-events-none"></div>

      {/* Header / Navbar */}
      <header className="h-20 max-w-7xl w-full mx-auto px-6 md:px-12 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-indigo-600/10 border border-indigo-500/15 flex items-center justify-center">
            <GraduationCap className="h-6 w-6 text-indigo-500" />
          </div>
          <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            AuraQuiz
          </span>
        </div>

        <Link 
          href="/login"
          className="flex items-center gap-1.5 px-4.5 py-2 rounded-xl bg-gray-900 border border-gray-800 text-sm font-semibold hover:text-white hover:border-gray-700 transition-all duration-300"
        >
          Sign In
          <ArrowRight className="h-4 w-4" />
        </Link>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center max-w-5xl w-full mx-auto px-6 md:px-12 py-12 text-center z-10 space-y-12">
        <div className="space-y-6 max-w-3xl">
          {/* Badge */}
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold border border-indigo-500/10 tracking-wide">
            <Cpu className="h-3.5 w-3.5 animate-pulse" />
            Powered by Google Gemini AI
          </span>

          <h1 className="text-4xl md:text-6xl font-extrabold text-white leading-tight tracking-tight">
            AI Agentic Quiz Platform
            <br />
            <span className="bg-gradient-to-r from-indigo-400 via-indigo-500 to-purple-400 bg-clip-text text-transparent">
              From Raw PDF to Study Portal
            </span>
          </h1>

          <p className="text-gray-400 text-base md:text-lg leading-relaxed max-w-2xl mx-auto">
            Upload question sheets or course textbooks. Our agentic pipeline extracts MCQs, isolates subject boundaries, builds interactive student dashboards, and provides deep solution breakdowns.
          </p>
        </div>

        {/* Call-to-actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-sm">
          <Link 
            href="/login"
            className="w-full text-center py-3.5 px-6 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold rounded-2xl transition-all shadow-xl shadow-indigo-650/15"
          >
            Access Portal
          </Link>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12 w-full text-left">
          
          {/* Card 1 */}
          <div className="bg-[#111827]/80 border border-gray-850 p-6 rounded-2xl shadow-lg relative overflow-hidden group hover:border-gray-750 transition-all duration-300">
            <div className="h-10 w-10 rounded-xl bg-indigo-600/10 border border-indigo-500/15 flex items-center justify-center mb-4 text-indigo-400">
              <FileText className="h-5.5 w-5.5" />
            </div>
            <h3 className="text-base font-bold text-white mb-2">Automated PDF Parsing</h3>
            <p className="text-xs leading-relaxed text-gray-405">
              Self-healing Python subprocess extracts text data directly from PDF files and converts structured documents programmatically.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-[#111827]/80 border border-gray-850 p-6 rounded-2xl shadow-lg relative overflow-hidden group hover:border-gray-750 transition-all duration-300">
            <div className="h-10 w-10 rounded-xl bg-indigo-600/10 border border-indigo-500/15 flex items-center justify-center mb-4 text-indigo-400">
              <Cpu className="h-5.5 w-5.5" />
            </div>
            <h3 className="text-base font-bold text-white mb-2">Gemini Agent Extraction</h3>
            <p className="text-xs leading-relaxed text-gray-405">
              Processes raw text with strict schemas: isolates subjects, extracts questions, formats exactly 4 options, and retains solution explanations.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-[#111827]/80 border border-gray-850 p-6 rounded-2xl shadow-lg relative overflow-hidden group hover:border-gray-750 transition-all duration-300">
            <div className="h-10 w-10 rounded-xl bg-indigo-600/10 border border-indigo-500/15 flex items-center justify-center mb-4 text-indigo-400">
              <BarChart2 className="h-5.5 w-5.5" />
            </div>
            <h3 className="text-base font-bold text-white mb-2">Immersive Study Portals</h3>
            <p className="text-xs leading-relaxed text-gray-405">
              Students view score analytics, attempt randomized practice evaluations, and study solutions highlighting correct selections and explanations.
            </p>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="h-16 border-t border-gray-850/60 flex items-center justify-center text-xs text-gray-600 z-10">
        &copy; {new Date().getFullYear()} AuraQuiz EdTech System. All rights reserved.
      </footer>
    </div>
  );
}
