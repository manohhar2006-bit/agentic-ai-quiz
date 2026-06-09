'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  HelpCircle, 
  Loader2, 
  Trophy,
  AlertTriangle
} from 'lucide-react';

interface Question {
  id: string;
  text: string;
  options: string[];
}

interface Subject {
  id: string;
  name: string;
  description: string | null;
}

interface QuizOption {
  originalLetter: 'A' | 'B' | 'C' | 'D';
  text: string;
}

export default function StudentQuizPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id: subjectId } = use(params);

  const [subject, setSubject] = useState<Subject | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [shuffledOptionsMap, setShuffledOptionsMap] = useState<Record<string, QuizOption[]>>({});
  const [isLoading, setIsLoading] = useState(true);

  // Quiz state
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [scoreResult, setScoreResult] = useState<{ score: number; maxScore: number } | null>(null);

  // Fetch quiz questions
  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const res = await fetch(`/api/student/quiz/${subjectId}`);
        if (!res.ok) {
          throw new Error('Failed to load quiz');
        }
        const data = await res.json();
        setSubject(data.subject);
        setQuestions(data.questions);

        // Client-side option shuffling
        const optionsMap: Record<string, QuizOption[]> = {};
        data.questions.forEach((q: Question) => {
          const originalOptions: QuizOption[] = q.options.map((text, idx) => ({
            originalLetter: ['A', 'B', 'C', 'D'][idx] as 'A' | 'B' | 'C' | 'D',
            text,
          }));
          
          // Fisher-Yates shuffle options
          const shuffled = [...originalOptions];
          for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
          }
          optionsMap[q.id] = shuffled;
        });
        setShuffledOptionsMap(optionsMap);
      } catch (err) {
        console.error('Quiz loading error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchQuiz();
  }, [subjectId]);

  // Timer effect
  useEffect(() => {
    if (isLoading || scoreResult || isSubmitting) return;

    const timer = setInterval(() => {
      setTimeElapsed(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isLoading, scoreResult, isSubmitting]);

  // Format timer
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Answer selection
  const handleSelectOption = (questionId: string, letter: 'A' | 'B' | 'C' | 'D') => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: letter
    }));
  };

  // Submit handler
  const handleSubmitQuiz = async () => {
    const answeredCount = Object.keys(selectedAnswers).length;
    if (answeredCount < questions.length) {
      const confirmSubmit = confirm(`You have only answered ${answeredCount} out of ${questions.length} questions. Are you sure you want to submit?`);
      if (!confirmSubmit) return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/student/quiz/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectId,
          answers: selectedAnswers,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setScoreResult({
          score: data.score,
          maxScore: data.maxScore,
        });
      } else {
        alert(`Failed to grade quiz: ${data.error}`);
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred during submission.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0B0F19] text-gray-100 flex flex-col items-center justify-center p-6">
        <Loader2 className="h-10 w-10 text-indigo-500 animate-spin mb-4" />
        <p className="text-gray-400 font-medium">Assembling your custom quiz...</p>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-[#0B0F19] text-gray-100 flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto space-y-4">
        <AlertTriangle className="h-12 w-12 text-yellow-500" />
        <h1 className="text-xl font-bold">No Questions Available</h1>
        <p className="text-gray-400 text-sm">
          There are no quiz questions under this subject. Ask your system admin to upload study PDFs.
        </p>
        <Link href="/student/dashboard" className="px-5 py-2.5 bg-indigo-650 hover:bg-indigo-600 rounded-xl text-sm font-semibold transition-all">
          Go to Dashboard
        </Link>
      </div>
    );
  }

  // Active question details
  const activeQuestion = questions[currentIdx];
  const activeOptions = shuffledOptionsMap[activeQuestion.id] || [];
  const activeSelection = selectedAnswers[activeQuestion.id];

  // If score is calculated, show results card
  if (scoreResult) {
    const accuracy = Math.round((scoreResult.score / scoreResult.maxScore) * 100);
    return (
      <div className="min-h-screen bg-[#0B0F19] text-gray-100 flex items-center justify-center p-6">
        <div className="bg-[#111827] border border-gray-800 rounded-3xl p-8 max-w-md w-full shadow-2xl text-center relative overflow-hidden space-y-6">
          <div className="absolute top-0 right-0 h-40 w-40 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="h-16 w-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto shadow-inner">
            <Trophy className="h-9 w-9 text-indigo-400" />
          </div>

          <div>
            <h1 className="text-2xl font-extrabold text-white">Quiz Finished!</h1>
            <p className="text-gray-400 text-sm mt-1.5">You completed the {subject?.name} evaluation.</p>
          </div>

          {/* Large Accuracy Circle */}
          <div className="py-6 flex flex-col items-center justify-center">
            <div className="relative h-36 w-36 rounded-full border-4 border-gray-800 flex flex-col items-center justify-center">
              <span className="text-4xl font-extrabold text-white">{scoreResult.score}</span>
              <span className="text-xs text-gray-500 mt-1 font-semibold">of {scoreResult.maxScore} Correct</span>
              <div className="absolute inset-0 rounded-full border-4 border-t-indigo-500 border-r-indigo-500 pointer-events-none rotate-45"></div>
            </div>
            <p className="text-base font-bold text-indigo-400 mt-4">{accuracy}% Accuracy Score</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Link 
              href={`/student/solutions/${subjectId}`}
              className="py-3 bg-indigo-600 hover:bg-indigo-550 rounded-xl text-sm font-semibold transition-all shadow-md shadow-indigo-600/10"
            >
              View Solutions
            </Link>
            
            <Link 
              href="/student/dashboard"
              className="py-3 bg-gray-850 hover:bg-gray-800 border border-gray-750 text-gray-300 rounded-xl text-sm font-semibold transition-all"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0F19] text-gray-100 flex flex-col">
      {/* Top Navbar: Timer, Progress bar, Cancel button */}
      <header className="h-16 border-b border-gray-800/80 bg-[#111827] px-6 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => confirm('Cancel quiz? Your current progress will be lost.') && router.push('/student/dashboard')}
            className="p-1.5 hover:bg-gray-800 text-gray-400 hover:text-gray-200 rounded-lg transition-all"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="h-4 w-px bg-gray-800 hidden sm:block"></div>
          <span className="text-sm font-bold text-white hidden sm:block truncate max-w-xs">{subject?.name}</span>
        </div>

        {/* Timer */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-900 border border-gray-800 text-sm font-semibold text-indigo-400">
          <Clock className="h-4 w-4 shrink-0" />
          {formatTime(timeElapsed)}
        </div>

        {/* Page progress badge */}
        <div className="text-xs font-semibold text-gray-400">
          Question <span className="text-white">{currentIdx + 1}</span> of <span className="text-white">{questions.length}</span>
        </div>
      </header>

      {/* Main Interactive Area */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-6 py-8 flex flex-col justify-between">
        
        {/* Progress Bar indicator */}
        <div className="w-full h-1 bg-gray-850 rounded-full overflow-hidden mb-6">
          <div 
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-300"
            style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
          ></div>
        </div>

        <div className="space-y-6 flex-1 flex flex-col justify-center">
          {/* Question Text Card */}
          <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6 md:p-8 shadow-xl">
            <h2 className="text-lg md:text-xl font-bold text-white leading-relaxed">
              {activeQuestion.text}
            </h2>
          </div>

          {/* Options Grid */}
          <div className="grid grid-cols-1 gap-4">
            {activeOptions.map((opt) => {
              const isSelected = activeSelection === opt.originalLetter;
              return (
                <button
                  key={opt.originalLetter}
                  onClick={() => handleSelectOption(activeQuestion.id, opt.originalLetter)}
                  className={`w-full text-left flex items-center gap-4 px-5 py-4 border rounded-2xl transition-all duration-300 ${
                    isSelected
                      ? 'bg-indigo-600/10 border-indigo-500 text-white font-semibold ring-1 ring-indigo-500/20'
                      : 'bg-[#111827] border-gray-800 text-gray-300 hover:border-gray-750 hover:bg-gray-850/40'
                  }`}
                >
                  {/* Circle bubble */}
                  <span className={`h-7 w-7 rounded-xl text-xs font-bold flex items-center justify-center border shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-indigo-600 border-indigo-400 text-white shadow-md shadow-indigo-650/10'
                      : 'bg-gray-900 border-gray-750 text-gray-500'
                  }`}>
                    {isSelected ? <CheckCircle2 className="h-4.5 w-4.5" /> : opt.originalLetter}
                  </span>
                  <span className="leading-snug text-sm">{opt.text}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer controls: Back/Next */}
        <div className="mt-8 pt-6 border-t border-gray-850 flex items-center justify-between gap-4">
          <button
            onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
            disabled={currentIdx === 0}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-800 text-gray-400 hover:text-gray-200 hover:bg-gray-900 hover:border-gray-750 disabled:opacity-40 disabled:pointer-events-none text-sm font-semibold transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </button>

          {currentIdx === questions.length - 1 ? (
            <button
              onClick={handleSubmitQuiz}
              disabled={isSubmitting}
              className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-sm font-semibold shadow-lg shadow-indigo-600/10 transition-all disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Submit Quiz
            </button>
          ) : (
            <button
              onClick={() => setCurrentIdx(prev => Math.min(questions.length - 1, prev + 1))}
              className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-550 text-white rounded-xl text-sm font-semibold shadow-md shadow-indigo-600/10 transition-all"
            >
              Next
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>

      </main>
    </div>
  );
}
