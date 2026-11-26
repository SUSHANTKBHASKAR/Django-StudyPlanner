import React, { useState } from 'react';
import { 
  Brain, Calendar, CheckSquare, Timer, RotateCcw, BookOpen, 
  Sparkles, ArrowRight, CheckCircle2, ChevronDown, 
  Clock, Menu, X, Layers, Target, Flame, Shield, Check
} from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import TermsModal from './Auth/TermsModal';
import { useTheme } from '../context/ThemeContext';

export default function LandingPage({ onLaunchApp, user, streak, onNavigate }) {
  const { isDark } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState(0);

  // Terms & Privacy modal state
  const [termsModalOpen, setTermsModalOpen] = useState(false);
  const [termsModalTab, setTermsModalTab] = useState('terms');

  function handleGetStarted() {
    if (typeof window !== 'undefined') {
      window.location.href = user ? '/app' : '/register';
    }
  }

  function handleSignIn() {
    if (typeof window !== 'undefined') {
      window.location.href = user ? '/app' : '/login';
    }
  }

  function scrollToSection(id) {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  }

  const navItems = [
    { label: "Features", href: "features" },
    { label: "How It Works", href: "how-it-works" },
    { label: "FAQ", href: "faq" }
  ];

  const features = [
    {
      title: "Smart Syllabus Management",
      icon: BookOpen,
      desc: "Organize semester courses into chapters, units, and granular topics with real-time completion tracking.",
      color: "from-indigo-600 to-indigo-700",
      badge: "Curriculum Tree"
    },
    {
      title: "Intelligent Timetable",
      icon: Calendar,
      desc: "Generate balanced weekly study schedules automatically adapted to your classes, deadlines, and priorities.",
      color: "from-blue-600 to-indigo-600",
      badge: "Automated Planning"
    },
    {
      title: "Task Management",
      icon: CheckSquare,
      desc: "Prioritize coursework assignments with Eisenhower urgency-importance rankings and deadline alerts.",
      color: "from-emerald-600 to-teal-600",
      badge: "Eisenhower Matrix"
    },
    {
      title: "Focus Mode",
      icon: Timer,
      desc: "Overcome procrastination with structured Pomodoro intervals, concentration timers, and distraction logging.",
      color: "from-amber-600 to-orange-600",
      badge: "Pomodoro Protocol"
    },
    {
      title: "Revision Management",
      icon: RotateCcw,
      desc: "Reinforce long-term retention using spaced repetition intervals, active recall quizzes, and concept self-checks.",
      color: "from-pink-600 to-rose-600",
      badge: "Spaced Repetition"
    },
    {
      title: "AI Study Advisor",
      icon: Sparkles,
      desc: "Get academic concept breakdowns, clarify challenging topics, and receive tailored study strategy advice.",
      color: "from-purple-600 to-indigo-600",
      badge: "AI Guidance"
    }
  ];

  const steps = [
    {
      step: "01",
      title: "Set Up Your Academic Profile",
      desc: "Enter your degree, current semester, subjects, and weekly available study windows."
    },
    {
      step: "02",
      title: "Organize Your Learning Activities",
      desc: "Structure course syllabi, set coursework deadlines, and generate your balanced study timetable."
    },
    {
      step: "03",
      title: "Track and Improve Study Progress",
      desc: "Execute timed focus sprints, mark completed topics, and maintain your daily study streak."
    }
  ];

  const faqs = [
    {
      q: "What is StudyAI?",
      a: "StudyAI is an intelligent academic planning platform designed to help college and university students organize course syllabi, generate balanced study timetables, manage coursework tasks, and maintain consistent study habits."
    },
    {
      q: "How does StudyAI help students?",
      a: "StudyAI eliminates academic disorganization by combining curriculum tracking, automated study schedule generation, Eisenhower task prioritization, Pomodoro focus sessions, spaced repetition revision, and an academic AI advisor into a single cohesive system."
    },
    {
      q: "Is StudyAI free to use?",
      a: "Yes. StudyAI is accessible to students to organize their courses, build personalized timetables, track study tasks, and conduct timed focus sessions."
    },
    {
      q: "Does StudyAI support different academic disciplines?",
      a: "Yes. You can manage courses across all fields — including Engineering, Computer Science, Natural Sciences, Business, Humanities, and Healthcare. Syllabi can be structured into chapters, units, and individual topics."
    },
    {
      q: "Can I track my study progress over time?",
      a: "Yes. StudyAI tracks completed study blocks, subject-by-subject topic coverage, completed Pomodoro sprints, active study streaks, and spaced revision retention scores."
    }
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#090D16] text-slate-800 dark:text-slate-100 font-sans antialiased selection:bg-indigo-600 selection:text-white transition-colors duration-200">
      
      {/* 1. STICKY TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-50 w-full bg-white/90 dark:bg-[#090D16]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 shadow-xs transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex items-center gap-2.5 text-left group focus:outline-hidden cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform shrink-0">
                <Brain className="w-4.5 h-4.5" />
              </div>
              <span className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                StudyAI
              </span>
            </button>
          </div>

          {/* Desktop Center Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            {navItems.map((item) => (
              <button
                key={item.href}
                onClick={() => scrollToSection(item.href)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Desktop Right Actions: Theme Toggle, Sign In, Get Started */}
          <div className="hidden sm:flex items-center gap-2.5">
            <ThemeToggle />

            {user ? (
              <button
                onClick={() => {
                  if (typeof window !== 'undefined') window.location.href = '/app';
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-sm hover:shadow-md transition-all cursor-pointer"
              >
                <span>Open Study App</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <>
                <button
                  onClick={handleSignIn}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  onClick={handleGetStarted}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-sm hover:shadow-md hover:shadow-indigo-600/20 transition-all cursor-pointer"
                >
                  Get Started
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="w-9 h-9 flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090D16]/95 backdrop-blur-md px-4 py-4 space-y-3">
            <div className="space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.href}
                  onClick={() => scrollToSection(item.href)}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
              {user ? (
                <button
                  onClick={() => {
                    if (typeof window !== 'undefined') window.location.href = '/app';
                  }}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 text-center"
                >
                  Open Study App
                </button>
              ) : (
                <>
                  <button
                    onClick={handleSignIn}
                    className="w-full py-2 px-4 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-center"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={handleGetStarted}
                    className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 text-center shadow-xs"
                  >
                    Get Started
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* 2. HERO SECTION WITH PRODUCT COLLAGE VISUALIZATION */}
      <section className="relative overflow-hidden pt-12 sm:pt-16 lg:pt-20 pb-16 sm:pb-24 border-b border-slate-200/70 dark:border-slate-800/80">
        
        {/* Subtle Ambient Background Mesh */}
        <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-60"></div>
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500/10 dark:bg-indigo-500/15 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* LEFT COLUMN: Value Proposition & CTAs */}
            <div className="lg:col-span-5 space-y-6 text-center lg:text-left">
              
              {/* Product Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/70 dark:border-indigo-800/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400"></span>
                <span>Intelligent Academic Planning Platform</span>
              </div>

              {/* Headline */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-[1.15]">
                Take Control of Your{' '}
                <span className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 dark:from-indigo-400 dark:via-indigo-300 dark:to-violet-400 bg-clip-text text-transparent">
                  Learning Journey.
                </span>
              </h1>

              {/* Supporting Text */}
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-lg mx-auto lg:mx-0">
                Plan smarter, organize your academic workload, and build consistent study habits with StudyAI — your intelligent academic companion.
              </p>

              {/* Two CTA Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
                <button
                  onClick={handleGetStarted}
                  className="w-full sm:w-auto px-7 py-3.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/25 hover:shadow-indigo-600/35 hover:-translate-y-0.5 transition-all cursor-pointer flex items-center justify-center gap-2 group"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
                <button
                  onClick={() => scrollToSection('features')}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 shadow-xs hover:-translate-y-0.5 transition-all cursor-pointer"
                >
                  Explore StudyAI
                </button>
              </div>

              {/* Small Supporting Line */}
              <div className="pt-2 text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center justify-center lg:justify-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <span>Your academic planning, all in one place.</span>
              </div>
            </div>

            {/* RIGHT COLUMN: Static Multi-Module UI Collage (Demonstrating the Dashboard & Platform) */}
            <div className="lg:col-span-7 relative pointer-events-none select-none">
              
              {/* Outer Collage Wrapper with Layered Depth */}
              <div className="relative mx-auto max-w-lg lg:max-w-none py-6 sm:py-8">
                
                {/* Floating Collage Layer 1: Top Floating Notification (AI Advisor Insight) */}
                <div className="hidden sm:flex absolute -top-1 left-8 z-30 items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-indigo-100 dark:border-indigo-900/60 shadow-lg text-xs font-semibold text-slate-800 dark:text-slate-200">
                  <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                  <span>AI Advisor: Optimal review session scheduled</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
                </div>

                {/* Main Central Product Window: Dashboard Command Center */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-2xl overflow-hidden relative z-10">
                  
                  {/* Window Bar */}
                  <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-700/60 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-rose-400"></div>
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-400"></div>
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-400"></div>
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 ml-2">
                        StudyAI &bull; Academic Command Center
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-bold px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 border border-slate-200 dark:border-slate-700">
                      <span>Semester 5</span>
                    </div>
                  </div>

                  {/* Collage Dashboard Grid */}
                  <div className="p-4 sm:p-5 space-y-4 text-left">
                    
                    {/* Top KPI Metrics Row */}
                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800">
                        <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Weekly Target</span>
                        <div className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">18.5 / 22h</div>
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">84% On Track</span>
                      </div>
                      <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800">
                        <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Today's Sessions</span>
                        <div className="text-base font-extrabold text-indigo-600 dark:text-indigo-400 mt-0.5">3 Planned</div>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">1 Completed</span>
                      </div>
                      <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800">
                        <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Study Streak</span>
                        <div className="text-base font-extrabold text-amber-500 mt-0.5">7 Days</div>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Daily Goal Met</span>
                      </div>
                    </div>

                    {/* Integrated Collage Showcase: Timetable Block & Coursework Tasks */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      
                      {/* Left Collage Pane: Timetable View */}
                      <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 space-y-2">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                            <span>Today's Timetable</span>
                          </span>
                          <span className="text-[10px] text-indigo-600 font-semibold">Confirmed</span>
                        </div>
                        <div className="space-y-1.5 text-xs">
                          <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800">
                            <p className="font-bold text-slate-900 dark:text-white line-clamp-1">Data Structures & Algo</p>
                            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">10:00 – 11:30 AM &bull; Unit 3 Done</span>
                          </div>
                          <div className="p-2 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/60">
                            <p className="font-bold text-indigo-950 dark:text-indigo-200 line-clamp-1">Database Systems</p>
                            <span className="text-[10px] text-indigo-700 dark:text-indigo-300 font-semibold">02:00 – 03:30 PM &bull; Upcoming</span>
                          </div>
                        </div>
                      </div>

                      {/* Right Collage Pane: Syllabus Progress */}
                      <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 space-y-2">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                          <span className="flex items-center gap-1.5">
                            <BookOpen className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                            <span>Syllabus Coverage</span>
                          </span>
                          <span className="text-[10px] text-emerald-600 font-bold">82% Avg</span>
                        </div>
                        <div className="space-y-2 text-xs pt-1">
                          <div>
                            <div className="flex justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                              <span>Algorithms</span>
                              <span className="text-indigo-600 font-bold">78%</span>
                            </div>
                            <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-indigo-600 h-full w-[78%]"></div>
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                              <span>Database Systems</span>
                              <span className="text-emerald-600 font-bold">85%</span>
                            </div>
                            <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-emerald-600 h-full w-[85%]"></div>
                            </div>
                          </div>
                        </div>
                      </div>

                    </div>

                  </div>
                </div>

                {/* Floating Collage Layer 2: Focus Mode Card (Bottom Right Overlap) */}
                <div className="hidden sm:flex absolute -bottom-3 -right-3 z-30 items-center gap-3 p-3.5 rounded-2xl bg-slate-900 text-white border border-slate-800 shadow-xl text-xs">
                  <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center font-mono font-bold text-xs">
                    25:00
                  </div>
                  <div>
                    <div className="font-bold">Focus Mode</div>
                    <div className="text-[10px] text-slate-400">Pomodoro Interval Active</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                    In Sprint
                  </span>
                </div>

                {/* Floating Collage Layer 3: Eisenhower Task Pill (Bottom Left Overlap) */}
                <div className="hidden sm:flex absolute -bottom-3 left-4 z-30 items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-rose-200/80 dark:border-rose-900/60 shadow-lg text-xs font-semibold text-slate-800 dark:text-slate-200">
                  <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                  <span>OS Lab 4 Submission</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 font-bold">Urgent</span>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 3. CORE FEATURES SECTION (Concise & Focused) */}
      <section id="features" className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-slate-200/70 dark:border-slate-800/80">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold uppercase tracking-wider">
            <span>Essential Tools</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Everything Needed for Academic Success.
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Six dedicated modules to structure your coursework, manage study sessions, and retain course knowledge.
          </p>
        </div>

        {/* Concise 6-Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md transition-all space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${feat.color} text-white flex items-center justify-center shadow-xs`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {feat.badge}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                  {feat.title}
                </h3>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. HOW IT WORKS (Concise 3-Step Walkthrough) */}
      <section id="how-it-works" className="py-16 sm:py-20 bg-white dark:bg-slate-900/40 border-b border-slate-200/70 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider">
              <span>Workflow</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Get Started in Three Simple Steps.
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Fast onboarding that takes you from scattered course notes to a structured academic routine.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((s) => (
              <div 
                key={s.step}
                className="bg-slate-50 dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 space-y-3"
              >
                <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-black text-xs shadow-xs">
                  {s.step}
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                  {s.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 5. FREQUENTLY ASKED QUESTIONS */}
      <section id="faq" className="py-16 sm:py-20 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-slate-200/70 dark:border-slate-800/80">
        
        <div className="text-center mb-10 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold uppercase tracking-wider">
            <span>FAQ</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Frequently Asked Questions.
          </h2>
        </div>

        <div className="space-y-3 text-left">
          {faqs.map((faq, index) => {
            const isExpanded = expandedFaq === index;
            return (
              <div 
                key={faq.q}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden"
              >
                <button
                  onClick={() => setExpandedFaq(isExpanded ? null : index)}
                  className="w-full p-4 sm:p-5 flex items-center justify-between text-left gap-4 cursor-pointer focus:outline-hidden"
                  aria-expanded={isExpanded}
                >
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    {faq.q}
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${isExpanded ? 'rotate-180 text-indigo-600' : ''}`} />
                </button>
                {isExpanded && (
                  <div className="px-4 pb-5 sm:px-5 sm:pb-5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800/60 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </section>

      {/* 6. COMPACT FINAL CALL TO ACTION */}
      <section className="py-16 sm:py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="rounded-3xl bg-gradient-to-tr from-indigo-700 via-indigo-600 to-violet-700 text-white p-8 sm:p-12 shadow-xl space-y-5">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white">
            Make Every Study Session Count.
          </h2>
          <p className="text-sm text-indigo-100 leading-relaxed max-w-md mx-auto">
            Start organizing your coursework, timetable, and study habits with StudyAI today.
          </p>
          <div className="pt-2">
            <button
              onClick={handleGetStarted}
              className="px-7 py-3 rounded-xl text-sm font-extrabold text-indigo-900 bg-white hover:bg-indigo-50 shadow-md hover:-translate-y-0.5 transition-all cursor-pointer inline-flex items-center gap-2 group"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4 text-indigo-700 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </section>

      {/* 7. COMPACT FOOTER */}
      <footer className="bg-white dark:bg-[#090D16] border-t border-slate-200/80 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            
            {/* Branding */}
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                <Brain className="w-3.5 h-3.5" />
              </div>
              <span className="font-extrabold text-slate-900 dark:text-white text-sm">StudyAI</span>
              <span className="text-slate-400">&bull;</span>
              <span className="text-[11px] text-slate-500">Academic Planning Platform</span>
            </div>

            {/* Quick Links & Legal */}
            <div className="flex items-center gap-4 text-[11px]">
              <button onClick={() => scrollToSection('features')} className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer">Features</button>
              <button onClick={() => scrollToSection('how-it-works')} className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer">How It Works</button>
              <button onClick={() => scrollToSection('faq')} className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer">FAQ</button>
              <button 
                onClick={() => { setTermsModalTab('terms'); setTermsModalOpen(true); }}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                Terms
              </button>
              <button 
                onClick={() => { setTermsModalTab('privacy'); setTermsModalOpen(true); }}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                Privacy
              </button>
            </div>

            {/* Copyright */}
            <div className="text-[11px] text-slate-400">
              &copy; {new Date().getFullYear()} StudyAI. All rights reserved.
            </div>

          </div>
        </div>
      </footer>

      {/* Terms & Privacy Modal */}
      <TermsModal 
        isOpen={termsModalOpen} 
        onClose={() => setTermsModalOpen(false)} 
        initialTab={termsModalTab} 
      />

    </div>
  );
}
