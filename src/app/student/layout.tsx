'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  GraduationCap, 
  LayoutDashboard, 
  Award,
  LogOut, 
  Menu, 
  X, 
  User as UserIcon,
  CheckSquare
} from 'lucide-react';

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [userName, setUserName] = useState('Student');
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    // Fetch logged-in user profile
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          setUserName(data.user.name);
          setUserEmail(data.user.email);
        }
      })
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (res.ok) {
        router.push('/login');
        router.refresh();
      }
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const navItems = [
    { name: 'My Dashboard', href: '/student/dashboard', icon: LayoutDashboard },
  ];

  return (
    <div className="min-h-screen bg-[#0B0F19] text-gray-100 flex flex-col md:flex-row antialiased">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-[#111827] border-r border-gray-800 shrink-0">
        {/* Brand Logo */}
        <div className="h-16 flex items-center gap-3 px-6 border-b border-gray-800">
          <GraduationCap className="h-8 w-8 text-indigo-500" />
          <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            AuraQuiz
          </span>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 py-6 px-4 space-y-1.5">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith('/student/quiz') || pathname.startsWith('/student/solutions');
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 ${
                  isActive
                    ? 'bg-indigo-600/10 text-indigo-400 border-l-4 border-indigo-500 pl-3'
                    : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
                }`}
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* User Profile Footer */}
        <div className="p-4 border-t border-gray-800 bg-[#0F1420]">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-9 w-9 rounded-full bg-indigo-650 flex items-center justify-center border border-indigo-500/25">
              <UserIcon className="h-5 w-5 text-indigo-450" />
            </div>
            <div className="truncate">
              <p className="text-sm font-semibold truncate">{userName}</p>
              <p className="text-xs text-gray-500 truncate">{userEmail}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-800 hover:bg-red-950/30 hover:text-red-400 text-gray-300 text-sm font-medium rounded-xl transition-all duration-300 border border-gray-700/50 hover:border-red-900/30"
          >
            <LogOut className="h-4 w-4" />
            Log Out
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="flex md:hidden items-center justify-between h-16 px-6 bg-[#111827] border-b border-gray-800 w-full z-20">
        <div className="flex items-center gap-3">
          <GraduationCap className="h-7 w-7 text-indigo-500" />
          <span className="font-bold text-base bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            AuraQuiz
          </span>
        </div>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="text-gray-400 hover:text-gray-200 p-1.5 hover:bg-gray-800 rounded-lg transition-all"
        >
          {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </header>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-10 flex flex-col bg-[#111827]/95 backdrop-blur-md pt-16 animate-in fade-in slide-in-from-top duration-300">
          <nav className="flex-1 py-8 px-6 space-y-2">
            {navItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith('/student/quiz') || pathname.startsWith('/student/solutions');
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-4 px-5 py-4 rounded-xl text-base font-semibold transition-all ${
                    isActive
                      ? 'bg-indigo-600/10 text-indigo-400 border-l-4 border-indigo-500 pl-4'
                      : 'text-gray-300 hover:bg-gray-800'
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                  {item.name}
                </Link>
              );
            })}
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                handleLogout();
              }}
              className="w-full flex items-center gap-4 px-5 py-4 text-left text-gray-300 hover:bg-red-950/20 hover:text-red-400 rounded-xl transition-all font-semibold"
            >
              <LogOut className="h-5 w-5" />
              Log Out
            </button>
          </nav>
        </div>
      )}

      {/* Main Page Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header details - Desktop */}
        <div className="hidden md:flex items-center justify-end h-16 px-8 border-b border-gray-800/80 bg-[#0F1420]/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="flex items-center gap-4 text-sm text-gray-400">
            <span className="flex items-center gap-1 text-gray-300 text-xs px-2.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/10 font-medium text-indigo-400">
              <Award className="h-3.5 w-3.5 text-indigo-400" />
              Student Account
            </span>
            <div className="h-4 w-px bg-gray-800"></div>
            <span className="text-gray-300">{userName}</span>
            <div className="h-7 w-7 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold font-mono">
              {userName.substring(0, 2).toUpperCase()}
            </div>
          </div>
        </div>

        {/* Content Wrapper */}
        <div className="flex-1 p-6 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
