import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  CheckSquare, Square, LayoutGrid, Kanban, Plus, Minus, Clock, 
  AlertTriangle, CheckCircle2, Calendar, Edit3, Trash2, 
  Filter, Search, Play, BookOpen, Tag, ChevronDown, 
  ChevronUp, ChevronLeft, ChevronRight, X, Check, ArrowRight, ShieldCheck, Award,
  Sparkles, Layers, ListFilter, CalendarDays, CalendarClock, AlertCircle,
  GraduationCap, BookMarked, UserCheck, RefreshCw, Zap
} from 'lucide-react';
import confetti from 'canvas-confetti';
import api from '../api';

// Animated Human Student SVG Illustration for Zero Course Enrollment
function NoCourseEnrollmentIllustration() {
  return (
    <div className="relative w-72 h-72 sm:w-80 sm:h-80 mx-auto select-none pointer-events-none">
      <svg
        viewBox="0 0 400 400"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-md"
      >
        {/* Soft Ambient Background Glow */}
        <circle cx="200" cy="200" r="140" fill="#EEF2FF" className="dark:fill-indigo-950/40" />
        <circle cx="200" cy="200" r="105" fill="#E0E7FF" className="dark:fill-indigo-900/30" />

        {/* Floating Sparks / Stars with CSS keyframes */}
        <g className="animate-pulse">
          <path d="M 90 120 L 93 128 L 101 131 L 93 134 L 90 142 L 87 134 L 79 131 L 87 128 Z" fill="#F59E0B" />
          <path d="M 310 110 L 312 116 L 318 118 L 312 120 L 310 126 L 308 120 L 302 118 L 308 116 Z" fill="#6366F1" />
          <path d="M 320 250 L 322 256 L 328 258 L 322 260 L 320 266 L 318 260 L 312 258 L 318 256 Z" fill="#10B981" />
        </g>

        {/* Study Desk */}
        <rect x="70" y="270" width="260" height="14" rx="7" fill="#CBD5E1" className="dark:fill-slate-700" />
        <rect x="90" y="284" width="12" height="45" rx="3" fill="#94A3B8" className="dark:fill-slate-800" />
        <rect x="298" y="284" width="12" height="45" rx="3" fill="#94A3B8" className="dark:fill-slate-800" />

        {/* Stack of Books on Desk */}
        <rect x="100" y="254" width="55" height="16" rx="3" fill="#6366F1" />
        <rect x="103" y="240" width="50" height="14" rx="3" fill="#3B82F6" />
        <rect x="106" y="228" width="45" height="12" rx="3" fill="#10B981" />
        <rect x="108" y="259" width="30" height="2" fill="#E0E7FF" />

        {/* Desk Lamp */}
        <path d="M 275 270 L 275 220 L 255 200" stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
        <path d="M 245 190 L 265 205 L 240 215 Z" fill="#F59E0B" />
        <circle cx="275" cy="270" r="8" fill="#475569" />

        {/* Human Student Character sitting at desk */}
        <g className="animate-bounce" style={{ animationDuration: '3.5s' }}>
          {/* Student Torso / Hoodie */}
          <path
            d="M 160 270 C 160 210, 230 210, 230 270 Z"
            fill="#4F46E5"
            className="dark:fill-indigo-600"
          />
          {/* Hoodie Collar */}
          <path d="M 183 218 Q 195 235 207 218 Z" fill="#4338CA" />

          {/* Student Head & Hair */}
          <circle cx="195" cy="180" r="28" fill="#FCD34D" />
          {/* Hair */}
          <path
            d="M 168 178 C 168 152, 222 152, 222 178 C 218 160, 172 160, 168 178 Z"
            fill="#1E293B"
          />
          {/* Face Details: Glasses & Smile */}
          <circle cx="187" cy="180" r="6" stroke="#1E293B" strokeWidth="2.5" fill="none" />
          <circle cx="203" cy="180" r="6" stroke="#1E293B" strokeWidth="2.5" fill="none" />
          <line x1="193" y1="180" x2="197" y2="180" stroke="#1E293B" strokeWidth="2.5" />
          <path d="M 191 193 Q 195 197 199 193" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" fill="none" />

          {/* Student Arms reading notebook */}
          <path d="M 165 250 L 185 265 L 180 270" stroke="#FCD34D" strokeWidth="6" strokeLinecap="round" />
          <path d="M 225 250 L 205 265 L 210 270" stroke="#FCD34D" strokeWidth="6" strokeLinecap="round" />

          {/* Open Notebook on Desk */}
          <path d="M 175 264 L 195 260 L 215 264 L 215 272 L 195 268 L 175 272 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <line x1="195" y1="260" x2="195" y2="268" stroke="#94A3B8" strokeWidth="1.5" />
        </g>

        {/* Floating Animated Graduation Cap above Student */}
        <g className="animate-bounce" style={{ animationDuration: '4s' }}>
          <polygon points="200,90 240,105 200,120 160,105" fill="#1E293B" />
          <polygon points="180,113 220,113 220,125 180,125" fill="#0F172A" />
          <path d="M 235 107 L 245 125" stroke="#F59E0B" strokeWidth="2" />
          <circle cx="245" cy="126" r="3" fill="#F59E0B" />
        </g>

        {/* Floating Course Enrollment Card with Question Mark */}
        <g className="animate-pulse" style={{ animationDuration: '2.5s' }}>
          <rect x="250" y="130" width="60" height="40" rx="8" fill="#FFFFFF" className="dark:fill-slate-800" stroke="#818CF8" strokeWidth="2" />
          <text x="280" y="156" textAnchor="middle" fill="#6366F1" fontSize="22" fontWeight="bold">?</text>
        </g>
      </svg>
    </div>
  );
}

// Custom Clean & Non-Cluttered Date and Time Picker
// Disallows past dates, aligns typography & margins, and applies custom sleek scrollbars
function StudyDateTimePicker({ value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Parse value or default to tomorrow at 18:00
  const parsed = useMemo(() => {
    let d = value ? new Date(value) : null;
    if (!d || isNaN(d.getTime())) {
      d = new Date();
      d.setDate(d.getDate() + 1);
      d.setHours(18, 0, 0, 0);
    }
    return d;
  }, [value]);

  const [viewYear, setViewYear] = useState(parsed.getFullYear());
  const [viewMonth, setViewMonth] = useState(parsed.getMonth()); // 0-11

  // Synchronize viewYear and viewMonth when parsed changes if popup is open
  useEffect(() => {
    setViewYear(parsed.getFullYear());
    setViewMonth(parsed.getMonth());
  }, [parsed]);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Current real-world datetime reference
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const currentDate = now.getDate();
  const todayZero = new Date(currentYear, currentMonth, currentDate, 0, 0, 0, 0);

  // Month navigation logic: never allow viewing months before the current month
  const canGoPrevMonth = viewYear > currentYear || (viewYear === currentYear && viewMonth > currentMonth);

  const handlePrevMonth = () => {
    if (!canGoPrevMonth) return;
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(viewYear - 1);
    } else {
      setViewMonth(viewMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(viewYear + 1);
    } else {
      setViewMonth(viewMonth + 1);
    }
  };

  // Days in month calculation
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay(); // 0 = Sun

  // Format Helper: YYYY-MM-DDTHH:mm
  const formatDateTimeLocal = (dateObj) => {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    const h = String(dateObj.getHours()).padStart(2, '0');
    const min = String(dateObj.getMinutes()).padStart(2, '0');
    return `${y}-${m}-${d}T${h}:${min}`;
  };

  const handleSelectDay = (dayNum) => {
    const candidate = new Date(viewYear, viewMonth, dayNum, parsed.getHours(), parsed.getMinutes(), 0, 0);
    // If selecting today and current hours/mins have already passed, bump to next hour
    if (candidate.toDateString() === now.toDateString() && candidate < now) {
      const nextHour = Math.min(23, now.getHours() + 1);
      candidate.setHours(nextHour, 0, 0, 0);
    }
    onChange(formatDateTimeLocal(candidate));
  };

  const handleSelectHour = (h) => {
    const candidate = new Date(parsed);
    candidate.setHours(h);
    if (candidate.toDateString() === now.toDateString() && h < now.getHours()) {
      return;
    }
    onChange(formatDateTimeLocal(candidate));
  };

  const handleSelectMinute = (m) => {
    const candidate = new Date(parsed);
    candidate.setMinutes(m);
    if (isSelectedDateToday && parsed.getHours() === now.getHours() && m < now.getMinutes()) {
      return;
    }
    onChange(formatDateTimeLocal(candidate));
  };

  // Quick Preset Date Helpers
  const handleQuickPreset = (offsetDays, defaultHour = 18, defaultMin = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    d.setHours(defaultHour, defaultMin, 0, 0);
    if (d < now) {
      d.setDate(d.getDate() + 1);
      d.setHours(18, 0, 0, 0);
    }
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    onChange(formatDateTimeLocal(d));
  };

  const handleQuickTimePreset = (hour, minute) => {
    const d = new Date(parsed);
    d.setHours(hour, minute, 0, 0);
    if (d < now) {
      d.setDate(d.getDate() + 1);
      setViewYear(d.getFullYear());
      setViewMonth(d.getMonth());
    }
    onChange(formatDateTimeLocal(d));
  };

  // Formatted trigger text
  const formattedDisplay = useMemo(() => {
    if (!value) return 'Choose due date & time...';
    try {
      const d = new Date(value);
      const isToday = d.toDateString() === now.toDateString();
      const tmrw = new Date();
      tmrw.setDate(tmrw.getDate() + 1);
      const isTomorrow = d.toDateString() === tmrw.toDateString();

      const timeString = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true });

      if (isToday) return `Today • ${timeString}`;
      if (isTomorrow) return `Tomorrow • ${timeString}`;

      const dateString = d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
      return `${dateString} • ${timeString}`;
    } catch {
      return value;
    }
  }, [value, now]);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const HOURS = Array.from({ length: 24 }, (_, i) => i);
  const MINUTES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

  const isSelectedDateToday = parsed.toDateString() === now.toDateString();

  return (
    <div className="relative" ref={containerRef}>
      {/* Trigger Button Input (Replaces ugly native browser input) */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full h-10 px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/60 hover:bg-white dark:hover:bg-slate-800 rounded-xl text-slate-800 dark:text-slate-100 font-medium text-xs flex items-center justify-between gap-2 shadow-2xs hover:border-slate-300 dark:hover:border-slate-600 transition-all cursor-pointer text-left"
      >
        <div className="flex items-center gap-2 truncate">
          <CalendarDays className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span className="truncate text-slate-800 dark:text-slate-100">{formattedDisplay}</span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-400 shrink-0">
          <Clock className="w-3.5 h-3.5" />
          <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {/* Expandable Inline Calendar & Time Picker */}
      {isOpen && (
        <div className="mt-2 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-2xl p-3.5 space-y-3 shadow-lg animate-modal-pop w-full">
          
          {/* Quick Date Shortcuts Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 border-b border-slate-100 dark:border-slate-800">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0 mr-1">Quick picks:</span>
            <button
              type="button"
              onClick={() => handleQuickPreset(0, Math.min(23, now.getHours() + 2), 0)}
              className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 dark:bg-slate-800 dark:hover:bg-indigo-950 text-slate-700 dark:text-slate-300 transition-colors shrink-0 cursor-pointer"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => handleQuickPreset(1, 18, 0)}
              className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 dark:bg-slate-800 dark:hover:bg-indigo-950 text-slate-700 dark:text-slate-300 transition-colors shrink-0 cursor-pointer"
            >
              Tomorrow
            </button>
            <button
              type="button"
              onClick={() => handleQuickPreset(3, 18, 0)}
              className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 dark:bg-slate-800 dark:hover:bg-indigo-950 text-slate-700 dark:text-slate-300 transition-colors shrink-0 cursor-pointer"
            >
              In 3 Days
            </button>
            <button
              type="button"
              onClick={() => handleQuickPreset(7, 18, 0)}
              className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 dark:bg-slate-800 dark:hover:bg-indigo-950 text-slate-700 dark:text-slate-300 transition-colors shrink-0 cursor-pointer"
            >
              Next Week
            </button>
          </div>

          {/* Month & Year Navigation */}
          <div className="flex items-center justify-between px-1">
            <button
              type="button"
              disabled={!canGoPrevMonth}
              onClick={handlePrevMonth}
              className={`w-7 h-7 rounded-xl flex items-center justify-center transition-colors ${
                canGoPrevMonth 
                  ? 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer' 
                  : 'text-slate-300 dark:text-slate-700 cursor-not-allowed opacity-30'
              }`}
              title="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="text-xs font-extrabold text-slate-900 dark:text-white tracking-wide">
              {monthNames[viewMonth]} {viewYear}
            </span>

            <button
              type="button"
              onClick={handleNextMonth}
              className="w-7 h-7 rounded-xl flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
              title="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Dual Panel: Calendar Grid (Left) + Time Picker (Right) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            
            {/* Calendar 7-column Grid (2 Cols) */}
            <div className="sm:col-span-2 space-y-1">
              {/* Day Initials Header */}
              <div className="grid grid-cols-7 text-center">
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                  <span key={d} className="text-[10px] font-bold text-slate-400 dark:text-slate-500 py-0.5">
                    {d}
                  </span>
                ))}
              </div>

              {/* Day Buttons */}
              <div className="grid grid-cols-7 gap-1 text-center">
                {/* Empty leading offset */}
                {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                  <div key={`empty-${i}`} className="w-7 h-7" />
                ))}

                {/* Days of the month */}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const dayNum = i + 1;
                  const dayDate = new Date(viewYear, viewMonth, dayNum, 0, 0, 0, 0);
                  const isPast = dayDate < todayZero;
                  const isToday = dayDate.getTime() === todayZero.getTime();
                  const isSelected = (
                    parsed.getFullYear() === viewYear &&
                    parsed.getMonth() === viewMonth &&
                    parsed.getDate() === dayNum
                  );

                  return (
                    <button
                      key={dayNum}
                      type="button"
                      disabled={isPast}
                      onClick={() => handleSelectDay(dayNum)}
                      className={`w-7 h-7 mx-auto rounded-lg text-[11px] flex items-center justify-center transition-all ${
                        isPast
                          ? 'text-slate-300 dark:text-slate-600 line-through cursor-not-allowed select-none opacity-30'
                          : isSelected
                            ? 'bg-indigo-600 text-white font-extrabold shadow-sm scale-105'
                            : isToday
                              ? 'border border-indigo-500 font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 cursor-pointer'
                              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium cursor-pointer'
                      }`}
                    >
                      {dayNum}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Time Columns (1 Col): Hours & Minutes with Custom Scrollbar Effect */}
            <div className="border-t sm:border-t-0 sm:border-l border-slate-100 dark:border-slate-800 pt-2 sm:pt-0 sm:pl-3 space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                <span>Hour</span>
                <span>Min</span>
              </div>

              <div className="flex items-center gap-1.5">
                {/* Hours Column */}
                <div className="flex-1 max-h-44 overflow-y-auto picker-scrollbar space-y-1 pr-1">
                  {HOURS.map((h) => {
                    const isPastHour = isSelectedDateToday && h < now.getHours();
                    const isSelected = parsed.getHours() === h;
                    const hStr = String(h).padStart(2, '0');
                    return (
                      <button
                        key={h}
                        type="button"
                        disabled={isPastHour}
                        onClick={() => handleSelectHour(h)}
                        className={`w-full py-1 text-center rounded-md text-[11px] font-mono transition-colors ${
                          isPastHour
                            ? 'text-slate-300 dark:text-slate-700 line-through cursor-not-allowed opacity-30'
                            : isSelected
                              ? 'bg-indigo-600 text-white font-bold shadow-2xs'
                              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer font-medium'
                        }`}
                      >
                        {hStr}
                      </button>
                    );
                  })}
                </div>

                {/* Colon Separator */}
                <span className="text-slate-300 dark:text-slate-600 font-bold">:</span>

                {/* Minutes Column */}
                <div className="flex-1 max-h-44 overflow-y-auto picker-scrollbar space-y-1 pr-1">
                  {MINUTES.map((m) => {
                    const isPastMinute = isSelectedDateToday && parsed.getHours() === now.getHours() && m < now.getMinutes();
                    const isSelected = Math.abs(parsed.getMinutes() - m) < 3 || (parsed.getMinutes() === m);
                    const mStr = String(m).padStart(2, '0');
                    return (
                      <button
                        key={m}
                        type="button"
                        disabled={isPastMinute}
                        onClick={() => handleSelectMinute(m)}
                        className={`w-full py-1 text-center rounded-md text-[11px] font-mono transition-colors ${
                          isPastMinute
                            ? 'text-slate-300 dark:text-slate-700 line-through cursor-not-allowed opacity-30'
                            : isSelected
                              ? 'bg-indigo-600 text-white font-bold shadow-2xs'
                              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer font-medium'
                        }`}
                      >
                        {mStr}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

          </div>

          {/* Quick Time Preset Buttons */}
          <div className="pt-1.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">Common times:</span>
            <button
              type="button"
              onClick={() => handleQuickTimePreset(9, 0)}
              className="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 dark:bg-slate-800 dark:hover:bg-indigo-950 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
            >
              9:00 AM
            </button>
            <button
              type="button"
              onClick={() => handleQuickTimePreset(14, 0)}
              className="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 dark:bg-slate-800 dark:hover:bg-indigo-950 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
            >
              2:00 PM
            </button>
            <button
              type="button"
              onClick={() => handleQuickTimePreset(18, 0)}
              className="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 dark:bg-slate-800 dark:hover:bg-indigo-950 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
            >
              6:00 PM
            </button>
            <button
              type="button"
              onClick={() => handleQuickTimePreset(23, 59)}
              className="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 dark:bg-slate-800 dark:hover:bg-indigo-950 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
            >
              11:59 PM (Night)
            </button>
          </div>

          {/* Footer with Done button */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 truncate max-w-[200px]">
              {parsed < now ? (
                <span className="text-rose-500 font-bold">⚠️ Please pick a future time</span>
              ) : (
                <span>✓ Set for {parsed.toLocaleDateString([], { month: 'short', day: 'numeric' })} at {parsed.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })}</span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="px-3.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition-colors shadow-xs cursor-pointer"
            >
              Done
            </button>
          </div>

        </div>
      )}
    </div>
  );
}

export default function TasksModule({ tasksData, subjects = [], onRefresh, onLaunchFocus, onNavigate }) {
  // View mode: 'list' (Chronological Deadlines), 'kanban', 'eisenhower'
  const [viewMode, setViewMode] = useState('list');
  
  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'pending' | 'completed' | 'overdue'
  const [priorityFilter, setPriorityFilter] = useState('all'); // 'all' | 'urgent' | 'high' | 'medium' | 'low'
  const [selectedCourseId, setSelectedCourseId] = useState('all'); // Enrolled Course Filter
  const [deadlineFilter, setDeadlineFilter] = useState('all'); // 'all' | 'overdue' | 'today' | 'week' | 'later'

  // Modal States
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null); // null = create, object = edit
  const [taskForm, setTaskForm] = useState({
    title: '',
    subject: subjects[0]?.id || '',
    task_type: 'assignment',
    priority: 'medium',
    due_date: '',
    estimated_minutes: 60,
    description: '',
    status: 'todo'
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  // Delete Confirmation Modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Toast Notification State
  const [notification, setNotification] = useState(null);
  const showToast = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3500);
  };

  // Quick Enrollment Action State
  const [enrollingDemo, setEnrollingDemo] = useState(false);

  // Raw tasks and enrolled courses from API
  const allTasks = tasksData?.all_tasks || [];
  const enrolledCourses = subjects.length > 0 ? subjects : (tasksData?.enrolled_courses || []);
  const hasEnrolledCourses = enrolledCourses.length > 0;

  const statistics = tasksData?.statistics || {
    total: allTasks.length,
    pending: allTasks.filter(t => t.status !== 'completed').length,
    completed: allTasks.filter(t => t.status === 'completed').length,
    overdue: allTasks.filter(t => t.is_overdue).length,
    completion_rate: allTasks.length ? Math.round((allTasks.filter(t => t.status === 'completed').length / allTasks.length) * 100) : 0
  };

  // One-Click Demo Course Enrollment
  const handleEnrollDemoCourse = async () => {
    setEnrollingDemo(true);
    try {
      await api.post('/curriculum/subjects/', {
        name: 'Advanced Java Programming',
        code: 'CSE406',
        category: 'technical',
        semester: 6,
        credit_hours: 4,
        difficulty: 3,
        importance: 4,
        color: '#059669',
        exam_date: '2026-11-27',
        description: 'Core departmental Java coursework covering Streams, Lambdas, and Multithreading.'
      });
      confetti({ particleCount: 75, spread: 70, origin: { y: 0.6 } });
      showToast('Enrolled in CSE406: Advanced Java! You can now manage assignments.');
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error("Error creating course:", err);
      showToast('Could not enroll course. Please try via Syllabus tab.', 'error');
    } finally {
      setEnrollingDemo(false);
    }
  };

  // Helper to format deadline date-time friendly
  const formatFriendlyDateTime = (isoString) => {
    if (!isoString) return { dateStr: 'No deadline', timeStr: '', relative: '', isOverdue: false, isToday: false };
    try {
      const dt = new Date(isoString);
      const now = new Date();
      const isPast = dt < now;

      const dateStr = dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      const timeStr = dt.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

      const diffMs = dt.getTime() - now.getTime();
      const diffHours = Math.round(diffMs / (1000 * 60 * 60));
      const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

      let relative = '';
      const isToday = dt.toDateString() === now.toDateString();

      if (isPast) {
        const absHours = Math.abs(diffHours);
        if (absHours < 24) {
          relative = `Overdue by ${absHours} hour(s)`;
        } else {
          const absDays = Math.abs(Math.floor(diffMs / (1000 * 60 * 60 * 24)));
          relative = `Overdue by ${absDays} day(s)`;
        }
      } else {
        if (isToday) {
          relative = diffHours <= 1 ? 'Due in less than an hour' : `Due today (${diffHours}h left)`;
        } else if (diffDays === 1) {
          relative = 'Due tomorrow';
        } else if (diffDays <= 7) {
          relative = `Due in ${diffDays} days`;
        } else {
          relative = `Due in ${diffDays} days`;
        }
      }

      return { dateStr, timeStr, relative, isOverdue: isPast, isToday };
    } catch {
      return { dateStr: isoString, timeStr: '', relative: '', isOverdue: false, isToday: false };
    }
  };

  // Helper to convert ISO string to HTML datetime-local: YYYY-MM-DDTHH:MM
  const toDateTimeLocalValue = (isoString) => {
    if (!isoString) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(18, 0, 0, 0);
      const y = tomorrow.getFullYear();
      const m = String(tomorrow.getMonth() + 1).padStart(2, '0');
      const d = String(tomorrow.getDate()).padStart(2, '0');
      const h = String(tomorrow.getHours()).padStart(2, '0');
      const min = String(tomorrow.getMinutes()).padStart(2, '0');
      return `${y}-${m}-${d}T${h}:${min}`;
    }
    try {
      const dt = new Date(isoString);
      const y = dt.getFullYear();
      const m = String(dt.getMonth() + 1).padStart(2, '0');
      const d = String(dt.getDate()).padStart(2, '0');
      const h = String(dt.getHours()).padStart(2, '0');
      const min = String(dt.getMinutes()).padStart(2, '0');
      return `${y}-${m}-${d}T${h}:${min}`;
    } catch {
      return '';
    }
  };

  // Filter and search tasks connected to Enrolled Courses
  const filteredTasks = useMemo(() => {
    return allTasks.filter(t => {
      // 1. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = t.title?.toLowerCase().includes(q);
        const matchesDesc = t.description?.toLowerCase().includes(q);
        const matchesSubject = t.subject_code?.toLowerCase().includes(q) || t.subject_name?.toLowerCase().includes(q);
        if (!matchesTitle && !matchesDesc && !matchesSubject) return false;
      }

      // 2. Enrolled Course Filter
      if (selectedCourseId !== 'all' && String(t.subject) !== String(selectedCourseId)) {
        return false;
      }

      // 3. Status Filter
      if (statusFilter === 'pending' && t.status === 'completed') return false;
      if (statusFilter === 'completed' && t.status !== 'completed') return false;
      if (statusFilter === 'overdue' && (!t.is_overdue || t.status === 'completed')) return false;

      // 4. Priority Filter
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;

      // 5. Deadline Filter
      if (deadlineFilter !== 'all') {
        const now = new Date();
        const due = t.due_date ? new Date(t.due_date) : null;
        if (!due) return false;

        if (deadlineFilter === 'overdue') {
          if (!t.is_overdue || t.status === 'completed') return false;
        } else if (deadlineFilter === 'today') {
          if (due.toDateString() !== now.toDateString()) return false;
        } else if (deadlineFilter === 'week') {
          const weekLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
          if (due < now || due > weekLater) return false;
        } else if (deadlineFilter === 'later') {
          const weekLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
          if (due <= weekLater) return false;
        }
      }

      return true;
    });
  }, [allTasks, searchQuery, selectedCourseId, statusFilter, priorityFilter, deadlineFilter]);

  // Chronologically sorted tasks for Deadlines View
  const chronologicalTasks = useMemo(() => {
    return [...filteredTasks].sort((a, b) => {
      if (statusFilter === 'all') {
        if (a.status === 'completed' && b.status !== 'completed') return 1;
        if (a.status !== 'completed' && b.status === 'completed') return -1;
      }
      const da = a.due_date ? new Date(a.due_date).getTime() : 0;
      const db = b.due_date ? new Date(b.due_date).getTime() : 0;
      return da - db;
    });
  }, [filteredTasks, statusFilter]);

  // Kanban Columns
  const kanban = useMemo(() => {
    return {
      todo: filteredTasks.filter(t => t.status === 'todo'),
      in_progress: filteredTasks.filter(t => t.status === 'in_progress'),
      completed: filteredTasks.filter(t => t.status === 'completed'),
    };
  }, [filteredTasks]);

  // Eisenhower Quadrants
  const eisenhower = useMemo(() => {
    const active = filteredTasks.filter(t => t.status !== 'completed');
    return {
      q1_do_first: active.filter(t => t.is_important && t.is_urgent),
      q2_schedule: active.filter(t => t.is_important && !t.is_urgent),
      q3_delegate: active.filter(t => !t.is_important && t.is_urgent),
      q4_eliminate: active.filter(t => !t.is_important && !t.is_urgent),
    };
  }, [filteredTasks]);

  // 1-Click Status Update / Toggle
  const handleToggleStatus = async (task, e) => {
    if (e) e.stopPropagation();
    const newStatus = task.status === 'completed' ? 'todo' : 'completed';
    try {
      await api.patch(`/tasks/${task.id}/status/`, { status: newStatus });
      if (newStatus === 'completed') {
        confetti({ particleCount: 75, spread: 70, origin: { y: 0.65 } });
        showToast(`Great job! '${task.title}' marked as completed.`);
      } else {
        showToast(`Task marked as to-do.`);
      }
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error("Error updating status:", err);
      showToast(err.response?.data?.error || 'Could not update status.', 'error');
    }
  };

  // Open Add Task Modal (pre-selects enrolled course)
  const handleOpenAddModal = () => {
    setEditingTask(null);
    setFormError(null);
    const initialSubject = selectedCourseId !== 'all' ? selectedCourseId : (enrolledCourses[0]?.id || '');
    setTaskForm({
      title: '',
      subject: initialSubject,
      task_type: 'assignment',
      priority: 'medium',
      due_date: toDateTimeLocalValue(null),
      estimated_minutes: 60,
      description: '',
      status: 'todo'
    });
    setTaskModalOpen(true);
  };

  // Open Edit Task Modal
  const handleOpenEditModal = (task, e) => {
    if (e) e.stopPropagation();
    setEditingTask(task);
    setFormError(null);
    setTaskForm({
      title: task.title || '',
      subject: task.subject || (enrolledCourses[0]?.id || ''),
      task_type: task.task_type || 'assignment',
      priority: task.priority || 'medium',
      due_date: toDateTimeLocalValue(task.due_date),
      estimated_minutes: task.estimated_minutes || 60,
      description: task.description || '',
      status: task.status || 'todo'
    });
    setTaskModalOpen(true);
  };

  // Save Task (Create or Update with Course Validation)
  const handleSaveTask = async (e) => {
    e.preventDefault();
    setFormError(null);

    if (!taskForm.title.trim()) {
      setFormError('Please enter a task name.');
      return;
    }
    if (!taskForm.due_date) {
      setFormError('Please choose a due date and time.');
      return;
    }

    const selectedDue = new Date(taskForm.due_date);
    const now = new Date();
    if (selectedDue.getTime() < now.getTime() - 60000) {
      setFormError('Due date cannot be in the past. Please choose an upcoming date and time.');
      return;
    }

    setFormSubmitting(true);
    try {
      const payload = {
        title: taskForm.title.trim(),
        subject: taskForm.subject || null,
        task_type: taskForm.task_type,
        priority: taskForm.priority,
        due_date: new Date(taskForm.due_date).toISOString(),
        estimated_minutes: parseInt(taskForm.estimated_minutes, 10) || 60,
        description: taskForm.description.trim(),
        status: taskForm.status
      };

      if (editingTask) {
        await api.patch(`/tasks/${editingTask.id}/`, payload);
        showToast(`Task '${payload.title}' updated.`);
      } else {
        await api.post('/tasks/', payload);
        showToast(`Task '${payload.title}' added.`);
      }

      setTaskModalOpen(false);
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error("Error saving task:", err);
      const errDetail = err.response?.data?.error || (typeof err.response?.data === 'object' ? Object.values(err.response.data)[0] : 'Could not save task.');
      setFormError(Array.isArray(errDetail) ? errDetail[0] : String(errDetail));
    } finally {
      setFormSubmitting(false);
    }
  };

  // Open Delete Confirmation
  const handleOpenDeleteModal = (task, e) => {
    if (e) e.stopPropagation();
    setTaskToDelete(task);
    setDeleteModalOpen(true);
  };

  // Confirm Delete
  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/tasks/${taskToDelete.id}/`);
      showToast(`Task '${taskToDelete.title}' deleted.`);
      setDeleteModalOpen(false);
      setTaskToDelete(null);
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error("Error deleting task:", err);
      showToast('Could not delete task. Please try again.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  // Render a Task Card (used in Kanban & Eisenhower)
  const renderCard = (t) => {
    const isDone = t.status === 'completed';
    const isOverdue = t.is_overdue && !isDone;
    const { dateStr, timeStr } = formatFriendlyDateTime(t.due_date);

    return (
      <div 
        key={t.id} 
        className={`p-4 rounded-2xl border transition-all space-y-3 group ${
          isDone 
            ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/80 shadow-2xs' 
            : isOverdue
            ? 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900 shadow-2xs'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-2xs hover:shadow-md hover:border-indigo-300'
        }`}
      >
        <div className="flex items-center justify-between text-[11px] gap-2">
          <span 
            className="font-mono font-bold px-2 py-0.5 rounded text-white text-[10px]" 
            style={{ backgroundColor: t.subject_color || '#4f46e5' }}
          >
            {t.subject_code || 'General'}
          </span>

          <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
            t.priority === 'urgent' ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-200' :
            t.priority === 'high' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-200' : 
            t.priority === 'medium' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border border-blue-200' :
            'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
          }`}>
            {t.priority_display || t.priority}
          </span>
        </div>

        <div>
          <h4 className={`text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug ${isDone ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
            {t.title}
          </h4>
          {t.description && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
              {t.description}
            </p>
          )}
        </div>

        {/* Deadline details */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
          <span className={`flex items-center gap-1 font-semibold ${
            isOverdue ? 'text-rose-600 dark:text-rose-400 font-bold' : isDone ? 'text-emerald-600' : 'text-slate-500'
          }`}>
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>{dateStr} {timeStr}</span>
          </span>
          <span className="text-slate-400 font-mono text-[10px]">
            {t.estimated_minutes}m
          </span>
        </div>

        {/* Card Actions Footer */}
        <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={(e) => handleToggleStatus(t, e)}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors ${
              isDone 
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' 
                : 'bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {isDone ? <Check className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
            <span>{isDone ? 'Completed' : 'Mark Done'}</span>
          </button>

          <div className="flex items-center gap-1">
            <button
              onClick={(e) => handleOpenEditModal(t, e)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Edit task"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => handleOpenDeleteModal(t, e)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Delete task"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  // --- SPECIAL CASE: IF NO COURSE ENROLLMENT IS PRESENT IN THE SYSTEM ---
  if (!hasEnrolledCourses) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto px-2 py-8">
        
        {/* Floating Toast Notification */}
        {notification && (
          <div className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl shadow-xl flex items-center gap-3 border text-xs font-semibold bg-emerald-50 dark:bg-emerald-950 border-emerald-300 text-emerald-900 dark:text-emerald-100 animate-modal-pop">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{notification.message}</span>
          </div>
        )}

        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-md p-8 sm:p-12 text-center space-y-6 animate-modal-pop">
          
          {/* Animated Student Illustration */}
          <NoCourseEnrollmentIllustration />

          <div className="space-y-2 max-w-xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-bold">
              <GraduationCap className="w-4 h-4 text-amber-600" />
              <span>Course Needed First</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              No Courses Added Yet
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Tasks are linked to your courses so you can easily track homework and deadlines. 
              Add your courses or import a syllabus to get started.
            </p>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={() => onNavigate && onNavigate('curriculum')}
              className="w-full sm:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl text-xs shadow-md shadow-indigo-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-98"
            >
              <BookOpen className="w-4 h-4" />
              <span>Add Your Courses &rarr;</span>
            </button>

            <button
              onClick={handleEnrollDemoCourse}
              disabled={enrollingDemo}
              className="w-full sm:w-auto px-5 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold rounded-2xl text-xs border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              <Zap className="w-4 h-4 text-amber-500" />
              <span>{enrollingDemo ? 'Adding...' : '⚡ Add Sample Course (CSE406)'}</span>
            </button>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-center gap-4 text-xs text-slate-400">
            <span>&bull; Track due dates</span>
            <span>&bull; Prioritize upcoming work</span>
            <span>&bull; Keep everything organized</span>
          </div>
        </div>
      </div>
    );
  }

  // --- NORMAL VIEW: STUDENT HAS ENROLLED COURSES ---
  return (
    <div className="space-y-6 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 pb-24">

      {/* Floating Interactive Toast Feedback */}
      {notification && (
        <div className={`fixed bottom-6 right-6 z-50 p-4 rounded-2xl shadow-xl flex items-center gap-3 border text-xs font-semibold animate-modal-pop transition-all ${
          notification.type === 'error'
            ? 'bg-rose-50 dark:bg-rose-950 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-100'
            : 'bg-emerald-50 dark:bg-emerald-950 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100'
        }`}>
          {notification.type === 'error' ? (
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          )}
          <span>{notification.message}</span>
          <button onClick={() => setNotification(null)} className="ml-2 text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 1. Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80 dark:border-slate-800">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Tasks & Assignments
            </h1>
            <span className="px-3 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1 shadow-2xs">
              <UserCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{enrolledCourses.length} {enrolledCourses.length === 1 ? 'Course' : 'Courses'}</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Stay on top of your homework, assignments, and study deadlines.
          </p>
        </div>

        {/* View Mode Switcher & Add Task CTA */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl flex items-center gap-1 border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'list' 
                  ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-300 shadow-xs' 
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
              title="List view by due date"
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>List</span>
            </button>

            <button
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'kanban' 
                  ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-300 shadow-xs' 
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
              title="Board view by status"
            >
              <Kanban className="w-3.5 h-3.5" />
              <span>Board</span>
            </button>

            <button
              onClick={() => setViewMode('eisenhower')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'eisenhower' 
                  ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-300 shadow-xs' 
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
              title="Priority view by urgency"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Priority</span>
            </button>
          </div>

          <button
            onClick={handleOpenAddModal}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl text-xs shadow-md shadow-indigo-600/25 transition-all flex items-center gap-2 cursor-pointer active:scale-98"
          >
            <Plus className="w-4 h-4" />
            <span>Add Task</span>
          </button>
        </div>
      </div>

      {/* 2. Interactive Enrolled Courses Filter Pill Bar */}
      <div className="bg-white dark:bg-slate-900 p-3 sm:p-4 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BookMarked className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span className="text-xs font-bold text-slate-800 dark:text-white">Filter by Course:</span>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 flex-1 sm:justify-start">
          <button
            onClick={() => setSelectedCourseId('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedCourseId === 'all'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            <span>All Courses</span>
            <span className="text-[10px] opacity-80">({allTasks.length})</span>
          </button>

          {enrolledCourses.map(course => {
            const courseTaskCount = allTasks.filter(t => String(t.subject) === String(course.id)).length;
            const isSelected = String(selectedCourseId) === String(course.id);

            return (
              <button
                key={course.id}
                onClick={() => setSelectedCourseId(course.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                  isSelected
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent shadow-xs'
                    : 'bg-white dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-300'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: course.color || '#4f46e5' }} />
                <span>{course.code || course.name}</span>
                <span className="text-[10px] font-mono px-1 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                  {courseTaskCount}
                </span>
              </button>
            );
          })}
        </div>

        <button
          onClick={() => onNavigate && onNavigate('curriculum')}
          className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 font-bold text-xs flex items-center gap-1 shrink-0 cursor-pointer self-start sm:self-auto"
        >
          <span>Manage Courses</span> &rarr;
        </button>
      </div>

      {/* 3. Task Statistics Dashboard Cards (4 Cards Grid) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Tasks */}
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-2 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Tasks</span>
              <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{statistics.total}</span>
              <span className="text-xs font-semibold text-slate-500">{statistics.total === 1 ? 'task' : 'tasks'}</span>
            </div>
          </div>
          <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800">
            <span>All courses</span>
            <span className="font-bold text-slate-700 dark:text-slate-300">Active</span>
          </div>
        </div>

        {/* Pending / To Do Tasks */}
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-2 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">To Do</span>
              <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl sm:text-3xl font-extrabold text-amber-600 dark:text-amber-400 tracking-tight">{statistics.pending}</span>
              <span className="text-xs font-semibold text-slate-500">{statistics.pending === 1 ? 'task left' : 'tasks left'}</span>
            </div>
          </div>
          <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800">
            <span>Not started or in progress</span>
            <span className="font-bold text-amber-600">Active</span>
          </div>
        </div>

        {/* Completed Tasks */}
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-2 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Completed Tasks</span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 tracking-tight">{statistics.completed}</span>
              <span className="text-xs font-semibold text-slate-500">done ({statistics.completion_rate}%)</span>
            </div>
          </div>
          <div className="space-y-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
            <div className="text-[11px] text-slate-500 flex items-center justify-between">
              <span>Finished tasks</span>
              <span className="font-bold text-emerald-600">
                {statistics.completed > 0 ? `${statistics.completion_rate}% done` : 'On track'}
              </span>
            </div>
            <div className="w-full h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, statistics.completion_rate)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Overdue Tasks */}
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-2 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Overdue</span>
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                statistics.overdue > 0 ? 'bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400' : 'bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400'
              }`}>
                {statistics.overdue > 0 ? <AlertTriangle className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
              </div>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${
                statistics.overdue > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
              }`}>
                {statistics.overdue}
              </span>
              <span className="text-xs font-semibold text-slate-500">{statistics.overdue === 1 ? 'task late' : 'tasks late'}</span>
            </div>
          </div>
          <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800">
            {statistics.overdue > 0 ? (
              <span className="text-rose-600 font-bold">Needs attention</span>
            ) : (
              <span className="text-emerald-600 font-bold">All on schedule!</span>
            )}
            <span className="text-[10px] text-slate-400 font-mono">Live</span>
          </div>
        </div>

      </div>

      {/* 4. Filter & Search Controls Bar */}
      <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by task name, course, or notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Filter Selectors */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            
            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold outline-none cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="pending">To Do</option>
              <option value="completed">Completed</option>
              <option value="overdue">Overdue</option>
            </select>

            {/* Priority Filter */}
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold outline-none cursor-pointer"
            >
              <option value="all">All Priorities</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>

            {/* Deadline Filter */}
            <select
              value={deadlineFilter}
              onChange={(e) => setDeadlineFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold outline-none cursor-pointer"
            >
              <option value="all">All Deadlines</option>
              <option value="overdue">Overdue</option>
              <option value="today">Due Today</option>
              <option value="week">This Week</option>
              <option value="later">Later</option>
            </select>

            {(statusFilter !== 'all' || priorityFilter !== 'all' || selectedCourseId !== 'all' || deadlineFilter !== 'all' || searchQuery) && (
              <button
                onClick={() => {
                  setStatusFilter('all');
                  setPriorityFilter('all');
                  setSelectedCourseId('all');
                  setDeadlineFilter('all');
                  setSearchQuery('');
                }}
                className="px-2.5 py-2 text-indigo-600 dark:text-indigo-400 font-bold hover:underline cursor-pointer"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Results indicator */}
        <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100 dark:border-slate-800">
          <span>Showing <strong>{filteredTasks.length}</strong> of {allTasks.length} tasks</span>
          <span className="font-semibold text-slate-600 dark:text-slate-400">
            {statistics.pending} to do &bull; {statistics.overdue} overdue
          </span>
        </div>
      </div>

      {/* 5. VIEW 1: CHRONOLOGICAL DEADLINES LIST VIEW (PRIMARY) */}
      {viewMode === 'list' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 px-2">
            <span>Upcoming Deadlines</span>
            <span>Sorted by earliest due date</span>
          </div>

          <div className="space-y-3">
            {chronologicalTasks.map((task) => {
              const isDone = task.status === 'completed';
              const isOverdue = task.is_overdue && !isDone;
              const { dateStr, timeStr, relative, isToday } = formatFriendlyDateTime(task.due_date);

              return (
                <div
                  key={task.id}
                  className={`p-4 sm:p-5 rounded-3xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                    isDone 
                      ? 'bg-emerald-50/30 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/80 shadow-2xs' 
                      : isOverdue
                      ? 'bg-rose-50/40 dark:bg-rose-950/25 border-rose-200 dark:border-rose-900 shadow-2xs hover:border-rose-300'
                      : isToday
                      ? 'bg-amber-50/30 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800 shadow-2xs hover:border-amber-300'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-2xs hover:shadow-md hover:border-indigo-300'
                  }`}
                >
                  <div className="flex items-start gap-3.5 flex-1">
                    {/* Status Toggle Checkbox */}
                    <button
                      onClick={(e) => handleToggleStatus(task, e)}
                      className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5 transition-all cursor-pointer ${
                        isDone 
                          ? 'bg-emerald-600 text-white shadow-xs' 
                          : 'border-2 border-slate-300 dark:border-slate-600 hover:border-indigo-500'
                      }`}
                      title={isDone ? 'Mark as Pending' : 'Mark as Completed'}
                    >
                      {isDone && <Check className="w-4 h-4 stroke-[3]" />}
                    </button>

                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Course Code with Badge */}
                        <span 
                          className="font-mono font-bold px-2 py-0.5 rounded text-white text-[10px]" 
                          style={{ backgroundColor: task.subject_color || '#4f46e5' }}
                        >
                          {task.subject_code || 'General'}
                        </span>

                        {/* Task Type */}
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {task.task_type_display || task.task_type}
                        </span>

                        {/* Priority Badge */}
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          task.priority === 'urgent' ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-200' :
                          task.priority === 'high' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-200' :
                          task.priority === 'medium' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border border-blue-200' :
                          'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}>
                          {task.priority_display || task.priority}
                        </span>

                        {/* Deadline Status Badge */}
                        {isDone ? (
                          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            <span>Done</span>
                          </span>
                        ) : isOverdue ? (
                          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-300 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 text-rose-600" />
                            <span>{relative}</span>
                          </span>
                        ) : (
                          <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border flex items-center gap-1 ${
                            isToday 
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-300'
                              : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border-indigo-200'
                          }`}>
                            <Clock className="w-3 h-3" />
                            <span>{relative}</span>
                          </span>
                        )}
                      </div>

                      {/* Title */}
                      <h3 className={`text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug ${
                        isDone ? 'line-through text-slate-400 dark:text-slate-500' : ''
                      }`}>
                        {task.title}
                      </h3>

                      {/* Notes / Description */}
                      {task.description && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                          {task.description}
                        </p>
                      )}

                      {/* Detailed Deadline Info */}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 pt-1">
                        <span className="flex items-center gap-1.5 font-medium">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>Due: <strong>{dateStr} at {timeStr}</strong></span>
                        </span>

                        <span className="flex items-center gap-1.5 font-medium">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>Est. time: <strong>{task.estimated_minutes >= 60 ? `${Math.floor(task.estimated_minutes / 60)}h ${task.estimated_minutes % 60 > 0 ? (task.estimated_minutes % 60) + 'm' : ''}` : `${task.estimated_minutes} mins`}</strong></span>
                        </span>

                        {task.subject_name && (
                          <span className="flex items-center gap-1.5 font-medium hidden sm:inline-flex">
                            <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                            <span>Course: {task.subject_name}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Task Action Buttons */}
                  <div className="flex items-center gap-2 self-end md:self-center shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800">
                    {!isDone && onLaunchFocus && (
                      <button
                        onClick={() => onLaunchFocus({
                          id: task.id,
                          subject_code: task.subject_code,
                          subject_name: task.subject_name,
                          subject_color: task.subject_color,
                          topic_title: task.title,
                          duration_minutes: task.estimated_minutes
                        })}
                        className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-98"
                        title="Start focus timer for this task"
                      >
                        <Play className="w-3 h-3 fill-white" />
                        <span>Focus Timer</span>
                      </button>
                    )}

                    <button
                      onClick={(e) => handleOpenEditModal(task, e)}
                      className="p-2 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer border border-transparent hover:border-slate-200"
                      title="Edit task"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    <button
                      onClick={(e) => handleOpenDeleteModal(task, e)}
                      className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800 transition-colors cursor-pointer border border-transparent hover:border-rose-200"
                      title="Delete task"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}

            {chronologicalTasks.length === 0 && (
              <div className="py-16 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl space-y-3 bg-white dark:bg-slate-900">
                <CheckSquare className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
                <div>
                  <p className="font-bold text-slate-800 dark:text-white text-sm">No tasks found</p>
                  <p className="text-slate-400 mt-1">Try clearing your filters or click below to add a new task.</p>
                </div>
                <button
                  onClick={handleOpenAddModal}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Task</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 6. VIEW 2: KANBAN BOARD */}
      {viewMode === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* To Do Column */}
          <div className="bg-slate-100/70 dark:bg-slate-800/40 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-col min-h-[480px]">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                <span>To Do</span>
              </span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 shadow-2xs">
                {kanban.todo.length}
              </span>
            </div>
            <div className="space-y-3 flex-1">
              {kanban.todo.map(renderCard)}
              {kanban.todo.length === 0 && (
                <div className="h-36 flex items-center justify-center text-xs text-slate-400 italic border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
                  No tasks to do
                </div>
              )}
            </div>
          </div>

          {/* In Progress Column */}
          <div className="bg-indigo-50/40 dark:bg-indigo-950/20 p-4 rounded-3xl border border-indigo-100 dark:border-indigo-900/50 flex flex-col min-h-[480px]">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-indigo-900 dark:text-indigo-300 uppercase tracking-wider flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
                <span>In Progress</span>
              </span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 shadow-2xs">
                {kanban.in_progress.length}
              </span>
            </div>
            <div className="space-y-3 flex-1">
              {kanban.in_progress.map(renderCard)}
              {kanban.in_progress.length === 0 && (
                <div className="h-36 flex items-center justify-center text-xs text-indigo-300 dark:text-indigo-400/60 italic border border-dashed border-indigo-200 dark:border-indigo-900 rounded-2xl">
                  No tasks in progress
                </div>
              )}
            </div>
          </div>

          {/* Completed Column */}
          <div className="bg-emerald-50/40 dark:bg-emerald-950/20 p-4 rounded-3xl border border-emerald-100 dark:border-emerald-900/50 flex flex-col min-h-[480px]">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300 uppercase tracking-wider flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span>Completed</span>
              </span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 shadow-2xs">
                {kanban.completed.length}
              </span>
            </div>
            <div className="space-y-3 flex-1">
              {kanban.completed.map(renderCard)}
              {kanban.completed.length === 0 && (
                <div className="h-36 flex items-center justify-center text-xs text-emerald-400 dark:text-emerald-500/60 italic border border-dashed border-emerald-200 dark:border-emerald-900 rounded-2xl">
                  No completed tasks yet
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 7. VIEW 3: PRIORITY MATRIX */}
      {viewMode === 'eisenhower' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Q1: Urgent & Important */}
          <div className="bg-rose-50/40 dark:bg-rose-950/20 p-6 rounded-3xl border-2 border-rose-200 dark:border-rose-900 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-rose-200 dark:border-rose-900 pb-3">
              <div>
                <span className="px-2 py-0.5 bg-rose-600 text-white rounded font-bold text-xs mr-2">Q1</span>
                <span className="text-xs font-bold text-rose-900 dark:text-rose-200 uppercase tracking-wider">Do First (Urgent & Important)</span>
                <p className="text-[11px] text-rose-700 dark:text-rose-400 mt-0.5">Deadlines approaching very soon or upcoming tests.</p>
              </div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                {eisenhower.q1_do_first.length}
              </span>
            </div>
            <div className="space-y-3">
              {eisenhower.q1_do_first.map(renderCard)}
              {eisenhower.q1_do_first.length === 0 && (
                <div className="p-8 text-center text-xs text-rose-400 italic">No urgent tasks right now! You're on track.</div>
              )}
            </div>
          </div>

          {/* Q2: Important, Not Urgent */}
          <div className="bg-indigo-50/40 dark:bg-indigo-950/20 p-6 rounded-3xl border-2 border-indigo-200 dark:border-indigo-900 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-indigo-200 dark:border-indigo-900 pb-3">
              <div>
                <span className="px-2 py-0.5 bg-indigo-600 text-white rounded font-bold text-xs mr-2">Q2</span>
                <span className="text-xs font-bold text-indigo-900 dark:text-indigo-200 uppercase tracking-wider">Plan Ahead (Important, Not Urgent Yet)</span>
                <p className="text-[11px] text-indigo-700 dark:text-indigo-400 mt-0.5">Long-term assignments, projects, and regular study.</p>
              </div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
                {eisenhower.q2_schedule.length}
              </span>
            </div>
            <div className="space-y-3">
              {eisenhower.q2_schedule.map(renderCard)}
              {eisenhower.q2_schedule.length === 0 && (
                <div className="p-8 text-center text-xs text-indigo-400 italic">No long-term tasks scheduled.</div>
              )}
            </div>
          </div>

          {/* Q3: Urgent, Not Important */}
          <div className="bg-amber-50/40 dark:bg-amber-950/20 p-6 rounded-3xl border-2 border-amber-200 dark:border-amber-900 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-amber-200 dark:border-amber-900 pb-3">
              <div>
                <span className="px-2 py-0.5 bg-amber-600 text-white rounded font-bold text-xs mr-2">Q3</span>
                <span className="text-xs font-bold text-amber-900 dark:text-amber-200 uppercase tracking-wider">Quick Tasks (Due Soon, Smaller Tasks)</span>
                <p className="text-[11px] text-amber-700 dark:text-amber-400 mt-0.5">Short homework, quick forms, or minor submissions.</p>
              </div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                {eisenhower.q3_delegate.length}
              </span>
            </div>
            <div className="space-y-3">
              {eisenhower.q3_delegate.map(renderCard)}
              {eisenhower.q3_delegate.length === 0 && (
                <div className="p-8 text-center text-xs text-amber-400 italic">No quick tasks waiting.</div>
              )}
            </div>
          </div>

          {/* Q4: Not Urgent & Not Important */}
          <div className="bg-slate-100/70 dark:bg-slate-800/40 p-6 rounded-3xl border-2 border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <span className="px-2 py-0.5 bg-slate-600 text-white rounded font-bold text-xs mr-2">Q4</span>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Low Priority (Can Wait)</span>
                <p className="text-[11px] text-slate-500 mt-0.5">Optional readings or extra practice.</p>
              </div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                {eisenhower.q4_eliminate.length}
              </span>
            </div>
            <div className="space-y-3">
              {eisenhower.q4_eliminate.map(renderCard)}
              {eisenhower.q4_eliminate.length === 0 && (
                <div className="p-8 text-center text-xs text-slate-400 italic">Nothing in low priority!</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 8. CREATE / EDIT TASK MODAL (Enrolled Course Selection) */}
      {taskModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-backdrop">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200/90 dark:border-slate-800 flex flex-col max-h-[85vh] animate-modal-pop overflow-hidden">
            
            {/* Modal Header */}
            <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0 bg-white dark:bg-slate-900">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                    {editingTask ? 'Edit Task' : 'New Task'}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Add homework, a project, or a study goal
                  </p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setTaskModalOpen(false)}
                className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Modal Body */}
            <div className="p-5 overflow-y-auto flex-1 space-y-3.5 modal-scrollbar overscroll-contain text-xs">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2 animate-modal-pop">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span className="font-semibold">{formError}</span>
                </div>
              )}

              <form id="task-modal-form" onSubmit={handleSaveTask} className="space-y-3.5">
                {/* Task Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Task Name <span className="text-rose-500">*</span>
                  </label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g., Chapter 4 Homework, Math Quiz prep" 
                    value={taskForm.title} 
                    onChange={e => setTaskForm({...taskForm, title: e.target.value})}
                    className="w-full h-10 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-600 focus:bg-white dark:focus:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium text-xs transition-colors"
                  />
                </div>

                {/* Course & Task Type */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Course <span className="text-rose-500">*</span>
                    </label>
                    <select 
                      value={taskForm.subject} 
                      onChange={e => setTaskForm({...taskForm, subject: e.target.value})}
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200 text-xs font-medium outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer transition-colors"
                    >
                      {enrolledCourses.map(s => (
                        <option key={s.id} value={s.id}>{s.code}: {s.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Task Type
                    </label>
                    <select 
                      value={taskForm.task_type} 
                      onChange={e => setTaskForm({...taskForm, task_type: e.target.value})}
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200 text-xs font-medium outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer transition-colors"
                    >
                      <option value="assignment">Assignment</option>
                      <option value="project">Project</option>
                      <option value="lab_report">Lab Work</option>
                      <option value="exam_prep">Exam Prep</option>
                      <option value="reading">Reading</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                {/* Priority & Status */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Priority
                    </label>
                    <select 
                      value={taskForm.priority} 
                      onChange={e => setTaskForm({...taskForm, priority: e.target.value})}
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200 text-xs font-medium outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer transition-colors"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Status
                    </label>
                    <select 
                      value={taskForm.status} 
                      onChange={e => setTaskForm({...taskForm, status: e.target.value})}
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200 text-xs font-medium outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer transition-colors"
                    >
                      <option value="todo">To Do</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>

                {/* Due Date & Time */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Due Date & Time <span className="text-rose-500">*</span>
                  </label>
                  <StudyDateTimePicker 
                    value={taskForm.due_date} 
                    onChange={val => setTaskForm({...taskForm, due_date: val})} 
                  />
                </div>

                {/* Estimated Time (Clean, Single Line, Stepper + Equal Pills) */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Estimated Time
                    </label>
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      {taskForm.estimated_minutes >= 60 
                        ? `${Math.floor(taskForm.estimated_minutes / 60)}h ${taskForm.estimated_minutes % 60 > 0 ? (taskForm.estimated_minutes % 60) + 'm' : ''} (${taskForm.estimated_minutes} mins)`
                        : `${taskForm.estimated_minutes} mins`}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Stepper: - [value] + */}
                    <div className="flex items-center border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/60 rounded-xl h-10 px-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const current = parseInt(taskForm.estimated_minutes, 10) || 60;
                          setTaskForm({ ...taskForm, estimated_minutes: Math.max(10, current - 15) });
                        }}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-white dark:hover:bg-slate-700 transition-colors cursor-pointer active:scale-95"
                        title="Decrease 15 mins"
                      >
                        <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
                      </button>

                      <div className="flex items-center justify-center px-1">
                        <input
                          type="number"
                          min="10"
                          max="600"
                          step="5"
                          value={taskForm.estimated_minutes}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            setTaskForm({ ...taskForm, estimated_minutes: isNaN(val) ? '' : val });
                          }}
                          className="w-10 text-center font-bold text-xs text-slate-900 dark:text-white bg-transparent outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                        <span className="text-[11px] font-semibold text-slate-400 select-none">m</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const current = parseInt(taskForm.estimated_minutes, 10) || 60;
                          setTaskForm({ ...taskForm, estimated_minutes: Math.min(600, current + 15) });
                        }}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-white dark:hover:bg-slate-700 transition-colors cursor-pointer active:scale-95"
                        title="Increase 15 mins"
                      >
                        <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                      </button>
                    </div>

                    {/* 5 Equal Preset Pills in 5 columns (Never wraps!) */}
                    <div className="grid grid-cols-5 gap-1.5 flex-1">
                      {[30, 45, 60, 90, 120].map((m) => {
                        const isSelected = parseInt(taskForm.estimated_minutes, 10) === m;
                        const label = m === 60 ? '1 hr' : m === 90 ? '1.5h' : m === 120 ? '2 hr' : `${m}m`;
                        return (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setTaskForm({ ...taskForm, estimated_minutes: m })}
                            className={`h-10 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center justify-center ${
                              isSelected
                                ? 'bg-indigo-600 text-white border-indigo-600 font-bold shadow-xs'
                                : 'bg-slate-50/60 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-700 hover:border-slate-300'
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Notes (Optional) */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Notes <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <textarea 
                    rows={2}
                    placeholder="Add any details, instructions, or reminders..." 
                    value={taskForm.description} 
                    onChange={e => setTaskForm({...taskForm, description: e.target.value})}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-600 focus:bg-white dark:focus:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-xs leading-relaxed resize-none transition-colors"
                  />
                </div>
              </form>
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5 shrink-0 bg-white dark:bg-slate-900">
              <button 
                type="button" 
                onClick={() => setTaskModalOpen(false)} 
                className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                form="task-modal-form"
                disabled={formSubmitting}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs shadow-sm transition-all active:scale-98 cursor-pointer disabled:opacity-50"
              >
                {formSubmitting ? 'Saving...' : editingTask ? 'Update Task' : 'Add Task'}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* 9. DELETE CONFIRMATION MODAL */}
      {deleteModalOpen && taskToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-backdrop">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-slate-200 dark:border-slate-800 animate-modal-pop">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Delete Task?</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Are you sure you want to delete <strong className="text-slate-800 dark:text-slate-200">"{taskToDelete.title}"</strong>? This cannot be undone.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setDeleteModalOpen(false);
                  setTaskToDelete(null);
                }}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md shadow-rose-600/20 cursor-pointer disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
