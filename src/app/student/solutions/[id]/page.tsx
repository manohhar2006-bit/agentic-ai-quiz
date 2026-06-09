'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  BookOpen, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Loader2,
  Award,
  HelpCircle
} from 'lucide-react';

interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: string;
  explanation: string | null;
}

interface Subject {
  id: string;
  name: string;
  description: string | null;
}

interface LastAttempt {
  id: string;
  score: number;
  maxScore: number;
  answers: Record<string, string>; // Maps questionId to selected letter
  createdAt: string;
}

export default function StudentSolutionsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: subjectId } = use(params);

  const [subject, setSubject] = useState<Subject | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [lastAttempt, setLastAttempt] = useState<LastAttempt | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSolutions = async () => {
      try {
        const res = await fetch(`/api/student/solutions/${subjectId}`);
        if (!res.ok) {
          throw new Error('Failed to load solutions');
        }
        const data = await res.json();
        setSubject(data.subject);
        setQuestions(data.questions);
        setLastAttempt(data.lastAttempt);
      } catch (err) {
        console.error('Error fetching solutions:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSolutions();
  }, [subjectId]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0B0F19] flex items-center justify-center p-6 text-gray-150">
        <Loader2 className="h-8 w-8 text-indigo-550 animate-spin mr-3" />
        Loading solutions review...
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-4">
        <HelpCircle className="h-12 w-12 text-gray-700 mx-auto" />
        <h1 className="text-xl font-bold text-white">No Solutions Found</h1>
        <p className="text-gray-400 text-sm">
          No questions or solutions are registered for this subject.
        </p>
        <Link href="/student/dashboard" className="inline-block px-5 py-2.5 bg-indigo-600 hover:bg-indigo-550 rounded-xl text-xs font-bold transition-all">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Top bar details */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-850 pb-5">
        <div className="flex items-center gap-3">
          <Link 
            href="/student/dashboard"
            className="p-2 bg-gray-900 border border-gray-800 text-gray-400 hover:text-gray-200 hover:border-gray-750 rounded-xl transition-all"
          >
            <ArrowLeft className="h-4.5 w-4.5" />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-white">{subject?.name}</h1>
            <p className="text-xs text-gray-400 mt-1">Review answers, solutions, and explanations.</p>
          </div>
        </div>

        {/* Score overlay */}
        {lastAttempt ? (
          <div className="flex items-center gap-3 bg-[#111827] border border-gray-800 px-4 py-2.5 rounded-2xl">
            <div className="h-9 w-9 rounded-xl bg-indigo-500/10 border border-indigo-500/15 flex items-center justify-center text-indigo-400 shrink-0">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Your Last Score</p>
              <p className="text-sm font-extrabold text-white mt-0.5">
                {lastAttempt.score} / {lastAttempt.maxScore} 
                <span className="text-xs font-semibold text-indigo-400 ml-1.5">
                  ({Math.round((lastAttempt.score / lastAttempt.maxScore) * 100)}%)
                </span>
              </p>
            </div>
          </div>
        ) : (
          <span className="text-xs font-semibold text-gray-550 italic bg-gray-900 border border-gray-800/80 px-3.5 py-2 rounded-xl">
            Not attempted yet
          </span>
        )}
      </div>

      {/* Solutions list */}
      <div className="space-y-6">
        {questions.map((q, idx) => {
          const studentAns = lastAttempt?.answers[q.id];
          const isStudentCorrect = studentAns === q.correctAnswer;
          
          return (
            <div 
              key={q.id} 
              className={`bg-[#111827] border rounded-2xl p-6 shadow-lg transition-all duration-300 ${
                lastAttempt 
                  ? isStudentCorrect
                    ? 'border-emerald-500/20 hover:border-emerald-500/35'
                    : 'border-red-500/20 hover:border-red-500/35'
                  : 'border-gray-800 hover:border-gray-750'
              }`}
            >
              {/* Card Header Question Number */}
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs font-bold text-indigo-400 font-mono">
                  QUESTION {idx + 1} OF {questions.length}
                </span>

                {lastAttempt && (
                  <div>
                    {isStudentCorrect ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-450 border border-emerald-500/10">
                        Correct
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-500/10 text-red-400 border border-red-500/10">
                        Incorrect
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Question Text */}
              <h3 className="text-base font-bold text-white leading-relaxed mb-4">
                {q.text}
              </h3>

              {/* Shuffled/Regular options list */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                {['A', 'B', 'C', 'D'].map((letter, optIdx) => {
                  const optionText = q.options[optIdx];
                  const isCorrect = q.correctAnswer === letter;
                  const isSelected = studentAns === letter;

                  let borderStyle = 'border-gray-850 bg-[#0F1420]/40 text-gray-300';
                  let icon = null;

                  if (isCorrect) {
                    borderStyle = 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400 font-semibold';
                    icon = <CheckCircle2 className="h-4.5 w-4.5 text-emerald-450 ml-auto shrink-0" />;
                  } else if (isSelected) {
                    borderStyle = 'border-red-500/40 bg-red-500/10 text-red-405 font-semibold';
                    icon = <XCircle className="h-4.5 w-4.5 text-red-400 ml-auto shrink-0" />;
                  }

                  return (
                    <div 
                      key={letter}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-medium transition-all ${borderStyle}`}
                    >
                      <span className={`h-6.5 w-6.5 rounded-lg text-xs font-bold flex items-center justify-center border shrink-0 ${
                        isCorrect
                          ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-450'
                          : isSelected
                          ? 'bg-red-500/20 border-red-500/40 text-red-400'
                          : 'bg-gray-800 border-gray-750 text-gray-500'
                      }`}>
                        {letter}
                      </span>
                      
                      <div className="flex-1 min-w-0">
                        <span className="block truncate">{optionText}</span>
                        {isSelected && (
                          <span className="text-[9px] uppercase tracking-wider font-extrabold text-indigo-400 mt-0.5 block">
                            Your Selection
                          </span>
                        )}
                      </div>
                      
                      {icon}
                    </div>
                  );
                })}
              </div>

              {/* Explanation block */}
              {q.explanation && (
                <div className="flex gap-2.5 p-4 rounded-xl bg-gray-900/40 border border-gray-850/60 text-sm leading-relaxed text-gray-400 mt-4">
                  <AlertCircle className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-gray-300 block mb-0.5">
                      Solution Explanation
                    </span>
                    {q.explanation}
                  </div>
                </div>
              )}

            </div>
          );
        })}
      </div>
    </div>
  );
}
