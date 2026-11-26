import React from 'react';
import { 
  X, ArrowRight, RotateCcw, Brain, Calendar, BookOpen, 
  Clock, BarChart3, Sparkles, CheckCircle2, ChevronRight, Check
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function SystemFlowModal({ isOpen, onClose, onNavigate }) {
  if (!isOpen) return null;
  const { isDark } = useTheme();

  const steps = [
    { 
      id: 'profile', 
      stepNum: 1,
      title: 'Student Registration & Profile', 
      desc: 'Sets academic year, peak productivity hours, target GPA, and learning style (VARK) preferences.', 
      tab: 'dashboard', 
      tabLabel: 'Dashboard',
      icon: Brain 
    },
    { 
      id: 'curriculum', 
      stepNum: 2,
      title: 'Add Subjects & Syllabus', 
      desc: 'Hierarchical mapping: Subjects, chapters, topics, difficulty ratings (1-5), and credit weights.', 
      tab: 'curriculum', 
      tabLabel: 'Syllabus',
      icon: BookOpen 
    },
    { 
      id: 'deadlines', 
      stepNum: 3,
      title: 'Exam Dates & Task Deadlines', 
      desc: 'Calculates exam proximity urgency weights and Eisenhower priority matrix task friction.', 
      tab: 'tasks', 
      tabLabel: 'Tasks',
      icon: Calendar 
    },
    { 
      id: 'planner', 
      stepNum: 4,
      title: 'AI Study Planner (Google OR-Tools)', 
      desc: 'Constraint satisfaction CP-SAT optimization schedules hardest courses during peak focus hours.', 
      tab: 'planner', 
      tabLabel: 'Timetable',
      icon: Calendar 
    },
    { 
      id: 'focus', 
      stepNum: 5,
      title: 'Student Studies (Pomodoro Focus)', 
      desc: '25/5 or 50/10 intervals, Web-Audio chimes, and distraction logging to stop procrastination.', 
      tab: 'focus', 
      tabLabel: 'Focus Room',
      icon: Clock 
    },
    { 
      id: 'progress', 
      stepNum: 6,
      title: 'Record Study Progress & Logs', 
      desc: 'Generates detailed StudySession & StudyLog records, incrementing daily study streak momentum.', 
      tab: 'dashboard', 
      tabLabel: 'Dashboard',
      icon: CheckCircle2 
    },
    { 
      id: 'analytics', 
      stepNum: 7,
      title: 'Analyze Performance (Pandas & NumPy)', 
      desc: 'Computes duration variance, 3-day rolling averages, and distraction correlation metrics.', 
      tab: 'dashboard', 
      tabLabel: 'Dashboard',
      icon: BarChart3 
    },
    { 
      id: 'adaptive', 
      stepNum: 8,
      title: 'Study Plan Completed? Check & Branch', 
      desc: 'If No: Reschedules backlog via Adaptive Engine. If Yes: Generates ML Archetype recommendations.', 
      tab: 'advisor', 
      tabLabel: 'AI Advisor',
      icon: Sparkles 
    },
  ];

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm animate-backdrop flex items-center justify-center p-3 sm:p-5 md:p-6"
      onClick={onClose}
    >
      <div 
        className={`rounded-2xl max-w-5xl w-full shadow-2xl border animate-modal-pop my-auto flex flex-col max-h-[92vh] overflow-hidden transition-colors ${
          isDark 
            ? 'bg-slate-900 border-slate-800 text-slate-100 shadow-black/80' 
            : 'bg-white border-slate-200 text-slate-900 shadow-2xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Fixed Header */}
        <div className={`shrink-0 px-6 py-4 sm:px-8 sm:py-5 border-b flex items-center justify-between transition-colors ${
          isDark ? 'bg-slate-900/95 border-slate-800' : 'bg-white border-slate-200/80'
        }`}>
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-700 to-violet-600 text-white flex items-center justify-center font-bold shadow-lg shadow-indigo-600/30 shrink-0">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <h2 className={`text-base sm:text-lg lg:text-xl font-bold tracking-tight leading-tight ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}>
                System Flowchart Architecture
              </h2>
              <p className={`text-xs mt-0.5 leading-normal ${
                isDark ? 'text-slate-400' : 'text-slate-500'
              }`}>
                Interactive execution pipeline & algorithmic workflow of the StudyAI platform.
              </p>
            </div>
          </div>

          <button 
            onClick={onClose} 
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
              isDark 
                ? 'text-slate-400 hover:text-white hover:bg-slate-800' 
                : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
            }`}
            title="Close Flowchart (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body Container */}
        <div className={`flex-1 overflow-y-auto modal-scrollbar p-5 sm:p-6 lg:p-7 space-y-5 ${
          isDark ? 'bg-slate-900' : 'bg-slate-50/50'
        }`}>
          
          {/* Step Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-4.5">
            {steps.map((st) => {
              const IconComp = st.icon;
              return (
                <div 
                  key={st.id}
                  onClick={() => { onNavigate(st.tab); onClose(); }}
                  className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer group flex flex-col justify-between ${
                    isDark 
                      ? 'bg-slate-800/85 hover:bg-slate-800 border-slate-700/80 hover:border-indigo-500 shadow-sm hover:shadow-lg hover:shadow-indigo-950/40' 
                      : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-indigo-400 shadow-xs hover:shadow-md'
                  }`}
                >
                  {/* Top Content Row */}
                  <div className="flex items-start gap-3.5">
                    {/* Step Icon Badge */}
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all shadow-2xs mt-0.5 ${
                      isDark 
                        ? 'bg-indigo-950/80 text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white group-hover:scale-105' 
                        : 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white group-hover:scale-105'
                    }`}>
                      <IconComp className="w-5 h-5" />
                    </div>

                    {/* Step Header & Body */}
                    <div className="flex-1 min-w-0">
                      {/* Meta Pill Row */}
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className={`text-[10px] font-extrabold tracking-wider uppercase px-2 py-0.5 rounded-md border shrink-0 ${
                          isDark 
                            ? 'bg-indigo-950/60 text-indigo-300 border-indigo-800/60' 
                            : 'bg-indigo-50 text-indigo-700 border-indigo-200/80'
                        }`}>
                          Step {st.stepNum}
                        </span>

                        <span className={`text-[10px] font-semibold uppercase tracking-wider font-mono px-2 py-0.5 rounded border shrink-0 ${
                          isDark 
                            ? 'bg-slate-800 text-slate-300 border-slate-700' 
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                        style={isDark ? { backgroundColor: '#1e293b' } : {}}
                        >
                          {st.tabLabel}
                        </span>
                      </div>

                      {/* Step Title */}
                      <h3 className={`text-xs sm:text-sm font-bold leading-snug transition-colors ${
                        isDark ? 'text-white group-hover:text-indigo-400' : 'text-slate-900 group-hover:text-indigo-600'
                      }`}>
                        {st.title}
                      </h3>

                      {/* Step Description */}
                      <p className={`text-[11px] sm:text-xs mt-1.5 leading-relaxed font-normal ${
                        isDark ? 'text-slate-300' : 'text-slate-600'
                      }`}>
                        {st.desc}
                      </p>
                    </div>
                  </div>

                  {/* Card Bottom Action Row */}
                  <div className={`mt-4 pt-3 border-t flex items-center justify-between text-xs font-semibold ${
                    isDark ? 'border-slate-700/60 text-indigo-400' : 'border-slate-100 text-indigo-600'
                  }`}>
                    <span className="flex items-center gap-1.5 group-hover:translate-x-1 transition-transform">
                      <span>Launch Module</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                    <span className={`text-[10px] font-medium tracking-wide ${
                      isDark ? 'text-slate-400' : 'text-slate-400'
                    }`}>
                      Navigate &rarr;
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Decision Branching Box */}
          <div className={`p-4 sm:p-5.5 rounded-2xl border flex flex-col lg:flex-row lg:items-center justify-between gap-4.5 transition-colors ${
            isDark 
              ? 'bg-indigo-950/40 border-indigo-900/60' 
              : 'bg-indigo-50/80 border-indigo-200/70'
          }`}>
            <div className="flex items-start gap-3.5 flex-1 min-w-0">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 shadow-2xs ${
                isDark ? 'bg-amber-950/60 text-amber-400 border border-amber-900/50' : 'bg-amber-100 text-amber-600'
              }`}>
                <RotateCcw className="w-5 h-5" />
              </div>

              <div className="space-y-2 flex-1 min-w-0">
                <h4 className={`font-bold text-xs sm:text-sm tracking-tight ${
                  isDark ? 'text-white' : 'text-slate-900'
                }`}>
                  Study Plan Completed? Adaptive Decision Logic
                </h4>

                <div className="space-y-1.5 text-[11px] sm:text-xs leading-relaxed">
                  {/* Branch No */}
                  <div className="flex items-start gap-2">
                    <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] shrink-0 mt-0.5 ${
                      isDark 
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' 
                        : 'bg-rose-100 text-rose-700 border border-rose-200'
                    }`}>
                      IF NO
                    </span>
                    <p className={isDark ? 'text-slate-200' : 'text-slate-700'}>
                      Missed slots trigger{' '}
                      <code className={`px-1.5 py-0.5 rounded font-mono text-[10px] border ${
                        isDark 
                          ? 'bg-slate-900 text-indigo-300 border-slate-700' 
                          : 'bg-white text-indigo-700 border-indigo-200'
                      }`}>
                        adaptive_rebalance_schedule()
                      </code>{' '}
                      to shift backlogged topics forward without overload.
                    </p>
                  </div>

                  {/* Branch Yes */}
                  <div className="flex items-start gap-2">
                    <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] shrink-0 mt-0.5 ${
                      isDark 
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' 
                        : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                    }`}>
                      IF YES
                    </span>
                    <p className={isDark ? 'text-slate-200' : 'text-slate-700'}>
                      Generates Pandas statistical completion reports and Scikit-Learn archetype recommendations.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <button 
              onClick={() => { onNavigate('planner'); onClose(); }}
              className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white rounded-xl font-bold text-xs shadow-md shadow-indigo-600/30 whitespace-nowrap transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0 self-stretch lg:self-auto"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Test Adaptive Planner</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
