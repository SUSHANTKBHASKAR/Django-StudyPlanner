import React, { useState } from 'react';
import { 
  Brain, LayoutDashboard, Calendar, BookOpen, CheckSquare, 
  Timer, Sparkles, HelpCircle, BarChart3, Bell, GitBranch,
  Flame, ExternalLink, Menu, X, RotateCcw, LogOut, ChevronDown, User, AlertTriangle
} from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import api from '../api';

export default function Navbar({ activeTab, setActiveTab, user, streak, unreadCount, onOpenFlow }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  async function handleConfirmLogout() {
    try {
      await api.post('/auth/logout/');
    } catch (e) {
      console.error("Logout request failed:", e);
    }
    window.location.href = '/';
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', shortLabel: 'Dashboard', icon: LayoutDashboard },
    { id: 'curriculum', label: 'Syllabus', shortLabel: 'Syllabus', icon: BookOpen },
    { id: 'planner', label: 'Timetable', shortLabel: 'Timetable', icon: Calendar, badge: 'OR-Tools' },
    { id: 'tasks', label: 'Tasks', shortLabel: 'Tasks', icon: CheckSquare },
    { id: 'focus', label: 'Focus Room', shortLabel: 'Focus', icon: Timer },
    { id: 'advisor', label: 'AI Advisor', shortLabel: 'Advisor', icon: Sparkles, badge: 'ML' },
    { id: 'quizzes', label: 'Revision', shortLabel: 'Revision', icon: RotateCcw, badge: 'Smart' },
    // Temporarily postponed: { id: 'analytics', label: 'Analytics', shortLabel: 'Analytics', icon: BarChart3 },
  ];

  return (
    <header 
      className="sticky top-0 z-50 w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 shadow-sm transition-colors duration-200"
      style={{ position: 'sticky', top: 0, zIndex: 50 }}
    >
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Bar */}
        <div className="flex items-center justify-between h-16 gap-2 lg:gap-3">
          
          {/* Left: Brand Logo & System Flow */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button 
              onClick={() => setActiveTab('dashboard')} 
              className="flex items-center gap-2 text-left group focus:outline-hidden cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-700 to-violet-600 flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform shrink-0">
                <Brain className="w-4.5 h-4.5" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                  StudyAI
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 rounded-md border border-indigo-100/80 dark:border-indigo-800/60 hidden sm:inline-block leading-none">
                  Pro
                </span>
              </div>
            </button>

            {/* System Flow Diagram Button */}
            <button
              onClick={onOpenFlow}
              className="h-8 inline-flex items-center gap-1.5 px-2 bg-slate-100/90 dark:bg-slate-800/90 hover:bg-indigo-50 dark:hover:bg-slate-700/90 hover:text-indigo-700 dark:hover:text-indigo-300 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold border border-slate-200/70 dark:border-slate-700/70 transition-all shadow-2xs cursor-pointer shrink-0"
              title="View full AI Academic execution pipeline flowchart"
            >
              <GitBranch className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span className="hidden 2xl:inline">System Flow</span>
              <span className="hidden xl:inline 2xl:hidden">Flow</span>
            </button>
          </div>

          {/* Center (Desktop): All 8 Module Navigation Items Visible */}
          <nav className="hidden lg:flex items-center justify-center gap-0.5 xl:gap-1 flex-1 mx-1 px-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    window.location.hash = `#${item.id}`;
                    setActiveTab(item.id);
                  }}
                  className={`h-8 px-2 xl:px-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1 xl:gap-1.5 shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-xs font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/90 dark:hover:bg-slate-800/90'
                  }`}
                  title={item.label}
                >
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white' : 'text-slate-400 dark:text-slate-500'}`} />
                  <span className="hidden xl:inline">{item.label}</span>
                  <span className="inline xl:hidden">{item.shortLabel || item.label}</span>
                  {item.badge && !isActive && (
                    <span className="hidden 2xl:inline-block text-[9px] px-1 py-0.2 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 font-bold border border-indigo-100/60 dark:border-indigo-800/60 leading-none">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Streak & Theme Toggle & Notifications & User Profile & Mobile Toggle */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Streak Counter */}
            <div 
              className="h-8 flex items-center gap-1 px-2 sm:px-2.5 bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 rounded-full text-xs font-bold text-amber-800 dark:text-amber-300 shadow-2xs shrink-0"
              title="Consecutive Study Days Streak"
            >
              <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500 animate-pulse shrink-0" />
              <span>{streak?.current_streak || 0}d</span>
            </div>

            {/* Animated Light/Dark Mode Toggle with moving knob */}
            <ThemeToggle />

            {/* User Profile Pill & Interactive Dropdown Menu */}
            <div className="relative">
              <button 
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-1.5 sm:gap-2 pl-1.5 sm:pl-2 border-l border-slate-200/80 dark:border-slate-800 shrink-0 hover:opacity-90 cursor-pointer focus:outline-hidden"
                title="Account menu"
              >
                <div 
                  className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-600 text-white font-bold text-xs flex items-center justify-center shadow-2xs shrink-0 ring-1 ring-slate-100 dark:ring-slate-800"
                >
                  {user?.first_name ? user.first_name[0].toUpperCase() : (user?.username ? user.username[0].toUpperCase() : 'S')}
                </div>
                <span className="hidden 2xl:inline-block text-xs font-semibold text-slate-700 dark:text-slate-200 max-w-[80px] truncate leading-none">
                  {user?.first_name || user?.username || 'Student'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:inline" />
              </button>

              {/* Profile Dropdown Menu */}
              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-2 z-50 text-xs animate-fadeIn">
                  <div className="p-3 border-b border-slate-100 dark:border-slate-800 text-left">
                    <p className="font-bold text-slate-900 dark:text-white text-sm truncate">
                      {user?.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : (user?.username || 'Student')}
                    </p>
                    <p className="text-slate-500 text-[11px] truncate mt-0.5">
                      {user?.email || (user?.username ? `@${user.username}` : '')}
                    </p>
                    <span className="inline-block mt-2 px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold text-[10px]">
                      Active Student Account
                    </span>
                  </div>

                  <div className="py-1 text-left">
                    <a
                      href="/accounts/profile/"
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold transition-colors"
                    >
                      <User className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>Academic Profile</span>
                    </a>
                  </div>

                  <div className="pt-1 border-t border-slate-100 dark:border-slate-800 text-left">
                    <button
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        setShowLogoutConfirm(true);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-bold transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 shrink-0" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="w-8 h-8 flex items-center justify-center lg:hidden rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>

        {/* Mobile / Tablet Horizontal Module Bar */}
        <div className="lg:hidden border-t border-slate-100 dark:border-slate-800 py-1.5 overflow-x-auto no-scrollbar flex items-center gap-1 -mx-4 px-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  window.location.hash = `#${item.id}`;
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`h-7 px-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1 shrink-0 ${
                  isActive
                    ? 'bg-indigo-600 text-white font-bold shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white' : 'text-slate-400 dark:text-slate-500'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Mobile / Tablet Expanded Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 py-3 space-y-2.5 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md">
            <div className="flex flex-wrap items-center gap-2 px-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <button
                onClick={() => {
                  if (onOpenFlow) onOpenFlow();
                  setMobileMenuOpen(false);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 rounded-lg text-xs font-semibold"
              >
                <GitBranch className="w-4 h-4 shrink-0" />
                <span>System Flow</span>
              </button>
              <button 
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowLogoutConfirm(true);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-3 py-1.5 rounded-lg ml-auto cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span>Log Out</span>
              </button>
            </div>

            {/* Theme Toggle Row */}
            <div className="flex items-center justify-between px-3 py-2 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Theme Appearance</span>
              <ThemeToggle showLabel={true} />
            </div>

            <div className="grid grid-cols-2 gap-1.5 px-1 pt-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      window.location.hash = `#${item.id}`;
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`p-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 text-left transition-colors ${
                      isActive 
                        ? 'bg-indigo-600 text-white font-bold shadow-xs' 
                        : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/80'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-[9999] animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 max-w-sm w-full shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950 text-rose-600 flex items-center justify-center mx-auto">
              <LogOut className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Sign Out of StudyAI?</h3>
              <p className="text-xs text-slate-500 mt-1">Your current study session, timetable, and tasks are safely stored.</p>
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 py-2.5 px-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmLogout}
                className="flex-1 py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-600/30 transition-all cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
