import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Play, Pause, RotateCcw, ShieldAlert, CheckCircle2, Flame, Sparkles, 
  Volume2, VolumeX, Plus, Bell, X, Coffee, Square, Calendar, Clock, 
  BarChart3, History, Award, BookOpen, CheckSquare, Filter, ChevronLeft, 
  ChevronRight, Settings2, Sliders, AlertCircle, RefreshCw, Layers, CalendarDays
} from 'lucide-react';
import confetti from 'canvas-confetti';
import api from '../api';

const STORAGE_ACTIVE_KEY = 'studyai_focus_active_session';
const STORAGE_SETTINGS_KEY = 'studyai_focus_user_settings';

// Quick distraction pills for students
const distractionCategories = [
  { key: 'phone', label: '📱 Checked Phone' },
  { key: 'social', label: '🌐 Social Media / Video' },
  { key: 'daydream', label: '💭 Daydreaming' },
  { key: 'wander', label: '🚶 Took a Snack / Walk' },
  { key: 'noise', label: '🔊 Room Noise' }
];

// Helper to get formatted local YYYY-MM-DD
function getLocalDateStr(dateObj = new Date()) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function FocusRoomModule({ subjects = [], selectedSession, onRefresh }) {
  const todayStr = getLocalDateStr();

  // Navigation sub-tab: 'timer' | 'dashboard' | 'history'
  const [activeTab, setActiveTab] = useState('timer');

  // Custom Settings (persisted in localStorage)
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SETTINGS_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {
      focusDuration: 25,
      shortBreakDuration: 5,
      longBreakDuration: 15,
      autoStartNext: false
    };
  });
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [tempSettings, setTempSettings] = useState(settings);

  // Timer Mode: 'focus' | 'short_break' | 'long_break'
  const [mode, setMode] = useState('focus');
  const [secondsLeft, setSecondsLeft] = useState(settings.focusDuration * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [activeDbSession, setActiveDbSession] = useState(null);

  // Focus Session Date (Cannot select past date)
  const [sessionDate, setSessionDate] = useState(todayStr);
  const [dateNotice, setDateNotice] = useState('');

  // Selection
  const [subjectId, setSubjectId] = useState(selectedSession?.subject_id || subjects[0]?.id || '');
  const [taskId, setTaskId] = useState(selectedSession?.task_id || '');
  const [userTasks, setUserTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(false);

  // Distraction Tracker
  const [distractions, setDistractions] = useState([]);

  // Modals & Prompts
  const [showStopModal, setShowStopModal] = useState(false);
  const [showCompletedModal, setShowCompletedModal] = useState(false);
  const [completedSessionInfo, setCompletedSessionInfo] = useState(null);

  // Audio & Ambient Noise
  const [ambientSound, setAmbientSound] = useState(false);
  const audioCtxRef = useRef(null);
  const noiseNodeRef = useRef(null);

  // Drift-Proof Timer Tick Ref
  const tickIntervalRef = useRef(null);
  const targetEndEpochRef = useRef(null);

  // Dashboard Data State
  const [dashboardData, setDashboardData] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);

  // History Data State
  const [historyData, setHistoryData] = useState({ results: [], total_count: 0, page: 1, total_pages: 1 });
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyPreset, setHistoryPreset] = useState('all');
  const [historyFilters, setHistoryFilters] = useState({
    start_date: '',
    end_date: '',
    subject_id: '',
    status: 'all',
    session_type: 'all',
    page: 1,
    page_size: 10
  });

  // Calculate planned duration in seconds based on current mode
  const getPlannedSeconds = useCallback(() => {
    if (activeDbSession?.planned_duration) {
      return activeDbSession.planned_duration * 60;
    }
    if (mode === 'short_break') return settings.shortBreakDuration * 60;
    if (mode === 'long_break') return settings.longBreakDuration * 60;
    return settings.focusDuration * 60;
  }, [mode, settings, activeDbSession]);

  // Load User Tasks for linking
  const fetchTasks = useCallback(async () => {
    setTasksLoading(true);
    try {
      const res = await api.get('/tasks/');
      const tasksList = res.data?.all_tasks || (Array.isArray(res.data) ? res.data : []);
      setUserTasks(tasksList);
    } catch (e) {
      console.warn("Could not load user tasks:", e);
    } finally {
      setTasksLoading(false);
    }
  }, []);

  // Fetch Dashboard Metrics
  const fetchDashboard = useCallback(async () => {
    setDashboardLoading(true);
    try {
      const res = await api.get('/focus/dashboard/');
      setDashboardData(res.data);
    } catch (e) {
      console.warn("Could not load focus dashboard:", e);
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  // Fetch Session History
  const fetchHistory = useCallback(async (filtersToUse = historyFilters) => {
    setHistoryLoading(true);
    try {
      const params = new URLSearchParams();
      if (filtersToUse.start_date) params.append('start_date', filtersToUse.start_date);
      if (filtersToUse.end_date) params.append('end_date', filtersToUse.end_date);
      if (filtersToUse.subject_id) params.append('subject_id', filtersToUse.subject_id);
      if (filtersToUse.status && filtersToUse.status !== 'all') params.append('status', filtersToUse.status);
      if (filtersToUse.session_type && filtersToUse.session_type !== 'all') params.append('session_type', filtersToUse.session_type);
      params.append('page', filtersToUse.page || 1);
      params.append('page_size', filtersToUse.page_size || 10);

      const res = await api.get(`/focus/history/?${params.toString()}`);
      setHistoryData(res.data);
    } catch (e) {
      console.warn("Could not load focus history:", e);
    } finally {
      setHistoryLoading(false);
    }
  }, [historyFilters]);

  // Sync active session from backend
  const checkActiveSession = useCallback(async () => {
    try {
      const res = await api.get('/focus/active/');
      if (res.data?.has_active && res.data.session) {
        const sess = res.data.session;
        setActiveDbSession(sess);
        setMode(sess.session_type);
        if (sess.subject) setSubjectId(sess.subject);
        if (sess.task) setTaskId(sess.task);

        const now = Date.now();
        if (sess.status === 'active' && sess.target_end_time) {
          const targetMs = new Date(sess.target_end_time).getTime();
          targetEndEpochRef.current = targetMs;
          const remainingSec = Math.max(0, Math.ceil((targetMs - now) / 1000));
          setSecondsLeft(remainingSec);
          setIsRunning(true);
        } else if (sess.status === 'paused') {
          targetEndEpochRef.current = null;
          const rem = Math.max(0, sess.planned_duration * 60 - (sess.accumulated_seconds || 0));
          setSecondsLeft(rem);
          setIsRunning(false);
        }
      }
    } catch (e) {
      console.warn("Could not sync active focus session from server:", e);
    }
  }, []);

  // Initial mount
  useEffect(() => {
    fetchTasks();
    checkActiveSession();
  }, [fetchTasks, checkActiveSession]);

  // Tab switch
  useEffect(() => {
    if (activeTab === 'dashboard') {
      fetchDashboard();
    } else if (activeTab === 'history') {
      fetchHistory();
    }
  }, [activeTab, fetchDashboard, fetchHistory]);

  // Handle selectedSession prop
  useEffect(() => {
    if (selectedSession) {
      if (selectedSession.subject_id) setSubjectId(selectedSession.subject_id);
      else if (selectedSession.subject?.id) setSubjectId(selectedSession.subject.id);
      if (selectedSession.task_id) setTaskId(selectedSession.task_id);
      else if (selectedSession.id && selectedSession.title) setTaskId(selectedSession.id);
      if (selectedSession.duration_minutes) {
        setSecondsLeft(selectedSession.duration_minutes * 60);
      }
    }
  }, [selectedSession]);

  // Web Audio chime generator
  function playWebAudioChime() {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.4); // A5
      gain.gain.setValueAtTime(0.4, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 1.2);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 1.2);
    } catch (e) {}
  }

  // Pink noise ambient sound
  function startAmbientAudio() {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
        b6 = white * 0.115926;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.12, ctx.currentTime);

      whiteNoise.connect(gain);
      gain.connect(ctx.destination);
      whiteNoise.start(0);

      noiseNodeRef.current = { source: whiteNoise, gain: gain };
    } catch (e) {}
  }

  function stopAmbientAudio() {
    if (noiseNodeRef.current) {
      try {
        noiseNodeRef.current.source.stop();
        noiseNodeRef.current.source.disconnect();
      } catch (e) {}
      noiseNodeRef.current = null;
    }
  }

  function toggleAmbientSound() {
    const next = !ambientSound;
    setAmbientSound(next);
    if (isRunning) {
      if (next) startAmbientAudio();
      else stopAmbientAudio();
    }
  }

  // Handle session completion
  const handleSessionFinished = useCallback(async () => {
    if (tickIntervalRef.current) {
      clearInterval(tickIntervalRef.current);
      tickIntervalRef.current = null;
    }
    setIsRunning(false);
    stopAmbientAudio();
    targetEndEpochRef.current = null;

    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (e) {}
    playWebAudioChime();

    if (activeDbSession?.id) {
      try {
        const res = await api.post(`/focus/${activeDbSession.id}/complete/`);
        const completedSess = res.data?.session || activeDbSession;
        setCompletedSessionInfo(completedSess);
        setShowCompletedModal(true);
        setActiveDbSession(null);
        if (onRefresh) onRefresh();
      } catch (e) {
        console.warn("Error marking session completed on backend:", e);
      }
    } else {
      setShowCompletedModal(true);
    }

    if (settings.autoStartNext) {
      const nextMode = mode === 'focus' ? 'short_break' : 'focus';
      setTimeout(() => {
        setTimerMode(nextMode);
      }, 1500);
    }
  }, [activeDbSession, mode, settings.autoStartNext, onRefresh]);

  // Timestamp-based drift-free tick loop
  useEffect(() => {
    if (isRunning && targetEndEpochRef.current) {
      tickIntervalRef.current = setInterval(() => {
        const now = Date.now();
        const remainingMs = targetEndEpochRef.current - now;
        const sec = Math.max(0, Math.ceil(remainingMs / 1000));
        setSecondsLeft(sec);

        if (sec <= 0) {
          handleSessionFinished();
        }
      }, 250);

      if (ambientSound) startAmbientAudio();
    } else {
      if (tickIntervalRef.current) {
        clearInterval(tickIntervalRef.current);
        tickIntervalRef.current = null;
      }
      stopAmbientAudio();
    }

    return () => {
      if (tickIntervalRef.current) {
        clearInterval(tickIntervalRef.current);
        tickIntervalRef.current = null;
      }
      stopAmbientAudio();
    };
  }, [isRunning, handleSessionFinished, ambientSound]);

  // Mode switcher
  function setTimerMode(newMode) {
    if (isRunning) {
      setShowStopModal(true);
      return;
    }
    setMode(newMode);
    let dur = settings.focusDuration;
    if (newMode === 'short_break') dur = settings.shortBreakDuration;
    if (newMode === 'long_break') dur = settings.longBreakDuration;
    setSecondsLeft(dur * 60);
    setActiveDbSession(null);
    targetEndEpochRef.current = null;
  }

  // Handle Session Date change (prevent picking past dates)
  function handleSessionDateChange(val) {
    if (!val) {
      setSessionDate(todayStr);
      setDateNotice('');
      return;
    }
    if (val < todayStr) {
      setDateNotice('Cannot select a past date for focus sessions. Today has been selected.');
      setSessionDate(todayStr);
      setTimeout(() => setDateNotice(''), 4000);
      return;
    }
    setDateNotice('');
    setSessionDate(val);
  }

  // Start Focus / Break
  async function handleStart() {
    let dur = settings.focusDuration;
    if (mode === 'short_break') dur = settings.shortBreakDuration;
    if (mode === 'long_break') dur = settings.longBreakDuration;

    try {
      const payload = {
        session_type: mode,
        planned_duration: dur,
        subject_id: mode === 'focus' && subjectId ? parseInt(subjectId) : null,
        task_id: mode === 'focus' && taskId ? parseInt(taskId) : null
      };
      const res = await api.post('/focus/start/', payload);
      const newSess = res.data.session;
      setActiveDbSession(newSess);

      const targetMs = Date.now() + dur * 60 * 1000;
      targetEndEpochRef.current = targetMs;
      setSecondsLeft(dur * 60);
      setIsRunning(true);
    } catch (e) {
      console.warn("Fallback to client-side timer if server unreachable:", e);
      const targetMs = Date.now() + dur * 60 * 1000;
      targetEndEpochRef.current = targetMs;
      setSecondsLeft(dur * 60);
      setIsRunning(true);
    }
  }

  // Pause Timer
  async function handlePause() {
    setIsRunning(false);
    targetEndEpochRef.current = null;
    stopAmbientAudio();

    if (activeDbSession?.id) {
      try {
        const res = await api.post(`/focus/${activeDbSession.id}/pause/`);
        setActiveDbSession(res.data.session);
      } catch (e) {
        console.warn("Pause API error:", e);
      }
    }
  }

  // Resume Timer
  async function handleResume() {
    const targetMs = Date.now() + secondsLeft * 1000;
    targetEndEpochRef.current = targetMs;
    setIsRunning(true);

    if (activeDbSession?.id) {
      try {
        const res = await api.post(`/focus/${activeDbSession.id}/resume/`);
        setActiveDbSession(res.data.session);
      } catch (e) {
        console.warn("Resume API error:", e);
      }
    }
  }

  // Early Stop
  async function handleConfirmStop(stopStatus) {
    setShowStopModal(false);
    setIsRunning(false);
    targetEndEpochRef.current = null;
    stopAmbientAudio();

    if (activeDbSession?.id) {
      try {
        await api.post(`/focus/${activeDbSession.id}/stop/`, { status: stopStatus });
        if (onRefresh) onRefresh();
      } catch (e) {
        console.warn("Stop API error:", e);
      }
    }

    setActiveDbSession(null);
    let dur = settings.focusDuration;
    if (mode === 'short_break') dur = settings.shortBreakDuration;
    if (mode === 'long_break') dur = settings.longBreakDuration;
    setSecondsLeft(dur * 60);
  }

  // Reset Timer
  function handleReset() {
    if (isRunning || activeDbSession) {
      setShowStopModal(true);
    } else {
      let dur = settings.focusDuration;
      if (mode === 'short_break') dur = settings.shortBreakDuration;
      if (mode === 'long_break') dur = settings.longBreakDuration;
      setSecondsLeft(dur * 60);
    }
  }

  // Save Settings Modal
  function handleSaveSettings() {
    const valid = {
      focusDuration: Math.min(180, Math.max(1, parseInt(tempSettings.focusDuration) || 25)),
      shortBreakDuration: Math.min(60, Math.max(1, parseInt(tempSettings.shortBreakDuration) || 5)),
      longBreakDuration: Math.min(90, Math.max(1, parseInt(tempSettings.longBreakDuration) || 15)),
      autoStartNext: Boolean(tempSettings.autoStartNext)
    };
    setSettings(valid);
    localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(valid));
    setShowSettingsModal(false);

    if (!isRunning && !activeDbSession) {
      let dur = valid.focusDuration;
      if (mode === 'short_break') dur = valid.shortBreakDuration;
      if (mode === 'long_break') dur = valid.longBreakDuration;
      setSecondsLeft(dur * 60);
    }
  }

  // Add Distraction Tag
  function addQuickDistraction(key, label) {
    setDistractions(prev => [...prev, { key, note: label, time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) }]);
  }

  function removeDistraction(idx) {
    setDistractions(prev => prev.filter((_, i) => i !== idx));
  }

  // Filter Tasks by Subject
  const filteredTasks = userTasks.filter(t => {
    if (!subjectId) return true;
    return String(t.subject) === String(subjectId);
  });

  // History Quick Preset Filter
  function handleHistoryPreset(preset) {
    setHistoryPreset(preset);
    const now = new Date();
    let start = '';
    let end = todayStr;

    if (preset === 'today') {
      start = todayStr;
      end = todayStr;
    } else if (preset === 'yesterday') {
      const y = new Date();
      y.setDate(now.getDate() - 1);
      start = getLocalDateStr(y);
      end = getLocalDateStr(y);
    } else if (preset === 'week') {
      const w = new Date();
      w.setDate(now.getDate() - 6);
      start = getLocalDateStr(w);
      end = todayStr;
    } else if (preset === 'month') {
      const m = new Date();
      m.setDate(now.getDate() - 29);
      start = getLocalDateStr(m);
      end = todayStr;
    } else {
      start = '';
      end = '';
    }

    const updated = { ...historyFilters, start_date: start, end_date: end, page: 1 };
    setHistoryFilters(updated);
    fetchHistory(updated);
  }

  // Calculate Progress Circle (Radius = 96, Circumference = 2 * PI * 96 = ~603.19)
  const totalPlannedSec = getPlannedSeconds();
  const fractionRemaining = totalPlannedSec > 0 ? Math.min(1, Math.max(0, secondsLeft / totalPlannedSec)) : 0;
  const radius = 96;
  const circumference = 2 * Math.PI * radius;
  // Arc drains clockwise as time passes
  const strokeDashoffset = circumference * (1 - fractionRemaining);

  // Format MM:SS
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const timeFormatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  // Theme Configurations
  const modeConfigs = {
    focus: {
      ring: 'stroke-indigo-500 dark:stroke-indigo-400',
      activeTab: 'bg-indigo-600 text-white shadow-indigo-500/25',
      badge: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
      startBtn: 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30',
      glow: 'from-indigo-600/15 via-purple-600/10 to-transparent',
      title: 'Focus Session'
    },
    short_break: {
      ring: 'stroke-emerald-500 dark:stroke-emerald-400',
      activeTab: 'bg-emerald-600 text-white shadow-emerald-500/25',
      badge: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
      startBtn: 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30',
      glow: 'from-emerald-600/15 via-teal-600/10 to-transparent',
      title: 'Short Break'
    },
    long_break: {
      ring: 'stroke-sky-500 dark:stroke-sky-400',
      activeTab: 'bg-sky-600 text-white shadow-sky-500/25',
      badge: 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800',
      startBtn: 'bg-sky-600 hover:bg-sky-500 text-white shadow-sky-600/30',
      glow: 'from-sky-600/15 via-blue-600/10 to-transparent',
      title: 'Long Break'
    }
  };
  const currentTheme = modeConfigs[mode] || modeConfigs.focus;

  return (
    <div className="max-w-6xl mx-auto space-y-4 sm:space-y-5">

      {/* TOP HEADER & SUB-NAVIGATION */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-100 dark:border-indigo-800/80 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">Focus & Study Room</h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              Use the study timer to stay concentrated, avoid distractions, and track your daily learning hours.
            </p>
          </div>
        </div>

        {/* SUB-TABS */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700/80 self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('timer')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'timer'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Focus Timer</span>
          </button>

          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'history'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Study History</span>
          </button>
        </div>
      </div>

      {/* ============================================================== */}
      {/* TAB 1: FOCUS TIMER */}
      {/* ============================================================== */}
      {activeTab === 'timer' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          
          {/* MAIN TIMER PANEL (8 COLS) */}
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-sm relative overflow-hidden space-y-5">
            
            {/* Ambient Background Glow */}
            <div className={`absolute -top-20 -right-20 w-72 h-72 rounded-full bg-gradient-to-br ${currentTheme.glow} blur-3xl pointer-events-none -z-0`} />

            {/* TOP BAR: MODE SWITCHER & SETTINGS */}
            <div className="flex items-center justify-between gap-2.5 relative z-10 flex-wrap">
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/90 rounded-xl border border-slate-200/70 dark:border-slate-700/80">
                <button
                  onClick={() => setTimerMode('focus')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    mode === 'focus' ? currentTheme.activeTab : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Focus ({settings.focusDuration}m)
                </button>
                <button
                  onClick={() => setTimerMode('short_break')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    mode === 'short_break' ? modeConfigs.short_break.activeTab : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Short Break ({settings.shortBreakDuration}m)
                </button>
                <button
                  onClick={() => setTimerMode('long_break')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    mode === 'long_break' ? modeConfigs.long_break.activeTab : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Long Break ({settings.longBreakDuration}m)
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={toggleAmbientSound}
                  className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    ambientSound 
                      ? 'bg-indigo-50 dark:bg-indigo-950/70 border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300' 
                      : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                  title="Calming background noise to block room distractions"
                >
                  {ambientSound ? <Volume2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> : <VolumeX className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">Focus Sound</span>
                </button>

                <button
                  onClick={() => {
                    setTempSettings(settings);
                    setShowSettingsModal(true);
                  }}
                  className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  title="Change timer lengths"
                >
                  <Settings2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* CIRCULAR PROGRESS DISPLAY */}
            <div className="flex flex-col items-center justify-center py-3 relative z-10">
              <div className="relative w-56 h-56 sm:w-64 sm:h-64 flex items-center justify-center">
                
                {/* SVG Progress Ring */}
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 220 220">
                  {/* Subtle Dark Track */}
                  <circle
                    cx="110"
                    cy="110"
                    r={radius}
                    className="stroke-slate-200 dark:stroke-slate-800"
                    strokeWidth="8"
                    fill="transparent"
                  />
                  {/* Vibrant Progress Ring */}
                  <circle
                    cx="110"
                    cy="110"
                    r={radius}
                    className={`${currentTheme.ring} transition-all duration-300 ease-linear`}
                    strokeWidth="9"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>

                {/* Center Content */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border mb-1 ${currentTheme.badge}`}>
                    {currentTheme.title}
                  </span>
                  <div className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight font-mono select-none">
                    {timeFormatted}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 mt-0.5">
                    {isRunning ? 'Timer Running' : (activeDbSession ? 'Paused' : `Goal: ${getPlannedSeconds() / 60}m`)}
                  </div>
                  {activeDbSession && (
                    <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold border border-emerald-200 dark:border-emerald-800">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Session In Progress
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* CONTROLS */}
            <div className="flex items-center justify-center gap-3 relative z-10">
              {!isRunning ? (
                activeDbSession ? (
                  <button
                    onClick={handleResume}
                    className={`px-7 py-2.5 rounded-xl font-bold text-xs shadow-md flex items-center gap-2 transition-all cursor-pointer active:scale-98 ${currentTheme.startBtn}`}
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Resume Study</span>
                  </button>
                ) : (
                  <button
                    onClick={handleStart}
                    className={`px-7 py-2.5 rounded-xl font-bold text-xs shadow-md flex items-center gap-2 transition-all cursor-pointer active:scale-98 ${currentTheme.startBtn}`}
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Start {mode === 'focus' ? 'Focus Session' : 'Break'}</span>
                  </button>
                )
              ) : (
                <button
                  onClick={handlePause}
                  className="px-7 py-2.5 rounded-xl font-bold text-xs bg-amber-500 hover:bg-amber-600 text-white shadow-md shadow-amber-500/25 flex items-center gap-2 transition-all cursor-pointer active:scale-98"
                >
                  <Pause className="w-3.5 h-3.5 fill-white" />
                  <span>Pause Timer</span>
                </button>
              )}

              <button
                onClick={handleReset}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                title="Stop or reset timer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {/* QUICK DISTRACTION TRACKER */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2 relative z-10">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
                    <span>Quick Distraction Tracker</span>
                  </span>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500">
                    Got distracted? Tap what happened to stay mindful.
                  </p>
                </div>
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                  {distractions.length} distraction(s) logged
                </span>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {distractionCategories.map(cat => (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => addQuickDistraction(cat.key, cat.label)}
                    className="px-2.5 py-1 bg-slate-50 dark:bg-slate-800/80 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-600 dark:text-slate-300 hover:text-rose-700 dark:hover:text-rose-400 border border-slate-200 dark:border-slate-700 hover:border-rose-200 dark:hover:border-rose-800 rounded-lg text-[11px] font-medium transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <span>{cat.label}</span>
                    <Plus className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                  </button>
                ))}
              </div>

              {distractions.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                  {distractions.map((d, i) => (
                    <span 
                      key={i} 
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-semibold bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800"
                    >
                      <span>{d.note} ({d.time})</span>
                      <X className="w-3 h-3 cursor-pointer hover:text-rose-900 dark:hover:text-rose-100" onClick={() => removeDistraction(i)} />
                    </span>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* SIDEBAR: SUBJECT, TASK & STUDY DATE (4 COLS) */}
          <div className="lg:col-span-4 space-y-4">
            
            {/* SUBJECT & TASK SELECTOR CARD */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3.5">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Choose What to Study</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Pick your subject or task so your study minutes are saved directly to your progress.
                </p>
              </div>

              {mode !== 'focus' ? (
                <div className="p-3.5 bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/80 rounded-xl text-xs text-emerald-800 dark:text-emerald-300 space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <Coffee className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Break Time! ☕</span>
                  </div>
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                    Step away from the screen, stretch, or grab water. Breaks are recorded in your history, but won't count as study hours.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Study Date (Strictly prevents selecting previous dates) */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <CalendarDays className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                        <span>Study Date</span>
                      </label>
                      <span className="text-[10px] text-slate-400 font-medium">No past dates allowed</span>
                    </div>

                    <div className="relative">
                      <input
                        type="date"
                        min={todayStr}
                        value={sessionDate}
                        disabled={isRunning}
                        onChange={(e) => handleSessionDateChange(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all disabled:opacity-60 cursor-pointer [color-scheme:light] dark:[color-scheme:dark]"
                      />
                    </div>

                    {/* Quick Pick Pills */}
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <button
                        type="button"
                        disabled={isRunning}
                        onClick={() => handleSessionDateChange(todayStr)}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                          sessionDate === todayStr 
                            ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-800' 
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        Today
                      </button>
                      <button
                        type="button"
                        disabled={isRunning}
                        onClick={() => {
                          const tomorrow = new Date();
                          tomorrow.setDate(tomorrow.getDate() + 1);
                          handleSessionDateChange(getLocalDateStr(tomorrow));
                        }}
                        className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                      >
                        Tomorrow
                      </button>
                    </div>

                    {dateNotice && (
                      <p className="text-[10px] text-rose-500 font-semibold mt-1">
                        {dateNotice}
                      </p>
                    )}
                  </div>

                  {/* Subject Selection */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                      Subject / Course
                    </label>
                    <select
                      value={subjectId}
                      disabled={isRunning}
                      onChange={(e) => {
                        setSubjectId(e.target.value);
                        setTaskId('');
                      }}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all disabled:opacity-60 cursor-pointer"
                    >
                      <option value="">General Study (No Subject)</option>
                      {subjects.map(s => (
                        <option key={s.id} value={s.id}>
                          {s.code ? `${s.code} - ${s.name}` : s.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Linked Task Selection */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Linked Task (Optional)
                      </label>
                      {tasksLoading && <span className="text-[10px] text-indigo-500 font-semibold animate-pulse">Loading...</span>}
                    </div>
                    <select
                      value={taskId}
                      disabled={isRunning}
                      onChange={(e) => setTaskId(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all disabled:opacity-60 cursor-pointer"
                    >
                      <option value="">No linked task</option>
                      {filteredTasks.map(t => (
                        <option key={t.id} value={t.id}>
                          {t.title} {t.priority ? `[${t.priority.toUpperCase()}]` : ''}
                        </option>
                      ))}
                    </select>
                    {subjectId && filteredTasks.length === 0 && (
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                        No pending tasks for this subject. A task is not required to start focus!
                      </p>
                    )}
                  </div>

                  {/* Linked Task Preview Card */}
                  {taskId && (
                    <div className="p-2.5 bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 rounded-xl space-y-1">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-500 dark:text-indigo-400">
                        Active Linked Task
                      </div>
                      {(() => {
                        const activeTaskObj = userTasks.find(t => String(t.id) === String(taskId));
                        if (!activeTaskObj) return null;
                        return (
                          <div>
                            <div className="text-xs font-bold text-slate-800 dark:text-slate-200">{activeTaskObj.title}</div>
                            {activeTaskObj.due_date && (
                              <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                                <Calendar className="w-3 h-3 text-slate-400" />
                                <span>Due: {activeTaskObj.due_date}</span>
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* WHY THIS WORKS (FOCUS TIPS) */}
            <div className="bg-indigo-50/80 dark:bg-slate-900/95 rounded-2xl p-4 sm:p-5 border border-indigo-200/80 dark:border-slate-800 shadow-xs space-y-2.5">
              <div className="flex items-center gap-2 text-indigo-900 dark:text-indigo-300 font-bold text-xs">
                <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Why This Works (Study Tips)</span>
              </div>
              <ul className="text-[11px] text-slate-700 dark:text-slate-200 space-y-2 list-disc pl-4 leading-relaxed font-medium">
                <li>
                  <strong className="text-slate-900 dark:text-white">25-minute study sprints</strong> keep your mind alert and prevent burnout.
                </li>
                <li>
                  Taking <strong className="text-slate-900 dark:text-white">5-minute breaks</strong> helps your brain recharge and retain what you studied.
                </li>
                <li>
                  Every completed study session directly increases your daily streak and course completion!
                </li>
              </ul>
            </div>

          </div>

        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: FOCUS DASHBOARD */}
      {/* ============================================================== */}
      {activeTab === 'dashboard' && (
        <div className="space-y-5">
          
          {dashboardLoading && !dashboardData ? (
            <div className="p-12 text-center text-slate-400 font-medium">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-indigo-600 dark:text-indigo-400 mb-2" />
              Loading real-time focus analytics...
            </div>
          ) : (
            <>
              {/* TOP 5 METRIC CARDS */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
                
                {/* 1. Today Focus Time */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center justify-between">
                    <span>Today's Study Time</span>
                    <Clock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div className="text-2xl font-black text-slate-900 dark:text-white">
                    {dashboardData?.today_focus_minutes || 0} <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">mins</span>
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    {((dashboardData?.today_focus_minutes || 0) / 60).toFixed(1)} hrs total
                  </div>
                </div>

                {/* 2. Week Focus Time */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center justify-between">
                    <span>This Week's Study Time</span>
                    <Calendar className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div className="text-2xl font-black text-slate-900 dark:text-white">
                    {dashboardData?.week_focus_minutes || 0} <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">mins</span>
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    {((dashboardData?.week_focus_minutes || 0) / 60).toFixed(1)} hrs logged
                  </div>
                </div>

                {/* 3. Completed Sessions */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center justify-between">
                    <span>Sessions Finished</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div className="text-2xl font-black text-slate-900 dark:text-white">
                    {dashboardData?.completed_sessions || 0}
                  </div>
                  <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                    Completed
                  </div>
                </div>

                {/* 4. Active Streak */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center justify-between">
                    <span>Day Streak</span>
                    <Flame className="w-3.5 h-3.5 text-amber-500" />
                  </div>
                  <div className="text-2xl font-black text-slate-900 dark:text-white">
                    {dashboardData?.current_streak || 0} <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">days</span>
                  </div>
                  <div className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">
                    Keep It Going!
                  </div>
                </div>

                {/* 5. Avg Session Duration */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center justify-between">
                    <span>Average Session</span>
                    <Award className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div className="text-2xl font-black text-slate-900 dark:text-white">
                    {dashboardData?.avg_duration || 0} <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">mins</span>
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    Per focus block
                  </div>
                </div>

              </div>

              {/* 7-DAY VISUAL ACTIVITY CHART & SUBJECT BREAKDOWN */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                
                {/* 7-Day Visual Bar Chart (8 COLS) */}
                <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
                  <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      <span>Study Time Over Last 7 Days</span>
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Total minutes studied each day this week</p>
                  </div>

                  {/* Chart Bars */}
                  {(() => {
                    const days = dashboardData?.daily_activity || [];
                    const maxMins = Math.max(...days.map(d => d.focus_minutes), 60);

                    return (
                      <div className="pt-3">
                        <div className="h-40 flex items-end justify-between gap-2 sm:gap-4 px-2">
                          {days.map((d, idx) => {
                            const barHeight = Math.max(8, (d.focus_minutes / maxMins) * 100);
                            return (
                              <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                                <div className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                  {d.focus_minutes}m
                                </div>
                                <div 
                                  className={`w-full max-w-[40px] rounded-t-xl transition-all duration-300 ${
                                    d.focus_minutes > 0 
                                      ? 'bg-indigo-600 dark:bg-indigo-500 group-hover:bg-indigo-500 dark:group-hover:bg-indigo-400' 
                                      : 'bg-slate-100 dark:bg-slate-800'
                                  }`}
                                  style={{ height: `${barHeight}%` }}
                                  title={`${d.day_label} (${d.date}): ${d.focus_minutes} mins, ${d.sessions_count} sessions`}
                                />
                                <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 mt-1">
                                  {d.day_label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Subject-Wise Focus Distribution (4 COLS) */}
                <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
                  <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      <span>Study Time by Subject</span>
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">See which subjects you studied the most</p>
                  </div>

                  <div className="space-y-3 max-h-52 overflow-y-auto pr-1">
                    {(!dashboardData?.subject_breakdown || dashboardData.subject_breakdown.length === 0) ? (
                      <div className="p-6 text-center text-xs text-slate-400 dark:text-slate-500">
                        No subject-specific sessions logged yet.
                      </div>
                    ) : (
                      dashboardData.subject_breakdown.map((sb, idx) => {
                        const totalAllMins = dashboardData.subject_breakdown.reduce((acc, curr) => acc + curr.total_minutes, 0);
                        const pct = totalAllMins > 0 ? Math.round((sb.total_minutes / totalAllMins) * 100) : 0;
                        return (
                          <div key={idx} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 truncate max-w-[170px]">
                                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: sb.color }} />
                                <span className="truncate">{sb.subject_code ? `${sb.subject_code}` : sb.subject_name}</span>
                              </span>
                              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                {sb.total_minutes}m ({pct}%)
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all duration-300"
                                style={{ width: `${pct}%`, backgroundColor: sb.color }}
                              />
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

              </div>

              {/* RECENT STUDY SESSIONS TABLE */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
                <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <History className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span>Recent Study Sessions</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Latest recorded study sessions and breaks</p>
                </div>

                {(!dashboardData?.recent_sessions || dashboardData.recent_sessions.length === 0) ? (
                  <div className="p-8 text-center text-xs text-slate-400 dark:text-slate-500">
                    No focus sessions recorded yet. Start your first sprint in the Focus Timer!
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                          <th className="py-2.5 px-3">Date & Time</th>
                          <th className="py-2.5 px-3">Type</th>
                          <th className="py-2.5 px-3">Subject</th>
                          <th className="py-2.5 px-3">Linked Task</th>
                          <th className="py-2.5 px-3">Duration</th>
                          <th className="py-2.5 px-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 dark:divide-slate-800 font-medium">
                        {dashboardData.recent_sessions.map((s) => (
                          <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/60 transition-colors">
                            <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">
                              {s.start_time ? new Date(s.start_time).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'}
                            </td>
                            <td className="py-2.5 px-3">
                              <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                s.session_type === 'focus' 
                                  ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300' 
                                  : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                              }`}>
                                {s.session_type_display || s.session_type}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-200">
                              {s.subject_name || (s.session_type === 'focus' ? 'General Focus' : 'Break')}
                            </td>
                            <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 truncate max-w-[160px]">
                              {s.task_title || '—'}
                            </td>
                            <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300 font-mono">
                              {s.actual_duration || s.planned_duration}m
                            </td>
                            <td className="py-2.5 px-3">
                              <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                s.status === 'completed' 
                                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800' 
                                  : (s.status === 'interrupted' 
                                      ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800' 
                                      : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800')
                              }`}>
                                {s.status_display || s.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 3: STUDY SESSION HISTORY */}
      {/* ============================================================== */}
      {activeTab === 'history' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-5">
          
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <History className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Study Session History</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">View and filter your past study sessions and breaks.</p>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Total Recorded: <strong className="text-slate-800 dark:text-slate-200">{historyData.total_count}</strong> sessions
            </div>
          </div>

          {/* QUICK DATE FILTER PILLS */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mr-1 flex items-center gap-1">
              <CalendarDays className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Quick Dates:</span>
            </span>
            {[
              { id: 'all', label: 'All Time' },
              { id: 'today', label: 'Today' },
              { id: 'yesterday', label: 'Yesterday' },
              { id: 'week', label: 'Last 7 Days' },
              { id: 'month', label: 'This Month' },
            ].map(preset => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleHistoryPreset(preset.id)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  historyPreset === preset.id
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* FILTER TOOLBAR */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/70 dark:border-slate-700">
            
            {/* From Date (Cannot select future date) */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  From Date
                </label>
                <span className="text-[9px] text-slate-400 font-medium">Up to Today</span>
              </div>
              <input
                type="date"
                max={todayStr}
                value={historyFilters.start_date}
                onChange={(e) => {
                  let val = e.target.value;
                  if (val && val > todayStr) val = todayStr;
                  setHistoryPreset('custom');
                  const updated = { ...historyFilters, start_date: val, page: 1 };
                  setHistoryFilters(updated);
                  fetchHistory(updated);
                }}
                className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-lg text-xs [color-scheme:light] dark:[color-scheme:dark]"
              />
            </div>

            {/* To Date (Cannot select future date & cannot be earlier than From Date) */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  To Date
                </label>
                <span className="text-[9px] text-slate-400 font-medium">Up to Today</span>
              </div>
              <input
                type="date"
                max={todayStr}
                min={historyFilters.start_date || undefined}
                value={historyFilters.end_date}
                onChange={(e) => {
                  let val = e.target.value;
                  if (val && val > todayStr) val = todayStr;
                  if (historyFilters.start_date && val && val < historyFilters.start_date) {
                    val = historyFilters.start_date;
                  }
                  setHistoryPreset('custom');
                  const updated = { ...historyFilters, end_date: val, page: 1 };
                  setHistoryFilters(updated);
                  fetchHistory(updated);
                }}
                className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-lg text-xs [color-scheme:light] dark:[color-scheme:dark]"
              />
            </div>

            {/* Subject Filter */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Subject
              </label>
              <select
                value={historyFilters.subject_id}
                onChange={(e) => {
                  const updated = { ...historyFilters, subject_id: e.target.value, page: 1 };
                  setHistoryFilters(updated);
                  fetchHistory(updated);
                }}
                className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-lg text-xs cursor-pointer"
              >
                <option value="">All Subjects</option>
                {subjects.map(s => (
                  <option key={s.id} value={s.id}>{s.code ? `${s.code} - ${s.name}` : s.name}</option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Status
              </label>
              <select
                value={historyFilters.status}
                onChange={(e) => {
                  const updated = { ...historyFilters, status: e.target.value, page: 1 };
                  setHistoryFilters(updated);
                  fetchHistory(updated);
                }}
                className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-lg text-xs cursor-pointer"
              >
                <option value="all">All Statuses</option>
                <option value="completed">Completed</option>
                <option value="interrupted">Ended Early (Saved)</option>
                <option value="abandoned">Discarded</option>
              </select>
            </div>

            {/* Session Type Filter */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Session Type
              </label>
              <select
                value={historyFilters.session_type}
                onChange={(e) => {
                  const updated = { ...historyFilters, session_type: e.target.value, page: 1 };
                  setHistoryFilters(updated);
                  fetchHistory(updated);
                }}
                className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-lg text-xs cursor-pointer"
              >
                <option value="all">All Types</option>
                <option value="focus">Focus Sessions</option>
                <option value="short_break">Short Break</option>
                <option value="long_break">Long Break</option>
              </select>
            </div>

          </div>

          {/* TABLE */}
          {historyLoading ? (
            <div className="py-12 text-center text-slate-400 dark:text-slate-500">
              <RefreshCw className="w-5 h-5 animate-spin mx-auto text-indigo-600 dark:text-indigo-400 mb-1.5" />
              Loading history records...
            </div>
          ) : historyData.results.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400 dark:text-slate-500">
              No study sessions match your filter criteria.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider bg-slate-50/50 dark:bg-slate-800/50">
                    <th className="py-3 px-3">Date</th>
                    <th className="py-3 px-3">Type</th>
                    <th className="py-3 px-3">Subject</th>
                    <th className="py-3 px-3">Linked Task</th>
                    <th className="py-3 px-3">Planned</th>
                    <th className="py-3 px-3">Actual</th>
                    <th className="py-3 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                  {historyData.results.map(s => (
                    <tr key={s.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/60 transition-colors">
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-400">
                        {s.start_time ? new Date(s.start_time).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'}
                      </td>
                      <td className="py-3 px-3">
                        <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          s.session_type === 'focus' 
                            ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300' 
                            : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        }`}>
                          {s.session_type_display || s.session_type}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-800 dark:text-slate-200">
                        {s.subject_name || (s.session_type === 'focus' ? 'General Focus' : 'Break')}
                      </td>
                      <td className="py-3 px-3 text-slate-500 dark:text-slate-400 truncate max-w-[180px]">
                        {s.task_title || '—'}
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-500 dark:text-slate-400">
                        {s.planned_duration}m
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-slate-800 dark:text-slate-200">
                        {s.actual_duration || 0}m
                      </td>
                      <td className="py-3 px-3">
                        <span className={`inline-block px-2.5 py-0.5 rounded-md text-[10px] font-bold ${
                          s.status === 'completed' 
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800' 
                            : (s.status === 'interrupted' 
                                ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800' 
                                : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800')
                        }`}>
                          {s.status === 'interrupted' ? 'Ended Early' : (s.status_display || s.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* PAGINATION CONTROLS */}
          {historyData.total_pages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3 text-xs">
              <span className="text-slate-500 dark:text-slate-400">
                Page {historyData.page} of {historyData.total_pages} ({historyData.total_count} total records)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  disabled={historyData.page <= 1}
                  onClick={() => {
                    const updated = { ...historyFilters, page: historyData.page - 1 };
                    setHistoryFilters(updated);
                    fetchHistory(updated);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  disabled={historyData.page >= historyData.total_pages}
                  onClick={() => {
                    const updated = { ...historyFilters, page: historyData.page + 1 };
                    setHistoryFilters(updated);
                    fetchHistory(updated);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: CUSTOM TIMER DURATION SETTINGS */}
      {/* ============================================================== */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Timer Duration Settings</span>
              </h3>
              <button onClick={() => setShowSettingsModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Focus Duration (1 - 180 mins)
                </label>
                <input
                  type="number"
                  min="1"
                  max="180"
                  value={tempSettings.focusDuration}
                  onChange={(e) => setTempSettings({ ...tempSettings, focusDuration: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Short Break Duration (1 - 60 mins)
                </label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={tempSettings.shortBreakDuration}
                  onChange={(e) => setTempSettings({ ...tempSettings, shortBreakDuration: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Long Break Duration (1 - 90 mins)
                </label>
                <input
                  type="number"
                  min="1"
                  max="90"
                  value={tempSettings.longBreakDuration}
                  onChange={(e) => setTempSettings({ ...tempSettings, longBreakDuration: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-800 dark:text-slate-200">Auto-start Next Session</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">Automatically starts the next timer when finished</div>
                </div>
                <input
                  type="checkbox"
                  checked={tempSettings.autoStartNext}
                  onChange={(e) => setTempSettings({ ...tempSettings, autoStartNext: e.target.checked })}
                  className="w-4 h-4 text-indigo-600 rounded-sm cursor-pointer"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                onClick={() => setShowSettingsModal(false)}
                className="px-3.5 py-2 rounded-xl text-slate-600 dark:text-slate-400 font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveSettings}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors"
              >
                Save Settings
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: EARLY STOP (SAVE PARTIAL VS DISCARD) */}
      {/* ============================================================== */}
      {showStopModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Leave Session Early?</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Your timer hasn't finished yet.</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              How would you like to save this study session?
            </p>

            <div className="space-y-2 pt-1">
              <button
                onClick={() => handleConfirmStop('interrupted')}
                className="w-full py-2.5 px-3 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 rounded-xl text-xs font-bold text-left transition-colors flex items-center justify-between cursor-pointer"
              >
                <div>
                  <div>Save Time Studied</div>
                  <div className="text-[10px] text-amber-600 dark:text-amber-400 font-normal">Saves the minutes you completed to your study records</div>
                </div>
                <ChevronRight className="w-4 h-4 text-amber-500" />
              </button>

              <button
                onClick={() => handleConfirmStop('abandoned')}
                className="w-full py-2.5 px-3 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 rounded-xl text-xs font-bold text-left transition-colors flex items-center justify-between cursor-pointer"
              >
                <div>
                  <div>Discard Session</div>
                  <div className="text-[10px] text-rose-600 dark:text-rose-400 font-normal">Don't save this session and reset the timer</div>
                </div>
                <ChevronRight className="w-4 h-4 text-rose-500" />
              </button>
            </div>

            <div className="pt-2 text-center">
              <button
                onClick={() => setShowStopModal(false)}
                className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white font-semibold cursor-pointer"
              >
                Keep Studying (Resume)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: SESSION COMPLETED CELEBRATION */}
      {/* ============================================================== */}
      {showCompletedModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-sm w-full p-6 sm:p-7 shadow-2xl border border-slate-200 dark:border-slate-800 text-center space-y-4 animate-modal-pop">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                {mode === 'focus' ? 'Great Job! Session Complete! 🎉' : 'Break Finished! ☕'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {mode === 'focus' 
                  ? 'You stayed focused for the full session! Your study streak has been updated.' 
                  : 'Break time is over. Ready to dive back into deep work?'}
              </p>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-100 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <div>Session Type: <strong className="text-slate-900 dark:text-white capitalize">{mode.replace('_', ' ')}</strong></div>
              <div>Duration: <strong className="text-slate-900 dark:text-white">{getPlannedSeconds() / 60} minutes</strong></div>
              {completedSessionInfo?.subject_name && (
                <div>Subject: <strong className="text-slate-900 dark:text-white">{completedSessionInfo.subject_name}</strong></div>
              )}
            </div>

            <button
              onClick={() => {
                setShowCompletedModal(false);
                setCompletedSessionInfo(null);
                if (mode === 'focus') {
                  setTimerMode('short_break');
                } else {
                  setTimerMode('focus');
                }
              }}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-600/30 transition-colors cursor-pointer"
            >
              {mode === 'focus' ? 'Take a 5m Break' : 'Start Next Study Session'}
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
