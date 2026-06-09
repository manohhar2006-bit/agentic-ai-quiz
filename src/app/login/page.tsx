'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { GraduationCap, Lock, Mail, User, Info, ArrowRight, Loader2 } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '';

  const [isLoginTab, setIsLoginTab] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    const endpoint = isLoginTab ? '/api/auth/login' : '/api/auth/register';
    const payload = isLoginTab ? { email, password } : { name, email, password };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        if (isLoginTab) {
          setSuccess('Login successful! Redirecting...');
          setTimeout(() => {
            if (callbackUrl) {
              router.push(callbackUrl);
            } else if (data.user.role === 'ADMIN') {
              router.push('/admin/dashboard');
            } else {
              router.push('/student/dashboard');
            }
            router.refresh();
          }, 800);
        } else {
          setSuccess('Registration successful! You can now log in.');
          setIsLoginTab(true);
          setPassword('');
          setIsLoading(false);
        }
      } else {
        setError(data.error || 'Authentication failed. Please try again.');
        setIsLoading(false);
      }
    } catch (err) {
      console.error(err);
      setError('An unexpected error occurred. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-gray-100 flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background gradients */}
      <div className="absolute top-[-10%] left-[-10%] h-[50%] w-[50%] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] h-[50%] w-[50%] bg-purple-500/10 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="max-w-md w-full space-y-6 z-10 animate-in fade-in slide-in-from-bottom-6 duration-500">
        
        {/* Brand header */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-indigo-600/10 border border-indigo-550/20 mb-4 shadow-inner">
            <GraduationCap className="h-8 w-8 text-indigo-500" />
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            AuraQuiz Portal
          </h1>
          <p className="text-gray-400 text-sm mt-2">
            AI-Driven MCQ Quiz Generator & Analytics Platform
          </p>
        </div>

        {/* Tab Selector */}
        <div className="bg-[#111827] border border-gray-800 p-1.5 rounded-2xl flex gap-1 shadow-md">
          <button
            onClick={() => {
              setIsLoginTab(true);
              setError('');
              setSuccess('');
            }}
            className={`flex-1 text-center py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
              isLoginTab 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10' 
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => {
              setIsLoginTab(false);
              setError('');
              setSuccess('');
            }}
            className={`flex-1 text-center py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
              !isLoginTab 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10' 
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Register Student
          </button>
        </div>

        {/* Login/Signup Card */}
        <div className="bg-[#111827] border border-gray-850 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Name field (Registration only) */}
            {!isLoginTab && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-400 block pl-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-550" />
                  <input
                    type="text"
                    required
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#0F1420] border border-gray-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>
            )}

            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-400 block pl-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-555" />
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#0F1420] border border-gray-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-400 block pl-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-555" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#0F1420] border border-gray-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
            </div>

            {/* Alert Messages */}
            {error && (
              <div className="p-3.5 bg-red-500/10 border border-red-505/15 rounded-xl text-xs text-red-405 leading-relaxed font-medium">
                {error}
              </div>
            )}
            {success && (
              <div className="p-3.5 bg-emerald-500/10 border border-emerald-505/15 rounded-xl text-xs text-emerald-450 leading-relaxed font-medium">
                {success}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-550 disabled:bg-indigo-750 text-white font-semibold rounded-xl text-sm transition-all shadow-lg shadow-indigo-600/15"
            >
              {isLoading ? (
                <Loader2 className="h-4.5 w-4.5 animate-spin" />
              ) : (
                <>
                  {isLoginTab ? 'Sign In' : 'Register Account'}
                  <ArrowRight className="h-4.5 w-4.5" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Info panel showing seeded account credentials */}
        {isLoginTab && (
          <div className="bg-indigo-950/20 border border-indigo-900/20 rounded-2xl p-4 text-xs text-indigo-400 space-y-2.5 shadow-md">
            <p className="font-semibold flex items-center gap-1.5 text-indigo-350">
              <Info className="h-4 w-4 text-indigo-400 shrink-0" />
              Developer Seed Accounts:
            </p>
            <div className="grid grid-cols-2 gap-3 leading-relaxed text-gray-400">
              <div>
                <span className="font-bold text-indigo-400 block mb-0.5">Admin Account</span>
                Email: <span className="font-mono text-gray-300">admin@quiz.com</span>
                <br />
                Pass: <span className="font-mono text-gray-300">admin123</span>
              </div>
              <div>
                <span className="font-bold text-indigo-400 block mb-0.5">Student Account</span>
                Email: <span className="font-mono text-gray-300">student@quiz.com</span>
                <br />
                Pass: <span className="font-mono text-gray-300">student123</span>
              </div>
            </div>
            <p className="text-[10px] text-gray-550 italic border-t border-indigo-900/10 pt-2 text-center">
              Logging in automatically seeds these profiles if they are missing in the DB.
            </p>
          </div>
        )}

      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#0B0F19] text-gray-150 flex items-center justify-center p-6">
        <Loader2 className="h-8 w-8 text-indigo-500 animate-spin" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
