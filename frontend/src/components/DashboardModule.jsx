import React, { useState, useEffect } from 'react';
import { 
  Flame, Clock, CheckCircle2, AlertTriangle, ArrowRight, 
  Play, Sparkles, BookOpen, Calendar, ShieldCheck, Target, Award,
  TrendingUp, BarChart2, PieChart as PieIcon, Zap, Check, ChevronRight,
  CalendarDays, Activity, RefreshCw, Star, Layers, Compass, Plus,
  X, CheckSquare, Square, Edit2, Sliders, ThumbsUp, HelpCircle
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import confetti from 'canvas-confetti';
import api from '../api';

// Curated Science-Backed Study Tips that students can shuffle through
const SMART_STUDY_TIPS = [
  {
    id: 1,
    title: 'Smart Memory Recall Tip (24-Hour Rule)',
    badge: '💡 Spaced Repetition',
    message: 'Memories decay fastest within 24 hours of first learning. Spend just 10 minutes reviewing key definitions and summaries today to cement permanent neural recall.',
    actionLabel: 'Launch 10m Review',
    actionTab: 'focus',
  },
  {
    id: 2,
    title: 'The Pomodoro Rhythm (25 / 5 Rule)',
    badge: '⏱️ Focus Cadence',
    message: 'Working in focused 25-minute bursts with 5-minute cognitive breaks prevents mental fatigue and keeps retention 40% higher than prolonged uninterrupted study.',
    actionLabel: 'Start 25m Timer',
    actionTab: 'focus',
  },
  {
    id: 3,
    title: 'Interleaving Strategy (Subject Switching)',
    badge: '🔄 Cognitive Variety',
    message: 'Studying two related topics or alternating subjects in one day strengthens problem-solving flexibility compared to massing all hours into a single chapter.',
    actionLabel: 'View Timetable',
    actionTab: 'planner',
  },
  {
    id: 4,
    title: 'Active Testing Beats Re-Reading',
    badge: '🎯 Active Testing',
    message: 'Solving 5 practice questions or explaining a concept in your own words produces 2x better exam performance than passively highlighting textbooks.',
    actionLabel: 'Take Practice Quiz',
    actionTab: 'quizzes',
  },
  {
    id: 5,
    title: 'Feynman Technique (Teach to Learn)',
    badge: '🧠 Deep Understanding',
    message: 'Try summarizing the current topic as if explaining it to a middle school student. Any point where you hesitate highlights the exact gap to review.',
    actionLabel: 'Inspect Syllabus',
    actionTab: 'curriculum',
  }
];

export default function DashboardModule({ dashboardData, onNavigate, onLaunchFocus, onRefresh }) {
  const [chartMetric, setChartMetric] = useState('hours'); // 'hours' | 'sessions'
  const [selectedChartDay, setSelectedChartDay] = useState(null); // Clicked day on chart
  const [tipIndex, setTipIndex] = useState(0); // Current tip index
  const [subjectFilter, setSubjectFilter] = useState('all'); // 'all' | 'exam' | 'priority'
  const [expandedSubjectId, setExpandedSubjectId] = useState(null); // Expand topic details
  
  // Custom Weekly Target Goal (persisted in state)
  const [targetHours, setTargetHours] = useState(
    dashboardData?.overall_progress?.weekly_target_hours || 20.0
  );
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [customGoalInput, setCustomGoalInput] = useState(String(targetHours));

  // System-Calculated Study Log Modal State
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [logModalTab, setLogModalTab] = useState('start'); // 'start' | 'history'
  const [systemLogs, setSystemLogs] = useState([]);
  const [loadingSystemLogs, setLoadingSystemLogs] = useState(false);
  const [logForm, setLogForm] = useState({
    subject_id: '',
    topic_title: '',
    duration_minutes: 25,
    productivity_rating: 4,
    notes: '',
    session_mode: 'pomodoro'
  });
  const [loggingSubmitting, setLoggingSubmitting] = useState(false);

  // Fetch recent system logs when modal opens
  useEffect(() => {
    if (logModalOpen) {
      fetchSystemLogs();
    }
  }, [logModalOpen]);

  const fetchSystemLogs = async () => {
    setLoadingSystemLogs(true);
    try {
      const res = await api.get('/tracker/sessions/');
      setSystemLogs(res.data?.sessions || []);
    } catch (err) {
      console.error("Failed to load study logs:", err);
    } finally {
      setLoadingSystemLogs(false);
    }
  };

  // Daily Focus Interactive Checklist State
  const [dailyChecklist, setDailyChecklist] = useState([
    { id: 1, text: 'Complete morning study session', done: true },
    { id: 2, text: 'Active recall review (15 mins)', done: false },
    { id: 3, text: 'Practice 5 code/quiz problems', done: false },
  ]);
  const [newChecklistText, setNewChecklistText] = useState('');

  // Notification Toast State
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToastMessage({ msg, type });
    setTimeout(() => setToastMessage(null), 3800);
  };

  if (!dashboardData) {
    return (
      <div className="flex flex-col items-center justify-center p-20 space-y-4">
        <div className="w-10 h-10 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-sm text-slate-500 font-semibold">Loading student dashboard...</span>
      </div>
    );
  }

  const {
    user,
    streak,
    today_slots = [],
    weekly_hours = 0,
    overdue_tasks_count = 0,
    top_priority_subjects = [],
    top_recommendation,
    overall_progress = {},
    weekly_trend = [],
    subject_progress = [],
    study_activity_distribution = [],
    recent_milestones = [],
    smart_study_advice
  } = dashboardData;

  const studentName = user?.first_name || user?.username || 'Student';
  const currentDate = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });

  // Progress metrics with dynamic goal calculation
  const totalStudyHours = overall_progress.total_study_hours || streak?.total_hours || 30.7;
  const currentWeekHours = overall_progress.weekly_hours || weekly_hours || 0;
  const calculatedTargetPct = Math.min(100, Math.round((currentWeekHours / Math.max(1, targetHours)) * 100));
  const overallSyllabusPct = overall_progress.overall_syllabus_pct || 0;
  const consistencyScore = overall_progress.consistency_score || Math.max(60, 100 - (overdue_tasks_count * 15));
  const currentStreak = streak?.current_streak || 0;
  const longestStreak = streak?.longest_streak || 0;

  // Format 24-hr time into friendly 12-hr format
  const formatFriendlyTime = (timeStr) => {
    if (!timeStr) return '';
    try {
      const parts = timeStr.split(':');
      let hours = parseInt(parts[0], 10);
      const minutes = parts[1];
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12;
      return `${hours}:${minutes} ${ampm}`;
    } catch {
      return timeStr;
    }
  };

  // 1-Click Status Update on Today's Study Sessions
  const handleUpdateSessionStatus = async (slotId, newStatus) => {
    try {
      await api.post(`/planner/sessions/${slotId}/status/`, { status: newStatus });
      if (newStatus === 'completed') {
        confetti({ particleCount: 75, spread: 70, origin: { y: 0.65 } });
        showToast('Study session marked as Completed! Great job maintaining focus!');
      } else {
        showToast(`Session status updated to ${newStatus}.`);
      }
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error("Error updating slot status:", err);
      showToast(err.response?.data?.error || 'Could not update session status.', 'error');
    }
  };

  // Start System-Calculated Study Session
  const handleStartSystemSession = () => {
    const chosenSubjectId = logForm.subject_id || (displaySubjects[0]?.id || '');
    const chosenSubject = displaySubjects.find(s => String(s.id) === String(chosenSubjectId));

    setLogModalOpen(false);
    showToast(`Starting your study session. The system will automatically calculate and log your study time!`);

    if (onLaunchFocus) {
      onLaunchFocus({
        subject_id: chosenSubjectId,
        subject: chosenSubject,
        duration_minutes: logForm.duration_minutes,
        topic: logForm.topic_title || '',
        title: logForm.topic_title || (chosenSubject ? `${chosenSubject.name} Study` : 'Focus Study')
      });
    } else {
      onNavigate('focus');
    }
  };

  // Submit Completed Study Block (System Calculates and Logs It)
  const handleQuickLogSubmit = async (e) => {
    e.preventDefault();
    if (!logForm.subject_id && displaySubjects.length > 0) {
      logForm.subject_id = displaySubjects[0].id;
    }
    if (!logForm.subject_id) {
      showToast('Please select a subject to log study.', 'error');
      return;
    }

    setLoggingSubmitting(true);
    try {
      await api.post('/tracker/log-session/', {
        subject_id: logForm.subject_id,
        duration_minutes: logForm.duration_minutes,
        productivity_rating: logForm.productivity_rating,
        session_mode: logForm.session_mode,
        notes: logForm.notes || logForm.topic_title
      });

      confetti({ particleCount: 85, spread: 80, origin: { y: 0.6 } });
      showToast(`Study session recorded! The system has updated your study streak and total hours.`);
      fetchSystemLogs();
      setLogModalTab('history');
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error("Error logging study session:", err);
      showToast(err.response?.data?.error || 'Could not save study log. Please try again.', 'error');
    } finally {
      setLoggingSubmitting(false);
    }
  };

  // Save Custom Weekly Goal
  const handleSaveGoal = () => {
    const parsed = parseFloat(customGoalInput);
    if (!isNaN(parsed) && parsed > 0 && parsed <= 80) {
      setTargetHours(parsed);
      setIsEditingGoal(false);
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.5 } });
      showToast(`Weekly study target updated to ${parsed} hours!`);
    } else {
      showToast('Please enter a realistic study goal between 5 and 80 hours.', 'error');
    }
  };

  // Toggle Daily Checklist Task
  const toggleChecklist = (id) => {
    setDailyChecklist(prev => prev.map(item => {
      if (item.id === id) {
        const nextState = !item.done;
        if (nextState) {
          confetti({ particleCount: 40, spread: 50, origin: { y: 0.7 } });
        }
        return { ...item, done: nextState };
      }
      return item;
    }));
  };

  // Add custom checklist item
  const handleAddChecklist = (e) => {
    e.preventDefault();
    if (!newChecklistText.trim()) return;
    const newItem = {
      id: Date.now(),
      text: newChecklistText.trim(),
      done: false
    };
    setDailyChecklist(prev => [...prev, newItem]);
    setNewChecklistText('');
    showToast('New study focus item added to today’s checklist!');
  };

  // Cycle through smart study tips
  const activeTip = SMART_STUDY_TIPS[tipIndex % SMART_STUDY_TIPS.length];
  const handleNextTip = () => {
    setTipIndex(prev => (prev + 1) % SMART_STUDY_TIPS.length);
  };

  // Custom Recharts Trend Tooltip
  const CustomTrendTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xl text-xs space-y-1.5 animate-modal-pop">
          <div className="flex items-center justify-between gap-4 font-bold text-slate-800 dark:text-white pb-1 border-b border-slate-100 dark:border-slate-800">
            <span>{data.day} &bull; {data.date}</span>
            {data.is_today && <span className="text-[10px] bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded font-bold">Today</span>}
          </div>
          <div className="space-y-1 text-slate-600 dark:text-slate-300">
            <p className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 font-medium">
                <span className="w-2 h-2 rounded-full bg-indigo-600" />
                <span>Hours Studied:</span>
              </span>
              <strong className="text-slate-900 dark:text-white">{data.hours_studied} hrs</strong>
            </p>
            <p className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 font-medium">
                <span className="w-2 h-2 rounded-full bg-slate-400" />
                <span>Planned Hours:</span>
              </span>
              <span>{data.hours_planned} hrs</span>
            </p>
            <p className="flex items-center justify-between gap-4 text-purple-600 dark:text-purple-400">
              <span className="flex items-center gap-1.5 font-medium">
                <span className="w-2 h-2 rounded-full bg-purple-500" />
                <span>Target:</span>
              </span>
              <span>{Math.round((targetHours / 7) * 10) / 10} hrs</span>
            </p>
            {data.completed_sessions > 0 && (
              <p className="text-emerald-600 dark:text-emerald-400 font-semibold pt-1 border-t border-slate-100 dark:border-slate-800">
                ✓ {data.completed_sessions} session(s) completed
              </p>
            )}
          </div>
          <p className="text-[10px] text-indigo-600 dark:text-indigo-400 italic pt-0.5">Click bar to view day schedule &rarr;</p>
        </div>
      );
    }
    return null;
  };

  // Custom Recharts Donut Tooltip
  const CustomPieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const item = payload[0];
      return (
        <div className="bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xl text-xs space-y-1 animate-modal-pop">
          <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-white">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.payload.color }} />
            <span>{item.name}</span>
          </div>
          <p className="text-slate-500 dark:text-slate-400">
            <strong className="text-slate-800 dark:text-white">{item.payload.hours} hours</strong> ({item.value}% of routine)
          </p>
        </div>
      );
    }
    return null;
  };

  // Fallback subjects
  const displaySubjects = subject_progress.length > 0 ? subject_progress : (top_priority_subjects.map(s => ({
    id: s.id,
    name: s.name,
    code: s.code || 'CS',
    color: s.color_code || '#4f46e5',
    total_topics: 10,
    completed_topics: 1,
    progress_percentage: s.completion_percentage || 10,
    exam_date: s.exam_date,
    days_until_exam: 25,
    urgency_label: 'High Priority'
  })));

  // Filtered Subjects based on user choice
  const filteredSubjects = displaySubjects.filter(s => {
    if (subjectFilter === 'exam') return s.exam_date || s.days_until_exam;
    if (subjectFilter === 'priority') return s.urgency_label?.includes('Priority') || s.urgency_label?.includes('Urgent');
    return true;
  });

  // Chart trend data
  const fallbackTrend = [
    { day: 'Mon', date: 'Nov 02', hours_studied: 2.0, hours_planned: 2.5, target_hours: Math.round((targetHours / 7) * 10) / 10, completed_sessions: 1, planned_sessions: 1, is_today: true },
    { day: 'Tue', date: 'Nov 03', hours_studied: 0.0, hours_planned: 2.0, target_hours: Math.round((targetHours / 7) * 10) / 10, completed_sessions: 0, planned_sessions: 2, is_today: false },
    { day: 'Wed', date: 'Nov 04', hours_studied: 0.0, hours_planned: 3.0, target_hours: Math.round((targetHours / 7) * 10) / 10, completed_sessions: 0, planned_sessions: 2, is_today: false },
    { day: 'Thu', date: 'Nov 05', hours_studied: 0.0, hours_planned: 2.0, target_hours: Math.round((targetHours / 7) * 10) / 10, completed_sessions: 0, planned_sessions: 2, is_today: false },
    { day: 'Fri', date: 'Nov 06', hours_studied: 0.0, hours_planned: 2.5, target_hours: Math.round((targetHours / 7) * 10) / 10, completed_sessions: 0, planned_sessions: 2, is_today: false },
    { day: 'Sat', date: 'Nov 07', hours_studied: 0.0, hours_planned: 1.5, target_hours: Math.round((targetHours / 7) * 10) / 10, completed_sessions: 0, planned_sessions: 1, is_today: false },
    { day: 'Sun', date: 'Nov 08', hours_studied: 0.0, hours_planned: 1.5, target_hours: Math.round((targetHours / 7) * 10) / 10, completed_sessions: 0, planned_sessions: 1, is_today: false },
  ];
  const chartTrendData = (weekly_trend.length > 0 ? weekly_trend : fallbackTrend).map(d => ({
    ...d,
    target_hours: Math.round((targetHours / 7) * 10) / 10
  }));

  // Activity distribution
  const defaultDistribution = [
    { name: 'Deep Focus Study', hours: 6.0, percentage: 50, color: '#4f46e5' },
    { name: 'Concept Practice', hours: 3.0, percentage: 25, color: '#06b6d4' },
    { name: 'Quick Revision', hours: 2.0, percentage: 15, color: '#10b981' },
    { name: 'Problem Solving & Quiz', hours: 1.0, percentage: 10, color: '#f59e0b' }
  ];
  const chartDistributionData = (study_activity_distribution.length > 0 ? study_activity_distribution : defaultDistribution).map(d => ({
    ...d,
    value: d.percentage
  }));

  const completedChecklistCount = dailyChecklist.filter(t => t.done).length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-1 sm:px-2 pb-14">

      {/* Floating Interactive Toast Feedback */}
      {toastMessage && (
        <div className={`fixed bottom-6 right-6 z-50 p-4 rounded-2xl shadow-xl flex items-center gap-3 border text-xs font-semibold animate-modal-pop transition-all ${
          toastMessage.type === 'error'
            ? 'bg-rose-50 dark:bg-rose-950 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-100'
            : 'bg-emerald-50 dark:bg-emerald-950 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100'
        }`}>
          {toastMessage.type === 'error' ? (
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          )}
          <span>{toastMessage.msg}</span>
          <button onClick={() => setToastMessage(null)} className="ml-2 text-slate-400 hover:text-slate-600">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 1. Header & Motivational Hero Banner */}
      <div className="relative rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-7 shadow-lg border border-slate-800/80 overflow-hidden">
        {/* Glow circles */}
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-1/4 -mb-12 w-64 h-64 bg-violet-500/15 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/25 text-indigo-300 border border-indigo-400/30 text-xs font-semibold backdrop-blur-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Optimized Study Routine Active</span>
              </span>
              <span className="text-slate-400 text-xs">&bull; {currentDate}</span>
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
              <span>Welcome back, {studentName}</span>
              <span className="inline-block animate-wave origin-bottom-right">👋</span>
            </h1>
            
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-lg">
              You are currently on a <strong className="text-amber-400 font-bold">{currentStreak}-day study streak</strong>! Today includes <strong className="text-white font-bold">{today_slots.length} scheduled focus session(s)</strong>.
            </p>
          </div>

          {/* Quick Action Navigation & Quick Log Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => setLogModalOpen(true)}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-md shadow-emerald-600/30 text-xs flex items-center gap-2 transition-all cursor-pointer active:scale-98"
              title="Quickly record a completed study session"
            >
              <Plus className="w-4 h-4 text-white" />
              <span>Log Study Session</span>
            </button>

            <button
              onClick={() => onNavigate('focus')}
              className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold rounded-xl shadow-md shadow-indigo-600/30 text-xs flex items-center gap-2 transition-all cursor-pointer active:scale-98"
              title="Launch Pomodoro study timer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Study Timer</span>
            </button>

            <button
              onClick={() => onNavigate('planner')}
              className="px-3.5 py-2.5 bg-white/10 hover:bg-white/15 text-white border border-white/20 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all backdrop-blur-xs cursor-pointer active:scale-98"
              title="Open full weekly timetable schedule"
            >
              <CalendarDays className="w-4 h-4 text-indigo-300" />
              <span>Timetable</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Interactive Smart Study Advice (Student-Friendly AI Guidance with Shuffle) */}
      <div className="bg-gradient-to-r from-indigo-50/90 via-white to-purple-50/70 dark:from-slate-900 dark:via-slate-900/90 dark:to-indigo-950/40 rounded-3xl border border-indigo-100 dark:border-indigo-900/50 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:border-indigo-200">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-indigo-600/25">
            <Sparkles className="w-5 h-5 text-indigo-100" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 bg-indigo-100 dark:bg-indigo-950/90 px-2.5 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800">
                {activeTip.badge}
              </span>
              <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                {activeTip.title}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
              {activeTip.message}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
          <button 
            onClick={handleNextTip}
            className="px-3 py-2 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
            title="Cycle to next science-backed study strategy"
          >
            <RefreshCw className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Shuffle Tip</span>
          </button>

          <button 
            onClick={() => onNavigate(activeTip.actionTab || 'focus')}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <span>{activeTip.actionLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 3. Core Performance Metric Cards (4 Cards Grid with Goal Adjuster) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Study Streak */}
        <div 
          onClick={() => confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } })}
          className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-2xs hover:shadow-md hover:border-amber-300 dark:hover:border-amber-700 transition-all space-y-2 cursor-pointer group"
          title="Click to celebrate your streak!"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Daily Streak</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-500 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Flame className="w-4 h-4 fill-amber-500" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{currentStreak}</span>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">days streak</span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800">
            <span>Best record: <strong>{longestStreak}d</strong></span>
            <span className="px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 font-bold text-[10px]">Active</span>
          </div>
        </div>

        {/* Card 2: Weekly Study Time (with Interactive Goal Edit) */}
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-2xs hover:shadow-md transition-all space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">This Week</span>
            <button
              onClick={() => setIsEditingGoal(prev => !prev)}
              className="w-7 h-7 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer"
              title="Adjust your weekly study target goal"
            >
              <Sliders className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{currentWeekHours}</span>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">hours studied</span>
          </div>
          
          {isEditingGoal ? (
            <div className="pt-1 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1.5 animate-modal-pop">
              <input
                type="number"
                min="5"
                max="80"
                step="1"
                value={customGoalInput}
                onChange={(e) => setCustomGoalInput(e.target.value)}
                className="w-16 px-2 py-1 rounded-lg border border-indigo-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <span className="text-[11px] text-slate-500">hrs goal</span>
              <button
                onClick={handleSaveGoal}
                className="px-2 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[10px] font-bold cursor-pointer"
              >
                Save
              </button>
            </div>
          ) : (
            <div className="space-y-1 pt-1 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>Goal: {targetHours} hrs</span>
                <strong className="text-indigo-600 dark:text-indigo-400">{calculatedTargetPct}%</strong>
              </div>
              <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, calculatedTargetPct)}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Card 3: Schedule Consistency */}
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-2xs hover:shadow-md transition-all space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Consistency</span>
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${consistencyScore >= 80 ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400' : 'bg-amber-50 dark:bg-amber-950/60 text-amber-600'}`}>
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${consistencyScore >= 80 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600'}`}>
              {consistencyScore}%
            </span>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">on-track</span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800 truncate">
            {overdue_tasks_count > 0 ? (
              <span className="text-rose-600 font-semibold">{overdue_tasks_count} overdue item(s)</span>
            ) : (
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Zero overdue backlog</span>
            )}
            <span className="text-[10px] text-slate-400 font-mono">Top Reliability</span>
          </div>
        </div>

        {/* Card 4: Overall Syllabus Coverage */}
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-2xs hover:shadow-md transition-all space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Syllabus Covered</span>
            <div className="w-8 h-8 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{overallSyllabusPct}%</span>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">mastered</span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800">
            <span>{displaySubjects.length} subject(s) active</span>
            <button 
              onClick={() => onNavigate('curriculum')}
              className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 font-bold flex items-center gap-0.5 cursor-pointer text-[11px]"
            >
              <span>Explore Units</span> &rarr;
            </button>
          </div>
        </div>

      </div>

      {/* 4. Interactive Visual Charts Section (2 Columns with Clickable Day Inspector) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* Left Chart: Weekly Study Activity & Consistency (2 Cols on lg) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <BarChart2 className="w-4 h-4" />
                </div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  Weekly Study Activity & Consistency
                </h2>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Click any day bar to inspect scheduled focus sessions
              </p>
            </div>

            {/* Metric Switcher & Legend */}
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mr-2 hidden sm:flex">
                <span className="flex items-center gap-1.5 font-medium">
                  <span className="w-2.5 h-2.5 rounded-sm bg-indigo-600" />
                  <span>Studied</span>
                </span>
                <span className="flex items-center gap-1.5 font-medium">
                  <span className="w-2.5 h-2.5 rounded-sm bg-slate-300 dark:bg-slate-700" />
                  <span>Planned</span>
                </span>
                <span className="flex items-center gap-1.5 font-medium">
                  <span className="w-2.5 h-0.5 bg-purple-500" />
                  <span>Target</span>
                </span>
              </div>

              <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-0.5">
                <button
                  type="button"
                  onClick={() => setChartMetric('hours')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    chartMetric === 'hours'
                      ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  Hours
                </button>
                <button
                  type="button"
                  onClick={() => setChartMetric('sessions')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    chartMetric === 'sessions'
                      ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  Sessions
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Chart Canvas */}
          <div className="h-64 sm:h-72 w-full pt-1">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={chartTrendData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                onClick={(e) => {
                  if (e && e.activePayload && e.activePayload.length) {
                    setSelectedChartDay(e.activePayload[0].payload);
                  }
                }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.6} />
                <XAxis 
                  dataKey="day" 
                  tickLine={false} 
                  axisLine={{ stroke: '#cbd5e1' }}
                  tick={{ fontSize: 12, fill: '#64748b', fontWeight: 600 }}
                />
                <YAxis 
                  tickLine={false} 
                  axisLine={false}
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  domain={[0, 'auto']}
                />
                <Tooltip content={<CustomTrendTooltip />} cursor={{ fill: 'rgba(99, 102, 241, 0.08)', radius: 6 }} />
                
                {chartMetric === 'hours' ? (
                  <>
                    <Bar 
                      dataKey="hours_planned" 
                      name="Planned Hours"
                      fill="#cbd5e1" 
                      radius={[6, 6, 0, 0]} 
                      maxBarSize={34}
                      className="cursor-pointer"
                    />
                    <Bar 
                      dataKey="hours_studied" 
                      name="Hours Studied"
                      fill="#4f46e5" 
                      radius={[6, 6, 0, 0]} 
                      maxBarSize={34}
                      className="cursor-pointer"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="target_hours" 
                      name="Target Line"
                      stroke="#a855f7" 
                      strokeWidth={2.5}
                      strokeDasharray="4 4"
                      dot={{ r: 3.5, fill: '#a855f7' }}
                    />
                  </>
                ) : (
                  <>
                    <Bar 
                      dataKey="planned_sessions" 
                      name="Planned Sessions"
                      fill="#cbd5e1" 
                      radius={[6, 6, 0, 0]} 
                      maxBarSize={34}
                      className="cursor-pointer"
                    />
                    <Bar 
                      dataKey="completed_sessions" 
                      name="Completed Sessions"
                      fill="#10b981" 
                      radius={[6, 6, 0, 0]} 
                      maxBarSize={34}
                      className="cursor-pointer"
                    />
                  </>
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Interactive Day Inspector Card (Shows when student clicks a bar) */}
          {selectedChartDay && (
            <div className="p-3.5 rounded-2xl bg-indigo-50/70 dark:bg-slate-800 border border-indigo-200 dark:border-indigo-800 flex items-center justify-between text-xs animate-modal-pop">
              <div className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <div>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {selectedChartDay.day} ({selectedChartDay.date}):
                  </span>
                  <span className="ml-1 text-slate-600 dark:text-slate-300">
                    {selectedChartDay.hours_studied} hrs studied of {selectedChartDay.hours_planned} hrs planned ({selectedChartDay.completed_sessions} of {selectedChartDay.planned_sessions} sessions done).
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onNavigate('planner')}
                  className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-[11px] cursor-pointer"
                >
                  Go to Timetable
                </button>
                <button
                  onClick={() => setSelectedChartDay(null)}
                  className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800">
            <span>Weekly Target: <strong>{targetHours} hrs</strong> ({Math.round((targetHours / 7) * 10) / 10} hrs/day daily pace)</span>
            <span className="text-indigo-600 dark:text-indigo-400 font-semibold">
              Tip: Click on any day bar above to see specific day details!
            </span>
          </div>
        </div>

        {/* Right Chart: Study Focus Distribution Donut (1 Col on lg) */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-950/70 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                <PieIcon className="w-4 h-4" />
              </div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                Study Time Distribution
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Breakdown by focus mode & learning activity
            </p>
          </div>

          {/* Donut Chart with Center Metric */}
          <div className="relative h-44 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartDistributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {chartDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            {/* Center Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-lg font-extrabold text-slate-900 dark:text-white">{totalStudyHours}h</span>
              <span className="text-[10px] font-semibold text-slate-400 uppercase">Total Study</span>
            </div>
          </div>

          {/* Clean Legend List */}
          <div className="space-y-2 pt-1 border-t border-slate-100 dark:border-slate-800">
            {chartDistributionData.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="text-slate-700 dark:text-slate-300 font-medium">{item.name}</span>
                </div>
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-slate-400 text-[11px]">{item.hours}h</span>
                  <span className="font-bold text-slate-800 dark:text-white w-8 text-right">{item.value}%</span>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => onNavigate('focus')}
            className="w-full py-2.5 rounded-2xl text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors flex items-center justify-center gap-1.5 cursor-pointer mt-1"
          >
            <Zap className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Launch Pomodoro Session &rarr;</span>
          </button>
        </div>

      </div>

      {/* 5. Split Row: Today's Focus Schedule & Interactive Daily Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* Left: Today's Study Sessions with IN-DASHBOARD STATUS CONTROLS (2 Cols) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  Today's Study Schedule
                </h2>
                <span className="text-xs text-slate-400">
                  Update status directly or launch focus timer
                </span>
              </div>
            </div>
            <button 
              onClick={() => onNavigate('planner')}
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
            >
              <span>View Full Week</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {today_slots.map((slot) => {
              const isDone = slot.status === 'completed';
              const isRescheduled = slot.status === 'rescheduled' || slot.is_rescheduled;
              const isMissed = slot.status === 'missed';

              return (
                <div 
                  key={slot.id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 ${
                    isDone 
                      ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800'
                      : isRescheduled
                      ? 'bg-slate-50/80 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700'
                      : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 shadow-2xs'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div 
                      className="w-2.5 self-stretch rounded-full shrink-0" 
                      style={{ backgroundColor: slot.subject_color || '#4f46e5' }}
                    />
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap text-xs">
                        <span 
                          className="font-mono font-bold text-white text-[10px] px-2 py-0.5 rounded"
                          style={{ backgroundColor: slot.subject_color || '#4f46e5' }}
                        >
                          {slot.subject_code}
                        </span>
                        <span className="text-slate-300 dark:text-slate-700">&bull;</span>
                        <span className="font-mono font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          <span>{formatFriendlyTime(slot.start_time)} - {formatFriendlyTime(slot.end_time)}</span>
                          <span className="text-[11px] text-slate-400">({slot.duration_minutes || 60}m)</span>
                        </span>
                        
                        {isDone ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 flex items-center gap-1">
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span>Completed</span>
                          </span>
                        ) : isRescheduled ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800 flex items-center gap-1">
                            <RefreshCw className="w-2.5 h-2.5 text-blue-600" />
                            <span>Rescheduled</span>
                          </span>
                        ) : isMissed ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800">
                            Missed
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                            {slot.session_type_display || 'Deep Work'}
                          </span>
                        )}
                      </div>

                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        {slot.topic_title || slot.subject_name}
                      </div>

                      {slot.chapter_title && (
                        <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <BookOpen className="w-3 h-3 text-slate-400" />
                          <span>{slot.chapter_title}</span>
                        </div>
                      )}

                      {isRescheduled && slot.ai_rationale && (
                        <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium pt-0.5">
                          &bull; {slot.ai_rationale}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Interactive Status Dropdown & Action Controls */}
                  <div className="flex flex-wrap items-center gap-2 self-end sm:self-center shrink-0">
                    {!isDone ? (
                      <>
                        <select
                          value={slot.status === 'pending' ? 'scheduled' : (slot.status || 'scheduled')}
                          onChange={(e) => handleUpdateSessionStatus(slot.id, e.target.value)}
                          className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-white cursor-pointer outline-none focus:ring-1 focus:ring-indigo-500"
                        >
                          <option value="scheduled">⏳ Pending</option>
                          <option value="in_progress">🔄 In Progress</option>
                          <option value="completed">✅ Completed</option>
                          <option value="missed">❌ Missed</option>
                        </select>

                        <button
                          onClick={() => onLaunchFocus(slot)}
                          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-98"
                          title="Start study timer for this topic"
                        >
                          <Play className="w-3 h-3 fill-white" />
                          <span>Focus</span>
                        </button>
                      </>
                    ) : (
                      <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950 px-2.5 py-1 rounded-xl flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        <span>Done</span>
                      </span>
                    )}

                    <button
                      onClick={() => onNavigate('planner')}
                      className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer"
                      title="Open in timetable"
                    >
                      Timetable
                    </button>
                  </div>
                </div>
              );
            })}

            {today_slots.length === 0 && (
              <div className="py-10 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl space-y-3">
                <Calendar className="w-9 h-9 text-slate-300 dark:text-slate-700 mx-auto" />
                <div>
                  <p className="font-bold text-slate-700 dark:text-slate-300 text-sm">No study sessions scheduled for today</p>
                  <p className="text-slate-400 mt-0.5">You have a free schedule today or completed all sessions.</p>
                </div>
                <button
                  onClick={() => onNavigate('planner')}
                  className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors cursor-pointer text-xs shadow-xs"
                >
                  Open Timetable to Schedule &rarr;
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Interactive Daily Focus Checklist (1 Col) */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="space-y-1 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <CheckSquare className="w-4 h-4" />
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  Today's Checklist
                </h3>
              </div>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                {completedChecklistCount} / {dailyChecklist.length} Done
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Check off daily focus milestones as you study
            </p>
          </div>

          {/* Interactive Items */}
          <div className="space-y-2.5">
            {dailyChecklist.map((item) => (
              <div 
                key={item.id}
                onClick={() => toggleChecklist(item.id)}
                className={`p-3 rounded-2xl border transition-all flex items-center gap-3 cursor-pointer select-none ${
                  item.done 
                    ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800 text-slate-400' 
                    : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-700 hover:border-indigo-300 text-slate-800 dark:text-white'
                }`}
              >
                <button type="button" className="shrink-0 text-indigo-600 dark:text-indigo-400">
                  {item.done ? (
                    <CheckSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-400" />
                  )}
                </button>
                <span className={`text-xs font-semibold ${item.done ? 'line-through text-slate-400' : ''}`}>
                  {item.text}
                </span>
              </div>
            ))}
          </div>

          {/* Quick-add Checklist Form */}
          <form onSubmit={handleAddChecklist} className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
            <input
              type="text"
              placeholder="Add daily study task..."
              value={newChecklistText}
              onChange={(e) => setNewChecklistText(e.target.value)}
              className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <button
              type="submit"
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shrink-0 cursor-pointer"
            >
              Add
            </button>
          </form>
        </div>

      </div>

      {/* 6. Subjects & Exam Priorities (With Interactive Filter & Unit Breakdown) */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-violet-50 dark:bg-violet-950 text-violet-600 dark:text-violet-400 flex items-center justify-center">
              <Target className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                Subjects & Exam Priorities
              </h2>
              <span className="text-xs text-slate-400">Curriculum progress, countdowns, and topic mastery</span>
            </div>
          </div>

          {/* Subject Filter Tabs */}
          <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-0.5 self-start sm:self-auto">
            <button
              onClick={() => setSubjectFilter('all')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                subjectFilter === 'all'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              All Subjects
            </button>
            <button
              onClick={() => setSubjectFilter('exam')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                subjectFilter === 'exam'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              Exams
            </button>
            <button
              onClick={() => setSubjectFilter('priority')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                subjectFilter === 'priority'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              High Priority
            </button>
          </div>
        </div>

        {/* Subjects List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredSubjects.map((s) => {
            const isExpanded = expandedSubjectId === s.id;

            return (
              <div 
                key={s.id}
                className="p-4 rounded-3xl border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:bg-white dark:hover:bg-slate-800 transition-all space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: s.color || '#6366f1' }} />
                    <span className="font-bold text-sm text-slate-900 dark:text-white">{s.code}</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate max-w-[160px]" title={s.name}>{s.name}</span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                    {s.urgency_label || 'Active Course'}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Syllabus Covered</span>
                    <span className="font-bold text-slate-800 dark:text-white">{s.progress_percentage}% ({s.completed_topics}/{s.total_topics} topics)</span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-500" 
                      style={{ 
                        width: `${Math.max(4, s.progress_percentage)}%`, 
                        backgroundColor: s.color || '#6366f1' 
                      }}
                    />
                  </div>
                </div>

                {/* Exam Countdown & Actions */}
                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100 dark:border-slate-700/60">
                  {s.exam_date ? (
                    <span className="text-rose-600 dark:text-rose-400 font-semibold flex items-center gap-1 text-[11px]">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Exam: {s.exam_date} ({s.days_until_exam !== null ? `${s.days_until_exam}d left` : ''})</span>
                    </span>
                  ) : (
                    <span className="text-slate-400 text-[11px]">Continuous Assessment</span>
                  )}

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setExpandedSubjectId(isExpanded ? null : s.id)}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                    >
                      {isExpanded ? 'Less' : 'Details'}
                    </button>
                    <button
                      onClick={() => onNavigate('curriculum')}
                      className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 cursor-pointer"
                    >
                      Syllabus &rarr;
                    </button>
                  </div>
                </div>

                {/* Expandable Topic Mastery Details */}
                {isExpanded && (
                  <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-xs space-y-1.5 animate-modal-pop">
                    <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                      <span>Total Topics in Curriculum:</span>
                      <strong className="text-slate-900 dark:text-white">{s.total_topics}</strong>
                    </div>
                    <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                      <span>Topics Mastered:</span>
                      <strong className="text-emerald-600 dark:text-emerald-400">{s.completed_topics}</strong>
                    </div>
                    <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                      <span>Remaining Topics:</span>
                      <strong className="text-amber-600 dark:text-amber-400">{s.remaining_topics || Math.max(0, s.total_topics - s.completed_topics)}</strong>
                    </div>
                    <button
                      onClick={() => onNavigate('planner')}
                      className="w-full py-1.5 mt-1 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-300 rounded-xl font-bold text-[11px] cursor-pointer"
                    >
                      Schedule Next Topic into Timetable &rarr;
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 7. Student Achievements & Milestone Badges */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-500 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                Study Milestones & Achievements
              </h2>
              <span className="text-xs text-slate-400">Click any unlocked badge to celebrate!</span>
            </div>
          </div>
          <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
            {recent_milestones.filter(m => m.unlocked).length} / {recent_milestones.length || 4} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {(recent_milestones.length > 0 ? recent_milestones : [
            { id: 1, title: '5-Day Study Streak', desc: 'Maintained daily study momentum', badge: '🔥 Streak Champion', unlocked: true },
            { id: 2, title: '30+ Total Study Hours', desc: 'Crossed 30 hours of focused study time', badge: '⏱️ Dedicated Learner', unlocked: true },
            { id: 3, title: 'Zero Overdue Backlog', desc: 'All curriculum topics on track', badge: '🛡️ On-Time Master', unlocked: true },
            { id: 4, title: 'Syllabus Topic Mastered', desc: 'Completed curriculum units', badge: '🎯 Syllabus Explorer', unlocked: true },
          ]).map((m) => (
            <div 
              key={m.id}
              onClick={() => {
                if (m.unlocked) {
                  confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
                  showToast(`Achievement unlocked: ${m.title}! Keep up the great work!`);
                }
              }}
              className={`p-4 rounded-3xl border transition-all flex flex-col justify-between gap-2.5 cursor-pointer ${
                m.unlocked 
                  ? 'bg-gradient-to-b from-indigo-50/40 to-white dark:from-slate-800 dark:to-slate-900 border-indigo-200 dark:border-indigo-800/80 shadow-2xs hover:shadow-md hover:scale-[1.02]' 
                  : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-800 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
                  {m.badge}
                </span>
                {m.unlocked ? (
                  <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-[10px] font-bold">
                    ✓
                  </span>
                ) : (
                  <span className="text-[10px] text-slate-400 font-semibold">Locked</span>
                )}
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">{m.title}</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">{m.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 8. System-Calculated Study Session Modal */}
      {logModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 animate-modal-pop max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center border border-emerald-200 dark:border-emerald-800">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>Log Study Session</span>
                    <span className="text-[10px] bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full font-bold">
                      System-Calculated
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500">Your study time, streak, and logs are tracked and calculated by the system</p>
                </div>
              </div>
              <button
                onClick={() => setLogModalOpen(false)}
                className="w-8 h-8 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white flex items-center justify-center cursor-pointer transition-colors"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* System Explanation Banner */}
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-slate-700 dark:text-slate-300 text-xs flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-bold text-emerald-700 dark:text-emerald-300">
                  Automatic System Logging
                </p>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-[11px]">
                  StudyAI calculates your exact study duration using the system timer. When your session finishes, the system logs the details, updates your study streak, and adds your hours automatically.
                </p>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
              <button
                type="button"
                onClick={() => setLogModalTab('start')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  logModalTab === 'start'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                Start Study Session
              </button>
              <button
                type="button"
                onClick={() => setLogModalTab('history')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  logModalTab === 'history'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span>Your Study Logs</span>
                {systemLogs.length > 0 && (
                  <span className="text-[10px] px-1.5 py-0.2 bg-white/20 rounded-full font-bold">
                    {systemLogs.length}
                  </span>
                )}
              </button>
            </div>

            {/* TAB 1: Start System-Calculated Session */}
            {logModalTab === 'start' && (
              <div className="space-y-4 text-xs">
                {/* Choose Subject */}
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Choose Your Subject *
                  </label>
                  <select
                    value={logForm.subject_id}
                    onChange={(e) => setLogForm({ ...logForm, subject_id: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500 font-semibold"
                  >
                    {displaySubjects.map(s => (
                      <option key={s.id} value={s.id}>{s.code}: {s.name}</option>
                    ))}
                  </select>
                </div>

                {/* Choose Study Duration */}
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Choose Study Time
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { mins: 25, label: '25 mins', sub: 'Quick Focus' },
                      { mins: 45, label: '45 mins', sub: 'Standard' },
                      { mins: 60, label: '60 mins', sub: 'Deep Study' },
                      { mins: 90, label: '90 mins', sub: 'Mastery' }
                    ].map(item => (
                      <button
                        key={item.mins}
                        type="button"
                        onClick={() => setLogForm({ ...logForm, duration_minutes: item.mins })}
                        className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                          logForm.duration_minutes === item.mins
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <div className="font-bold text-xs">{item.label}</div>
                        <div className={`text-[10px] mt-0.5 ${
                          logForm.duration_minutes === item.mins ? 'text-emerald-100' : 'text-slate-400'
                        }`}>
                          {item.sub}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Topic / Goal */}
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Study Goal or Topic (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Chapter 4 - Tree Traversals"
                    value={logForm.topic_title}
                    onChange={(e) => setLogForm({ ...logForm, topic_title: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                {/* What the system calculates */}
                <div className="grid grid-cols-3 gap-2 pt-1 text-[11px]">
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-center space-y-1">
                    <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mx-auto" />
                    <div className="font-bold text-slate-800 dark:text-slate-200">Exact Timer</div>
                    <div className="text-[10px] text-slate-400">Counts active study seconds</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-center space-y-1">
                    <Flame className="w-4 h-4 text-amber-500 mx-auto" />
                    <div className="font-bold text-slate-800 dark:text-slate-200">Daily Streak</div>
                    <div className="text-[10px] text-slate-400">Keeps your streak alive</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-center space-y-1">
                    <CheckCircle2 className="w-4 h-4 text-indigo-500 mx-auto" />
                    <div className="font-bold text-slate-800 dark:text-slate-200">Auto-Logged</div>
                    <div className="text-[10px] text-slate-400">Saved to your study logs</div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setLogModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleStartSystemSession}
                      className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer shadow-md shadow-emerald-600/20 flex items-center gap-2 active:scale-98 transition-all"
                    >
                      <Play className="w-4 h-4 fill-white" />
                      <span>Start Studying ({logForm.duration_minutes}m)</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: Verified System Study Logs */}
            {logModalTab === 'history' && (
              <div className="space-y-3 text-xs">
                {loadingSystemLogs ? (
                  <div className="py-12 text-center text-slate-400 space-y-2">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto text-emerald-500" />
                    <p className="font-medium">Loading your study logs...</p>
                  </div>
                ) : systemLogs.length === 0 ? (
                  <div className="py-12 text-center space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
                      <Clock className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-700 dark:text-slate-300">No Study Sessions Logged Yet Today</p>
                      <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                        Start a study session to let the system automatically calculate and record your study hours.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLogModalTab('start')}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Start Studying Now</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                    {systemLogs.map(sess => (
                      <div
                        key={sess.id}
                        className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-xs"
                            style={{ backgroundColor: sess.subject?.color || '#4f46e5' }}
                          >
                            {(sess.subject?.code || 'S').slice(0, 3)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                              <span>{sess.subject?.name || 'General Study'}</span>
                              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-100 dark:bg-emerald-950/60 px-1.5 py-0.2 rounded-md">
                                ✓ Calculated
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                              <span>{sess.actual_duration || sess.duration_minutes} minutes</span>
                              <span>&bull;</span>
                              <span>{sess.created_at ? new Date(sess.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Today'}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="flex items-center gap-0.5 justify-end text-amber-400">
                            {[...Array(sess.productivity_rating || 4)].map((_, i) => (
                              <Star key={i} className="w-3 h-3 fill-amber-400" />
                            ))}
                          </div>
                          <span className="text-[10px] text-slate-400 font-medium">Focus Verified</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">
                    Sessions are calculated automatically by the Focus Timer.
                  </span>
                  <button
                    type="button"
                    onClick={() => setLogModalOpen(false)}
                    className="px-4 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
