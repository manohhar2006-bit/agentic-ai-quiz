'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  BookOpen, 
  Search, 
  Trophy, 
  CheckCircle, 
  HelpCircle, 
  Calendar,
  Activity,
  ArrowRight
} from 'lucide-react';

interface Subject {
  id: string;
  name: string;
  description: string | null;
  questionCount: number;
  highScore: number | null;
  maxScore: number | null;
}

interface Attempt {
  id: string;
  subjectId: string;
  score: number;
  maxScore: number;
  createdAt: string;
  subject: {
    name: string;
  };
}

export default function StudentDashboard() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [subRes, attRes] = await Promise.all([
          fetch('/api/student/subjects'),
          fetch('/api/student/progress')
        ]);
        
        if (subRes.ok && attRes.ok) {
          const subData = await subRes.json();
          const attData = await attRes.json();
          setSubjects(subData.subjects);
          setAttempts(attData.attempts);
        }
      } catch (err) {
        console.error('Error fetching student dashboard data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  // Filter subjects by search query
  const filteredSubjects = subjects.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.description && s.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Calculate stats
  const totalQuizzesTaken = attempts.length;
  const averageScorePercent = totalQuizzesTaken > 0
    ? Math.round(
        attempts.reduce((acc, curr) => acc + (curr.score / curr.maxScore), 0) / totalQuizzesTaken * 100
      )
    : 0;

  const passedQuizzes = attempts.filter(att => (att.score / att.maxScore) >= 0.5).length;
  const passingRate = totalQuizzesTaken > 0 ? Math.round((passedQuizzes / totalQuizzesTaken) * 100) : 0;

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header Banner */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          Welcome to Your Dashboard
        </h1>
        <p className="text-gray-400 mt-1">
          Review subjects, attempt personalized quizzes, and study complete solution explanations.
        </p>
      </div>

      {/* Analytics Dashboard Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6 shadow-md flex items-center gap-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 h-24 w-24 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none"></div>
          <div className="h-12 w-12 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/15 shrink-0">
            <Trophy className="h-6 w-6 text-indigo-400" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Average Accuracy</p>
            <p className="text-2xl font-bold text-white mt-1">{averageScorePercent}%</p>
          </div>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6 shadow-md flex items-center gap-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 h-24 w-24 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none"></div>
          <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/15 shrink-0">
            <CheckCircle className="h-6 w-6 text-emerald-450" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Quizzes Completed</p>
            <p className="text-2xl font-bold text-white mt-1">{totalQuizzesTaken}</p>
          </div>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6 shadow-md flex items-center gap-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 h-24 w-24 bg-purple-500/5 rounded-full blur-2xl pointer-events-none"></div>
          <div className="h-12 w-12 rounded-xl bg-purple-500/10 flex items-center justify-center border border-purple-500/15 shrink-0">
            <Activity className="h-6 w-6 text-purple-450" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Passing Rate</p>
            <p className="text-2xl font-bold text-white mt-1">{passingRate}%</p>
          </div>
        </div>
      </div>

      {/* Main Grid: Subjects Cards List + Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Cols: Subjects List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-white">Your Subjects</h2>
            
            {/* Search input */}
            <div className="relative w-64 shrink-0">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
              <input
                type="text"
                placeholder="Search subjects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#111827] border border-gray-805 rounded-xl pl-9 pr-4 py-1.5 text-xs text-gray-300 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="py-20 text-center text-gray-400">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent mx-auto mb-3"></div>
              Loading course details...
            </div>
          ) : filteredSubjects.length === 0 ? (
            <div className="py-20 text-center text-gray-500 border border-dashed border-gray-800 rounded-2xl bg-[#111827]/40">
              <HelpCircle className="h-12 w-12 text-gray-750 mx-auto mb-3" />
              <p className="font-semibold text-sm">No subjects found</p>
              <p className="text-xs text-gray-650 mt-1">
                {searchQuery ? 'Try matching a different keyword' : 'Check back later or ask your administrator to upload study materials.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {filteredSubjects.map((s) => {
                const percentage = s.highScore !== null && s.maxScore 
                  ? Math.round((s.highScore / s.maxScore) * 100) 
                  : null;
                
                return (
                  <div key={s.id} className="bg-[#111827] border border-gray-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between hover:border-gray-750 hover:-translate-y-0.5 transition-all duration-300 group">
                    <div>
                      {/* Card Header: Icon & Score badge */}
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="h-10 w-10 rounded-xl bg-indigo-550/10 border border-indigo-550/15 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-300">
                          <BookOpen className="h-5 w-5 text-indigo-400" />
                        </div>
                        
                        {s.highScore !== null ? (
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            percentage && percentage >= 75
                              ? 'bg-emerald-500/10 text-emerald-450 border border-emerald-500/10'
                              : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/10'
                          }`}>
                            <Trophy className="h-3 w-3" />
                            {s.highScore}/{s.maxScore}
                          </span>
                        ) : (
                          <span className="text-[10px] uppercase font-bold tracking-wider text-gray-550 px-2 py-0.5 rounded-md bg-gray-800/80 border border-gray-750">
                            Unattempted
                          </span>
                        )}
                      </div>

                      {/* Subject info */}
                      <h3 className="text-base font-bold text-white group-hover:text-indigo-400 transition-colors">
                        {s.name}
                      </h3>
                      <p className="text-xs text-gray-400 mt-1.5 leading-relaxed line-clamp-2" title={s.description || ''}>
                        {s.description || 'No description provided.'}
                      </p>
                      <p className="text-[11px] text-gray-500 mt-2.5 font-medium">
                        {s.questionCount} Questions extracted
                      </p>
                    </div>

                    {/* Button actions */}
                    <div className="mt-5 pt-4 border-t border-gray-850/80 flex gap-2">
                      {s.questionCount === 0 ? (
                        <button
                          disabled
                          className="flex-1 text-center py-2 px-3 rounded-lg text-xs font-bold bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-750"
                        >
                          Take Quiz
                        </button>
                      ) : (
                        <Link 
                          href={`/student/quiz/${s.id}`}
                          className="flex-1 text-center py-2 px-3 bg-indigo-600 hover:bg-indigo-550 text-white shadow-md shadow-indigo-600/10 rounded-lg text-xs font-bold transition-all"
                        >
                          Take Quiz
                        </Link>
                      )}
                      
                      {s.questionCount === 0 ? (
                        <button
                          disabled
                          className="flex-1 text-center py-2 px-3 border border-gray-800 text-gray-550 cursor-not-allowed rounded-lg text-xs font-bold opacity-45"
                        >
                          View Solutions
                        </button>
                      ) : (
                        <Link 
                          href={`/student/solutions/${s.id}`}
                          className="flex-1 text-center py-2 px-3 border border-gray-750 text-gray-300 hover:text-gray-150 hover:bg-gray-850 rounded-lg text-xs font-bold transition-all"
                        >
                          View Solutions
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right 1 Col: Recent Attempts history */}
        <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 shadow-lg h-fit">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Activity className="h-4.5 w-4.5 text-indigo-400" />
            Recent Activity
          </h2>
          
          {isLoading ? (
            <div className="py-6 text-center text-gray-500 text-sm">Loading activity...</div>
          ) : attempts.length === 0 ? (
            <div className="py-8 text-center text-gray-550 text-xs italic">
              No quiz attempts registered yet. Take a quiz to begin tracking!
            </div>
          ) : (
            <div className="space-y-4">
              {attempts.slice(0, 5).map((att) => (
                <div key={att.id} className="p-3 bg-[#0F1420]/75 border border-gray-850 rounded-xl space-y-1.5 hover:border-gray-750 transition-colors group">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-gray-250 truncate group-hover:text-indigo-455 transition-colors">
                      {att.subject.name}
                    </p>
                    <span className="text-[11px] font-bold text-indigo-400 shrink-0 font-mono">
                      {att.score}/{att.maxScore}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[10px] text-gray-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(att.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                    <Link href={`/student/solutions/${att.subjectId}`} className="text-indigo-400 hover:underline flex items-center gap-0.5 font-semibold">
                      Review
                      <ArrowRight className="h-2.5 w-2.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
