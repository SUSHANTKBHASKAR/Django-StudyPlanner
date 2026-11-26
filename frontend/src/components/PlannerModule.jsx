import React, { useState, useEffect } from 'react';
import { 
  Calendar, Sparkles, RefreshCw, CheckCircle2, Play, AlertCircle, 
  ChevronLeft, ChevronRight, Plus, Trash2, Edit3, Clock, 
  BookOpen, Check, X, ShieldCheck, Info, CalendarDays, 
  ArrowRight, Flame, Target, Compass, Lock, Bot, ChevronDown, CheckCheck
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import api from '../api';

// Helper: Convert 24h time string (e.g. "09:00:00" or "14:30") to friendly 12h format (e.g. "9:00 AM")
function formatFriendlyTime(timeStr) {
  if (!timeStr) return '';
  try {
    const [hStr, mStr] = timeStr.split(':');
    let h = parseInt(hStr, 10);
    const m = mStr || '00';
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    h = h ? h : 12;
    return `${h}:${m} ${ampm}`;
  } catch (e) {
    return timeStr.substring(0, 5);
  }
}

// Helper: Format friendly time range e.g. "9:00 AM – 11:00 AM"
function formatTimeRange(start, end) {
  if (!start || !end) return '';
  return `${formatFriendlyTime(start)} – ${formatFriendlyTime(end)}`;
}

// Helper: Compact time range for calendar grid to prevent text wrapping (e.g. "8:30 - 10:30 AM")
function formatCompactTimeRange(start, end) {
  if (!start || !end) return '';
  try {
    const parse = (t) => {
      const [h, m] = t.split(':');
      let hr = parseInt(h, 10);
      const ampm = hr >= 12 ? 'PM' : 'AM';
      hr = hr % 12 || 12;
      return { hr, m: m || '00', ampm };
    };
    const s = parse(start);
    const e = parse(end);
    if (s.ampm === e.ampm) {
      return `${s.hr}:${s.m} - ${e.hr}:${e.m} ${e.ampm}`;
    }
    return `${s.hr}:${s.m} ${s.ampm} - ${e.hr}:${e.m} ${e.ampm}`;
  } catch (e) {
    return `${start.substring(0, 5)} - ${end.substring(0, 5)}`;
  }
}

// Helper: Get today's local date string in YYYY-MM-DD format (prevents past date selection)
function getTodayDateStr() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Helper: Get current local time string in HH:MM format
function getNowTimeStr() {
  const d = new Date();
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

// Helper: Calculate week offset of a given date (YYYY-MM-DD) relative to the current week
function getWeekOffsetForDate(dateStr) {
  if (!dateStr) return 0;
  try {
    const parts = dateStr.split('-');
    if (parts.length !== 3) return 0;
    const target = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    const now = new Date();

    // Monday of target week (Sunday = 0, Monday = 1, etc.)
    const targetDay = target.getDay();
    const targetDiffToMonday = (targetDay === 0 ? -6 : 1) - targetDay;
    const targetMonday = new Date(target);
    targetMonday.setDate(target.getDate() + targetDiffToMonday);
    targetMonday.setHours(0, 0, 0, 0);

    // Monday of current week
    const nowDay = now.getDay();
    const nowDiffToMonday = (nowDay === 0 ? -6 : 1) - nowDay;
    const currentMonday = new Date(now);
    currentMonday.setDate(now.getDate() + nowDiffToMonday);
    currentMonday.setHours(0, 0, 0, 0);

    const msPerWeek = 7 * 24 * 60 * 60 * 1000;
    return Math.round((targetMonday.getTime() - currentMonday.getTime()) / msPerWeek);
  } catch (e) {
    return 0;
  }
}

// Helper: Calculate duration in minutes between two HH:MM strings
function calculateDurationMinutes(start, end) {
  if (!start || !end) return 0;
  try {
    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);
    return Math.max(0, (eh * 60 + em) - (sh * 60 + sm));
  } catch (e) {
    return 0;
  }
}

// Helper: Friendly activity names and styles
function getActivityInfo(type) {
  switch (type) {
    case 'deep_work':
      return { 
        label: 'Focus Study', 
        bg: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-800/80' 
      };
    case 'revision':
      return { 
        label: 'Quick Revision', 
        bg: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/80' 
      };
    case 'practice':
      return { 
        label: 'Practice & Quiz', 
        bg: 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200/80 dark:border-purple-800/80' 
      };
    case 'catch_up':
      return { 
        label: 'Catch-up Time', 
        bg: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/80' 
      };
    default:
      return { 
        label: 'Study Session', 
        bg: 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700' 
      };
  }
}

export default function PlannerModule({ timetableData, subjects = [], onRefresh, onLaunchFocus }) {
  const { isDark } = useTheme();

  // Navigation & View state
  const [weekOffset, setWeekOffset] = useState(0);
  const [viewMode, setViewMode] = useState('week'); // 'week' | 'day'
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [activeDayFilter, setActiveDayFilter] = useState('all'); // 'all' | 0 | 1 | 2 | 3 | 4 | 5 | 6

  // Timetable data state
  const [currentData, setCurrentData] = useState(timetableData || null);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [notification, setNotification] = useState(null);

  // Expanded explanations toggle on cards (slot ID -> boolean)
  const [expandedRationale, setExpandedRationale] = useState({});

  // Available subjects fallback
  const [availableSubjects, setAvailableSubjects] = useState(subjects || []);

  // AI Timetable Preview Modal state
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [generatingPreview, setGeneratingPreview] = useState(false);
  const [applyingTimetable, setApplyingTimetable] = useState(false);

  // Add / Edit Session Modal state
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [sessionForm, setSessionForm] = useState({
    subject: '',
    topic: '',
    date: '',
    day_of_week: 0,
    start_time: '09:00',
    end_time: '11:00',
    session_type: 'deep_work',
    priority_score: 3,
    ai_rationale: '',
    status: 'scheduled'
  });
  const [formError, setFormError] = useState(null);

  // Reschedule Modal state (Explicit Rescheduling Feature)
  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false);
  const [reschedulingSlot, setReschedulingSlot] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState(getTodayDateStr());
  const [rescheduleStartTime, setRescheduleStartTime] = useState('09:00');
  const [rescheduleEndTime, setRescheduleEndTime] = useState('10:30');
  const [rescheduleSubmitting, setRescheduleSubmitting] = useState(false);
  const [rescheduleError, setRescheduleError] = useState(null);

  // Rescheduled Topics Manager Panel state
  const [showRescheduledPanel, setShowRescheduledPanel] = useState(false);
  const [highlightedSlotId, setHighlightedSlotId] = useState(null);
  const [rescheduledFilter, setRescheduledFilter] = useState('all'); // 'all' | 'ai' | 'manual'

  // Load subjects if not passed
  useEffect(() => {
    if ((!subjects || subjects.length === 0) && availableSubjects.length === 0) {
      api.get('/curriculum/subjects/')
        .then(res => setAvailableSubjects(res.data || []))
        .catch(err => console.error("Error fetching subjects:", err));
    } else if (subjects && subjects.length > 0) {
      setAvailableSubjects(subjects);
    }
  }, [subjects]);

  // Sync initial timetableData if weekOffset is 0
  useEffect(() => {
    if (weekOffset === 0 && timetableData) {
      setCurrentData(timetableData);
      const todayIdx = timetableData.days_data?.findIndex(d => d.is_today);
      if (todayIdx !== -1 && todayIdx !== undefined) {
        setSelectedDayIndex(todayIdx);
      }
    }
  }, [timetableData]);

  // Fetch timetable whenever weekOffset changes
  const fetchWeekData = async (offset = weekOffset) => {
    setLoading(true);
    try {
      const res = await api.get(`/planner/timetable/?week_offset=${offset}`);
      setCurrentData(res.data);
      const todayIdx = res.data.days_data?.findIndex(d => d.is_today);
      if (todayIdx !== -1 && todayIdx !== undefined) {
        setSelectedDayIndex(todayIdx);
      } else {
        setSelectedDayIndex(0);
      }
    } catch (err) {
      console.error("Error fetching week timetable:", err);
      showNotification('error', 'Could not load timetable for this week.');
    } finally {
      setLoading(false);
    }
  };

  const handlePrevWeek = () => {
    const newOffset = weekOffset - 1;
    setWeekOffset(newOffset);
    fetchWeekData(newOffset);
  };

  const handleNextWeek = () => {
    const newOffset = weekOffset + 1;
    setWeekOffset(newOffset);
    fetchWeekData(newOffset);
  };

  const handleCurrentWeek = () => {
    setWeekOffset(0);
    fetchWeekData(0);
  };

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 6000);
  };

  const toggleCardRationale = (slotId, e) => {
    if (e) e.stopPropagation();
    setExpandedRationale(prev => ({
      ...prev,
      [slotId]: !prev[slotId]
    }));
  };

  // --- AI GENERATE TIMETABLE PREVIEW ---
  const handleOpenAiGenerate = async () => {
    setGeneratingPreview(true);
    setPreviewData(null);
    setPreviewModalOpen(true);

    try {
      const res = await api.post('/planner/generate-ai-preview/', { week_offset: weekOffset });
      setPreviewData(res.data);
    } catch (err) {
      console.error("Error generating AI preview:", err);
      showNotification('error', err.response?.data?.error || 'Failed to generate timetable preview.');
      setPreviewModalOpen(false);
    } finally {
      setGeneratingPreview(false);
    }
  };

  // --- CONFIRM & APPLY AI TIMETABLE ---
  const handleConfirmApplyTimetable = async () => {
    if (!previewData || !previewData.proposed_slots) return;
    setApplyingTimetable(true);

    try {
      const res = await api.post('/planner/apply-ai-timetable/', {
        week_offset: weekOffset,
        slots: previewData.proposed_slots,
      });

      showNotification('success', res.data.message || 'Your study timetable has been updated successfully!');
      setPreviewModalOpen(false);
      setPreviewData(null);
      await fetchWeekData(weekOffset);
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error("Error applying timetable:", err);
      alert(err.response?.data?.error || "Error saving schedule.");
    } finally {
      setApplyingTimetable(false);
    }
  };

  // --- RESCHEDULE MISSED SESSIONS (AI ADVISOR) ---
  const handleRescheduleMissed = async () => {
    setActionLoading(true);
    try {
      const res = await api.post('/planner/reschedule-missed/', { week_offset: weekOffset });
      const items = res.data.rescheduled_items || [];
      let msg = res.data.message || 'Missed sessions rearranged into open slots.';
      if (items.length > 0) {
        const itemSummaries = items.slice(0, 2).map(it => `${it.subject} on ${it.new_date} (${it.new_time})`).join(', ');
        msg = `AI Advisor rescheduled ${items.length} missed topic(s): ${itemSummaries}${items.length > 2 ? ' and more' : ''}. See Rescheduled Topics panel!`;
      }
      showNotification('success', msg);
      setShowRescheduledPanel(true);
      await fetchWeekData(weekOffset);
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error("Error rescheduling missed sessions:", err);
      showNotification('error', 'Could not reschedule missed sessions.');
    } finally {
      setActionLoading(false);
    }
  };

  // --- JUMP DIRECTLY TO RESCHEDULED SLOT IN CALENDAR ---
  const handleJumpToSlot = async (slot) => {
    if (!slot || !slot.date) return;
    const targetOffset = getWeekOffsetForDate(slot.date);
    if (targetOffset !== weekOffset) {
      setWeekOffset(targetOffset);
      await fetchWeekData(targetOffset);
    }
    setHighlightedSlotId(slot.id);

    // Scroll smoothly to slot card if rendered in the timetable grid
    setTimeout(() => {
      const el = document.getElementById(`slot-card-${slot.id}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 200);

    setTimeout(() => {
      setHighlightedSlotId(null);
    }, 4500);
  };

  // --- TOGGLE / UPDATE SESSION STATUS ---
  const handleToggleStatus = async (slotId, e, slot = null) => {
    if (e) e.stopPropagation();
    if (slot && slot.status === 'completed') {
      showNotification('error', 'Completed study sessions are locked and cannot have their status changed.');
      return;
    }
    const todayStr = getTodayDateStr();
    const nowTimeStr = getNowTimeStr();
    const slotStart = (slot?.start_time || '').slice(0, 5);
    const isFutureSession = slot?.date && (
      slot.date > todayStr || 
      (slot.date === todayStr && slotStart && slotStart > nowTimeStr)
    );
    if (isFutureSession) {
      showNotification('error', 'Cannot complete an upcoming study session before its scheduled time.');
      return;
    }
    try {
      await api.post(`/planner/sessions/${slotId}/status/`);
      await fetchWeekData(weekOffset);
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error("Error updating session status:", err);
      showNotification('error', err.response?.data?.error || 'Could not update session status.');
    }
  };

  // --- DIRECT STATUS SELECT DROPDOWN HANDLER ---
  const handleSetStatus = async (slotId, newStatus, slot = null) => {
    if (slot && slot.status === 'completed') {
      showNotification('error', 'Completed sessions are locked and their status cannot be changed.');
      return;
    }
    const todayStr = getTodayDateStr();
    const nowTimeStr = getNowTimeStr();
    const slotStart = (slot?.start_time || '').slice(0, 5);
    const isFutureSession = slot?.date && (
      slot.date > todayStr || 
      (slot.date === todayStr && slotStart && slotStart > nowTimeStr)
    );
    if (isFutureSession && (newStatus === 'completed' || newStatus === 'in_progress')) {
      showNotification('error', 'Cannot mark an upcoming study session as completed or in progress before its scheduled start time.');
      return;
    }
    try {
      await api.post(`/planner/sessions/${slotId}/status/`, { status: newStatus });
      await fetchWeekData(weekOffset);
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error("Error setting session status:", err);
      showNotification('error', err.response?.data?.error || 'Could not update session status.');
    }
  };

  // --- OPEN COMMON RESCHEDULE MODAL ---
  const handleOpenCommonReschedule = (defaultSlot = null) => {
    const eligibleSessions = [];
    (currentData?.days_data || []).forEach(day => {
      (day.slots || []).forEach(s => {
        if (s.status !== 'completed' && s.status !== 'rescheduled') {
          eligibleSessions.push({
            ...s,
            day_label: `${day.day_name}, ${day.formatted_date ? day.formatted_date.split(',')[0] : ''}` 
          });
        }
      });
    });

    if (eligibleSessions.length === 0) {
      showNotification('error', 'No active study sessions available to reschedule. Completed sessions are locked.');
      return;
    }
    const slotToPick = defaultSlot || eligibleSessions[0];
    setReschedulingSlot(slotToPick);

    const todayStr = getTodayDateStr();
    let targetDate = (slotToPick.date && slotToPick.date >= todayStr) ? slotToPick.date : todayStr;
    const currentHour = new Date().getHours();
    if (targetDate === todayStr && currentHour >= 21) {
      const tom = new Date();
      tom.setDate(tom.getDate() + 1);
      const y = tom.getFullYear();
      const m = String(tom.getMonth() + 1).padStart(2, '0');
      const d = String(tom.getDate()).padStart(2, '0');
      targetDate = `${y}-${m}-${d}`;
    }

    setRescheduleDate(targetDate);
    setRescheduleStartTime(slotToPick.start_time ? slotToPick.start_time.substring(0, 5) : '17:00');
    setRescheduleEndTime(slotToPick.end_time ? slotToPick.end_time.substring(0, 5) : '18:30');
    setRescheduleError(null);
    setRescheduleModalOpen(true);
  };

  // --- OPEN ADD SESSION MODAL ---
  const handleOpenAddSession = (defaultDate = null, defaultDayNum = 0) => {
    setEditingSession(null);
    setFormError(null);

    const todayStr = getTodayDateStr();
    let targetDate = defaultDate || currentData?.days_data?.[selectedDayIndex]?.date || todayStr;
    // Prevent defaulting to a past date
    if (targetDate < todayStr) {
      targetDate = todayStr;
    }

    const targetDateObj = new Date(targetDate);
    const computedDayNum = isNaN(targetDateObj.getDay()) ? 0 : (targetDateObj.getDay() + 6) % 7;
    const initialSubject = availableSubjects.length > 0 ? availableSubjects[0].id : '';

    setSessionForm({
      subject: initialSubject,
      topic: '',
      date: targetDate,
      day_of_week: computedDayNum,
      start_time: '09:00',
      end_time: '10:30',
      session_type: 'deep_work',
      priority_score: 3,
      ai_rationale: 'Personal study session.',
      status: 'scheduled'
    });
    setSessionModalOpen(true);
  };

  // --- OPEN EDIT SESSION MODAL (Allows Editing Past, Present & Future; Locks Completed) ---
  const handleOpenEditSession = (slot, e) => {
    if (e) e.stopPropagation();
    if (slot.status === 'completed') {
      showNotification('error', '🔒 This session is already completed and locked. Completed sessions cannot be edited.');
      return;
    }
    setEditingSession(slot);
    setFormError(null);

    const slotDate = slot.date || currentData?.days_data?.[slot.day_of_week]?.date || getTodayDateStr();

    setSessionForm({
      subject: slot.subject,
      topic: slot.topic || '',
      date: slotDate,
      day_of_week: slot.day_of_week,
      start_time: slot.start_time?.substring(0, 5) || '09:00',
      end_time: slot.end_time?.substring(0, 5) || '10:30',
      session_type: slot.session_type || 'deep_work',
      priority_score: slot.priority_score || 3,
      ai_rationale: slot.ai_rationale || '',
      status: slot.status || 'scheduled'
    });
    setSessionModalOpen(true);
  };

  // --- OPEN RESCHEDULE MODAL (Explicit Rescheduling Feature; Locks Completed) ---
  const handleOpenReschedule = (slot, e) => {
    if (e) e.stopPropagation();
    if (slot.status === 'completed') {
      showNotification('error', 'Completed study sessions are locked and cannot be rescheduled.');
      return;
    }
    handleOpenCommonReschedule(slot);
  };
  const handleConfirmReschedule = async (e) => {
    e.preventDefault();
    setRescheduleError(null);

    if (!rescheduleDate) {
      setRescheduleError("Please choose a target date for rescheduling.");
      return;
    }
    const todayStr = getTodayDateStr();
    if (rescheduleDate < todayStr) {
      setRescheduleError("Cannot reschedule to a past date. Please choose today or a future date.");
      return;
    }

    // Validate that chosen start time today has not already passed
    if (rescheduleDate === todayStr) {
      const now = new Date();
      const [sh, sm] = (rescheduleStartTime || '00:00').split(':').map(Number);
      const slotStart = new Date();
      slotStart.setHours(sh, sm, 0, 0);
      if (slotStart <= now) {
        setRescheduleError("The chosen start time today has already passed. Please choose an upcoming time or a future date.");
        return;
      }
    }

    if (rescheduleStartTime >= rescheduleEndTime) {
      setRescheduleError("Start time must be before End time.");
      return;
    }

    setRescheduleSubmitting(true);
    try {
      const res = await api.post(`/planner/sessions/${reschedulingSlot.id}/reschedule/`, {
        date: rescheduleDate,
        start_time: rescheduleStartTime,
        end_time: rescheduleEndTime
      });
      showNotification('success', res.data.message || 'Session rescheduled successfully.');
      setRescheduleModalOpen(false);
      setReschedulingSlot(null);
      await fetchWeekData(weekOffset);
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error("Error rescheduling session:", err);
      setRescheduleError(err.response?.data?.error || "Could not reschedule session. Please check for time conflicts.");
    } finally {
      setRescheduleSubmitting(false);
    }
  };

  // --- DELETE SESSION ---
  const handleDeleteSession = async (slotId, e, slot = null) => {
    if (e) e.stopPropagation();
    if (slot && slot.status === 'completed') {
      showNotification('error', '🔒 Completed study sessions are locked as verified records and cannot be deleted.');
      return;
    }
    if (!window.confirm("Do you want to delete this study session?")) return;

    try {
      await api.delete(`/planner/sessions/${slotId}/delete/`);
      showNotification('success', 'Study session removed.');
      await fetchWeekData(weekOffset);
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error("Error deleting session:", err);
      showNotification('error', err.response?.data?.error || 'Could not delete session.');
    }
  };

  // --- SUBMIT ADD / EDIT SESSION FORM ---
  const handleSaveSession = async (e) => {
    e.preventDefault();
    setFormError(null);

    if (!sessionForm.subject) {
      setFormError("Please choose a subject.");
      return;
    }

    if (!sessionForm.start_time || !sessionForm.end_time) {
      setFormError("Start and End times are required.");
      return;
    }

    if (sessionForm.start_time >= sessionForm.end_time) {
      setFormError("Start time must be earlier than End time.");
      return;
    }

    try {
      if (editingSession) {
        await api.patch(`/planner/sessions/${editingSession.id}/`, sessionForm);
        showNotification('success', 'Session updated successfully.');
      } else {
        await api.post('/planner/sessions/create/', sessionForm);
        showNotification('success', 'Study session added.');
      }
      setSessionModalOpen(false);
      await fetchWeekData(weekOffset);
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error("Error saving session:", err);
      setFormError(err.response?.data?.error || "Could not save session. Please check for time conflicts.");
    }
  };

  // Helper values
  const daysData = currentData?.days_data || [];

  // All uncompleted sessions eligible for rescheduling
  const allReschedulableSessions = [];
  (daysData || []).forEach(day => {
    (day.slots || []).forEach(s => {
      if (s.status !== 'completed' && s.status !== 'rescheduled') {
        allReschedulableSessions.push({
          ...s,
          day_label: `${day.day_name}, ${day.formatted_date ? day.formatted_date.split(',')[0] : ''}` 
        });
      }
    });
  });
  const totalSlots = currentData?.total_slots || 0;
  const completedCount = currentData?.completed_count || 0;
  const missedCount = currentData?.missed_count || 0;
  const inProgressCount = currentData?.in_progress_count || 0;
  const scheduledCount = currentData?.scheduled_count || 0;
  const rescheduledCount = currentData?.rescheduled_count || 0;
  const rescheduledAiCount = currentData?.rescheduled_ai_count || 0;
  const rescheduledManualCount = currentData?.rescheduled_manual_count || 0;
  const allRescheduledSessions = currentData?.all_rescheduled_sessions || [];
  const totalHours = currentData?.total_hours || 0;
  const completedHours = currentData?.completed_hours || 0;
  const completionPercentage = currentData?.completion_percentage || 0;
  const weekInfo = currentData?.week_info || {};
  const studentProfile = currentData?.student_profile || {};
  const todayStr = getTodayDateStr();

  // Strictly filter for UPCOMING rescheduled sessions (never past dates)
  // and deduplicate by topic so no duplicate topics are ever displayed!
  const visibleRescheduledSessions = [];
  const seenTopicKeys = new Set();
  (allRescheduledSessions || []).forEach((resSlot) => {
    // 1. Strictly exclude dates that have already passed
    if (!resSlot.date || resSlot.date < todayStr) return;

    // 2. Strictly exclude duplicate topics
    const topicKey = resSlot.topic ? `topic-${resSlot.topic}` : `slot-${resSlot.id}`;
    if (!seenTopicKeys.has(topicKey)) {
      seenTopicKeys.add(topicKey);
      visibleRescheduledSessions.push(resSlot);
    }
  });

  const visibleAiCount = visibleRescheduledSessions.filter(s => s.rescheduled_by === 'ai').length;
  const visibleManualCount = visibleRescheduledSessions.filter(s => s.rescheduled_by === 'manual').length;

  const filteredRescheduledSessions = visibleRescheduledSessions.filter(s => {
    if (rescheduledFilter === 'ai') return s.rescheduled_by === 'ai';
    if (rescheduledFilter === 'manual') return s.rescheduled_by === 'manual';
    return true;
  });

  // Find topics for selected subject in form
  const selectedSubjectObj = availableSubjects.find(s => String(s.id) === String(sessionForm.subject));
  const availableTopics = [];
  if (selectedSubjectObj?.chapters) {
    selectedSubjectObj.chapters.forEach(ch => {
      if (ch.topics) {
        ch.topics.forEach(t => {
          availableTopics.push({
            id: t.id,
            title: t.title,
            chapterTitle: ch.title,
            unitNumber: ch.order || 1
          });
        });
      }
    });
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-1 sm:px-2">
      {/* 1. Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200/70 dark:border-slate-800">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Study Timetable
            </h1>

            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800 flex items-center gap-1.5 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Smart Study Planner</span>
            </span>

            {studentProfile.course_name && (
              <span className="hidden sm:inline-flex px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                {studentProfile.course_name} (Sem {studentProfile.semester})
              </span>
            )}
          </div>

          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5">
            Your weekly study routine. Follow your daily focus sessions or let AI plan them around your subjects.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => handleOpenAddSession()}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 cursor-pointer bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 shadow-xs hover:border-slate-300"
            title="Add a custom study session manually"
          >
            <Plus className="w-4 h-4 text-slate-500 dark:text-slate-400" />
            <span>Add Session</span>
          </button>

          <button
            onClick={() => handleOpenCommonReschedule()}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 cursor-pointer bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 shadow-xs hover:border-slate-300"
            title="Reschedule any study session to an upcoming date"
          >
            <CalendarDays className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>Reschedule Session</span>
          </button>

          <button
            onClick={handleOpenAiGenerate}
            disabled={loading || generatingPreview}
            className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-bold rounded-xl text-xs shadow-md shadow-indigo-500/20 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60"
            title="Automatically generate a balanced weekly timetable with AI"
          >
            <Sparkles className={`w-4 h-4 text-indigo-200 ${generatingPreview ? 'animate-spin' : ''}`} />
            <span>{generatingPreview ? 'Creating Timetable...' : 'Auto-Plan My Week'}</span>
          </button>
        </div>
      </div>

      {/* Notification Toast */}
      {notification && (
        <div className={`p-3.5 rounded-2xl text-xs flex items-center justify-between border shadow-sm transition-all animate-modal-pop ${
          notification.type === 'success'
            ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100'
            : notification.type === 'error'
            ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-100'
            : 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800 text-indigo-900 dark:text-indigo-100'
        }`}>
          <div className="flex items-center gap-2.5">
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            )}
            <span className="font-medium">{notification.message}</span>
          </div>
          <button 
            onClick={() => setNotification(null)}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 ml-4 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2. Sleek Weekly Overview & Navigation Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Week Date Range & Navigation Controls */}
          <div className="flex items-center gap-2.5">
            <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 p-0.5">
              <button
                onClick={handlePrevWeek}
                disabled={loading}
                className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer disabled:opacity-50"
                title="Previous Week"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleCurrentWeek}
                disabled={loading}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  weekOffset === 0 
                    ? 'bg-indigo-600 text-white shadow-xs font-bold' 
                    : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'
                }`}
              >
                This Week
              </button>
              <button
                onClick={handleNextWeek}
                disabled={loading}
                className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer disabled:opacity-50"
                title="Next Week"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm sm:text-base">
              <Calendar className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span>{weekInfo.formatted_range || 'Current Week'}</span>
            </div>
          </div>

          {/* View Mode Toggle: Week View vs Day View */}
          <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-0.5 self-start sm:self-auto">
            <button
              onClick={() => setViewMode('week')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'week'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="View full week schedule"
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Week View</span>
            </button>

            <button
              onClick={() => setViewMode('day')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'day'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="View day-by-day timeline"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Day View</span>
            </button>
          </div>
        </div>

        {/* Clean Student Progress Dashboard */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-4 text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1.5 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
              <span>Planned: <strong className="text-slate-900 dark:text-white font-bold">{totalSlots} Sessions</strong> ({totalHours} hrs)</span>
            </span>

            <span className="flex items-center gap-1.5 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>Done: <strong className="text-emerald-700 dark:text-emerald-400 font-bold">{completedCount}</strong> ({completedHours} hrs)</span>
            </span>

            {inProgressCount > 0 && (
              <span className="flex items-center gap-1.5 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                <span>In Progress: <strong className="text-blue-700 dark:text-blue-400 font-bold">{inProgressCount}</strong></span>
              </span>
            )}

            {missedCount > 0 && (
              <span className="flex items-center gap-1.5 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span>Missed: <strong className="text-rose-700 dark:text-rose-400 font-bold">{missedCount}</strong></span>
              </span>
            )}

            {(rescheduledCount > 0 || visibleRescheduledSessions.length > 0) && (
              <button
                type="button"
                onClick={() => setShowRescheduledPanel(prev => !prev)}
                className="flex items-center gap-1.5 font-bold text-indigo-700 dark:text-indigo-300 hover:text-indigo-900 dark:hover:text-indigo-100 bg-indigo-50 dark:bg-indigo-950/70 px-2.5 py-1 rounded-lg border border-indigo-200 dark:border-indigo-800 cursor-pointer shadow-2xs transition-all"
                title="View and manage all rescheduled topics"
              >
                <RefreshCw className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
                <span>Rescheduled: {visibleRescheduledSessions.length || rescheduledCount}</span>
                <ChevronDown className={`w-3 h-3 transition-transform ${showRescheduledPanel ? 'rotate-180' : ''}`} />
              </button>
            )}
          </div>

          {/* Simple Progress Bar */}
          <div className="flex items-center gap-3 md:w-64">
            <div className="flex-1 bg-slate-100 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-indigo-500 to-emerald-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, completionPercentage)}%` }}
              />
            </div>
            <span className="font-bold text-slate-800 dark:text-slate-200 text-xs w-14 text-right">
              {completionPercentage}% done
            </span>
          </div>
        </div>
      </div>

      {/* Rescheduled Topics Manager Panel (Collapsible) */}
      {showRescheduledPanel && (
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-indigo-200/90 dark:border-indigo-900/80 shadow-md space-y-4 animate-modal-pop">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <RefreshCw className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Rescheduled Study Sessions</span>
                  <span className="text-xs px-2 py-0.5 rounded-full font-mono font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                    {visibleRescheduledSessions.length} upcoming
                  </span>
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Easily track your rescheduled study sessions placed on upcoming dates.
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowRescheduledPanel(false)}
              className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center cursor-pointer self-end sm:self-auto"
              title="Close panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Info Banner for Manual Rescheduled Sessions */}
          <div className="pt-1 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            <span>All sessions rescheduled to upcoming dates:</span>
          </div>

          {filteredRescheduledSessions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
              {filteredRescheduledSessions.map((resSlot) => {
                const isAi = resSlot.rescheduled_by === 'ai';
                const isDone = resSlot.status === 'completed';

                return (
                  <div 
                    key={resSlot.id}
                    className={`p-3.5 rounded-xl border text-xs flex flex-col justify-between gap-2.5 transition-all ${
                      isDone
                        ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800/60 shadow-2xs'
                        : 'bg-slate-50/80 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-600 shadow-2xs'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1.5">
                        <span 
                          className="font-mono font-bold px-2 py-0.5 rounded text-white text-[10px]"
                          style={{ backgroundColor: resSlot.subject_color || '#4f46e5' }}
                        >
                          {resSlot.subject_code}
                        </span>

                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 flex items-center gap-1">
                          <RefreshCw className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                          <span>Rescheduled</span>
                        </span>
                      </div>

                      <div className="font-bold text-slate-900 dark:text-white line-clamp-2" title={resSlot.topic_title || resSlot.subject_name}>
                        {resSlot.topic_title || resSlot.subject_name}
                      </div>

                      <div className="mt-2 space-y-1 text-[11px]">
                        {resSlot.formatted_rescheduled_from && (
                          <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                            <span className="font-semibold text-slate-700 dark:text-slate-300">Originally:</span>
                            <span>{resSlot.formatted_rescheduled_from}</span>
                          </div>
                        )}

                        <div className="flex items-center gap-1 text-indigo-700 dark:text-indigo-300 font-semibold">
                          <CalendarDays className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                          <span>New Date: {resSlot.formatted_date || resSlot.date} ({formatFriendlyTime(resSlot.start_time)})</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between gap-1.5 flex-wrap">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        isDone 
                          ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200' 
                          : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200'
                      }`}>
                        {isDone ? '✅ Completed' : '⏳ Pending'}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleJumpToSlot(resSlot)}
                          className="text-[11px] text-indigo-700 dark:text-indigo-300 hover:text-indigo-900 dark:hover:text-indigo-100 font-bold flex items-center gap-1 cursor-pointer bg-indigo-50 dark:bg-indigo-950/80 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 px-2 py-1 rounded-lg border border-indigo-200 dark:border-indigo-800 transition-colors shadow-2xs"
                          title="View this rescheduled slot directly in the weekly calendar"
                        >
                          <Calendar className="w-3 h-3 text-indigo-500" />
                          <span>View in Schedule</span>
                        </button>

                        {!isDone && (
                          <button
                            onClick={(e) => handleOpenReschedule(resSlot, e)}
                            className="text-[11px] text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 font-bold flex items-center gap-0.5 cursor-pointer hover:underline"
                            title="Adjust target date or time"
                          >
                            <span>Adjust</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
              No {rescheduledFilter === 'ai' ? 'AI' : rescheduledFilter === 'manual' ? 'manually' : ''} rescheduled study sessions found. Any topics rescheduled for upcoming dates will appear here!
            </div>
          )}
        </div>
      )}

      {/* Loading Indicator */}
      {loading && (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          <RefreshCw className="w-7 h-7 text-indigo-600 dark:text-indigo-400 animate-spin mx-auto mb-3" />
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">Updating your study timetable...</p>
        </div>
      )}

      {/* Empty State (Friendly and clean) */}
      {!loading && totalSlots === 0 && (
        <div className="p-10 sm:p-14 text-center bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 space-y-4 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto shadow-xs">
            <Calendar className="w-7 h-7" />
          </div>
          <div className="max-w-md mx-auto">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              No study sessions scheduled this week
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              Generate a personalized study timetable with one click. The AI will look at your enrolled subjects and plan sessions during your best focus hours.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={handleOpenAiGenerate}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs shadow-md shadow-indigo-500/20 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-indigo-200" />
              <span>Generate AI Timetable</span>
            </button>
            <button
              onClick={() => handleOpenAddSession()}
              className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-xl text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Session Manually</span>
            </button>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* VIEW 1: WEEKLY SCHEDULE (Clean, Spacious, Uncluttered UI)      */}
      {/* ============================================================== */}
      {!loading && totalSlots > 0 && viewMode === 'week' && (
        <div className="space-y-5">
          {/* Interactive Day Rail / Day Filter Strip */}
          <div className="bg-white dark:bg-slate-900 p-2 sm:p-2.5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center gap-1.5 overflow-x-auto custom-scrollbar">
            {/* 'All Week' Button */}
            <button
              type="button"
              onClick={() => setActiveDayFilter('all')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                activeDayFilter === 'all'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/60'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>All Week</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                activeDayFilter === 'all' ? 'bg-white/20 text-white' : 'bg-slate-200/70 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
              }`}>
                {totalSlots}
              </span>
            </button>

            {/* Individual Day Buttons: Mon - Sun */}
            {daysData.map((d) => {
              const isSelected = activeDayFilter === d.day_num;
              const slotCount = d.slots.length;
              return (
                <button
                  key={d.day_num}
                  type="button"
                  onClick={() => setActiveDayFilter(d.day_num)}
                  className={`px-3.5 py-2 rounded-xl text-xs transition-all flex items-center gap-2 shrink-0 cursor-pointer border ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs font-bold'
                      : d.is_today
                      ? 'bg-indigo-50/90 dark:bg-indigo-950/70 text-indigo-900 dark:text-indigo-200 border-indigo-300/80 dark:border-indigo-800 font-semibold'
                      : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-slate-700/60 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="font-extrabold uppercase text-[11px] tracking-wider">{d.day_name.substring(0, 3)}</span>
                  <span className="text-[11px] opacity-80">{d.formatted_date.split(',')[0]}</span>
                  {d.is_today && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" title="Today" />
                  )}
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                    isSelected
                      ? 'bg-white/20 text-white'
                      : slotCount > 0
                      ? 'bg-indigo-100 dark:bg-indigo-900/60 text-indigo-800 dark:text-indigo-300'
                      : 'bg-slate-200/70 dark:bg-slate-700 text-slate-400'
                  }`}>
                    {slotCount}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Day Cards Stream */}
          <div className="space-y-5">
            {(activeDayFilter === 'all' ? daysData : daysData.filter(d => d.day_num === activeDayFilter)).map((day) => {
              const daySlots = day.slots || [];
              const dayTotalMinutes = daySlots.reduce((acc, s) => acc + (s.duration_minutes || calculateDurationMinutes(s.start_time, s.end_time)), 0);
              const dayTotalHours = (dayTotalMinutes / 60).toFixed(1);

              return (
                <div
                  key={day.day_num}
                  className={`rounded-3xl border transition-all p-4 sm:p-6 shadow-xs space-y-4 ${
                    day.is_today
                      ? 'bg-white dark:bg-slate-900 border-indigo-300 dark:border-indigo-700/80 ring-1 ring-indigo-400/20'
                      : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800'
                  }`}
                >
                  {/* Day Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <div className="flex items-center gap-2">
                        <span className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                          {day.day_name}
                        </span>
                        <span className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400">
                          &bull; {day.formatted_date}
                        </span>
                      </div>

                      {day.is_today && (
                        <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 flex items-center gap-1 shadow-2xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span>Today</span>
                        </span>
                      )}

                      {day.date < getTodayDateStr() && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                          Past Day
                        </span>
                      )}

                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        ({daySlots.length} {daySlots.length === 1 ? 'session' : 'sessions'} &bull; {dayTotalHours} hrs)
                      </span>
                    </div>

                    {day.date >= getTodayDateStr() && (
                      <button
                        onClick={() => handleOpenAddSession(day.date, day.day_num)}
                        className="px-3.5 py-1.5 bg-slate-100 hover:bg-indigo-50 dark:bg-slate-800 dark:hover:bg-indigo-950/60 text-slate-700 hover:text-indigo-600 dark:text-slate-200 dark:hover:text-indigo-300 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto border border-slate-200 dark:border-slate-700"
                        title={`Add study session on ${day.day_name}`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Session</span>
                      </button>
                    )}
                  </div>

                  {/* Day Sessions List */}
                  {daySlots.length === 0 ? (
                    <div className="py-8 px-4 rounded-2xl bg-slate-50/60 dark:bg-slate-800/30 border border-dashed border-slate-200 dark:border-slate-800 text-center space-y-1.5">
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {day.date < getTodayDateStr() ? 'No study sessions took place on this day' : 'Free buffer day • No sessions planned'}
                      </p>
                      {day.date >= getTodayDateStr() && (
                        <button
                          onClick={() => handleOpenAddSession(day.date, day.day_num)}
                          className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer inline-flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Schedule a session on {day.day_name}</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {daySlots.map((slot) => {
                        const isCompleted = slot.status === 'completed';
                        const isLocked = isCompleted;
                        const isMissed = slot.status === 'missed';
                        const isRescheduledStatus = slot.status === 'rescheduled';
                        const isInProgress = slot.status === 'in_progress';
                        const todayStr = getTodayDateStr();
                        const nowTimeStr = getNowTimeStr();
                        const slotStart = (slot.start_time || '').slice(0, 5);
                        const isPast = !!slot.is_past || (slot.date && slot.date < todayStr);
                        const isFuture = slot.date && (
                          slot.date > todayStr || 
                          (slot.date === todayStr && slotStart && slotStart > nowTimeStr)
                        );
                        const isAiRescheduled = slot.rescheduled_by === 'ai';
                        const isManualRescheduled = slot.rescheduled_by === 'manual';
                        const isRescheduled = slot.is_rescheduled || isAiRescheduled || isManualRescheduled || isRescheduledStatus;
                        const isHighlighted = highlightedSlotId === slot.id;
                        const isExpanded = !!expandedRationale[slot.id];
                        const activity = getActivityInfo(slot.session_type);
                        const durMin = slot.duration_minutes || calculateDurationMinutes(slot.start_time, slot.end_time);

                        return (
                          <div
                            key={slot.id}
                            id={`slot-card-${slot.id}`}
                            className={`rounded-2xl border transition-all relative overflow-hidden group shadow-2xs hover:shadow-xs ${
                              isHighlighted 
                                ? 'ring-4 ring-indigo-500 ring-offset-2 dark:ring-offset-slate-900 border-indigo-500' 
                                : isCompleted
                                ? 'bg-emerald-50/25 dark:bg-emerald-950/20 border-emerald-200/90 dark:border-emerald-800/60'
                                : isMissed
                                ? 'bg-rose-50/25 dark:bg-rose-950/20 border-rose-200/90 dark:border-rose-800/60'
                                : isRescheduledStatus
                                ? 'bg-purple-50/25 dark:bg-purple-950/20 border-purple-200/90 dark:border-purple-800/60'
                                : isInProgress
                                ? 'bg-blue-50/25 dark:bg-blue-950/20 border-blue-200/90 dark:border-blue-800/60'
                                : isPast
                                ? 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/80'
                                : 'bg-slate-50/40 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-600'
                            }`}
                          >
                            {/* Color Accent Stripe */}
                            <div 
                              className="absolute left-0 top-0 bottom-0 w-1.5"
                              style={{ backgroundColor: slot.subject_color || '#4f46e5' }}
                            />

                            <div className="p-4 sm:p-5 pl-5 sm:pl-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                              {/* Left Block: Time, Duration & Activity */}
                              <div className="flex flex-row lg:flex-col items-center lg:items-start justify-between sm:justify-start gap-2 lg:gap-1.5 lg:w-44 shrink-0">
                                <div>
                                  <div className="font-mono font-bold text-sm sm:text-base text-slate-900 dark:text-white flex items-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                                    <span>{formatCompactTimeRange(slot.start_time, slot.end_time)}</span>
                                  </div>
                                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                                    {durMin} mins ({(durMin / 60).toFixed(1)}h)
                                  </div>
                                </div>

                                <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-semibold border ${activity.bg} shrink-0`}>
                                  {activity.label}
                                </span>
                              </div>

                              {/* Middle Block: Subject, Topic & Details */}
                              <div className="flex-1 min-w-0 space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span 
                                    className="font-mono font-bold px-2.5 py-0.5 rounded text-white text-xs shadow-2xs shrink-0"
                                    style={{ backgroundColor: slot.subject_color || '#4f46e5' }}
                                  >
                                    {slot.subject_code}
                                  </span>

                                  <span className="font-bold text-xs text-slate-700 dark:text-slate-300">
                                    {slot.subject_name}
                                  </span>

                                  {isLocked ? (
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 flex items-center gap-1">
                                      <Lock className="w-2.5 h-2.5" />
                                      <span>Completed & Locked</span>
                                    </span>
                                  ) : isRescheduledStatus ? (
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 flex items-center gap-1">
                                      <RefreshCw className="w-2.5 h-2.5 text-purple-600 dark:text-purple-400" />
                                      <span>Moved to Future</span>
                                    </span>
                                  ) : (isAiRescheduled || isManualRescheduled) ? (
                                     <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 flex items-center gap-1">
                                       <RefreshCw className="w-2.5 h-2.5 text-blue-600 dark:text-blue-400" />
                                       <span>Rescheduled</span>
                                     </span>
                                  ) : isPast ? (
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                                      Past Session
                                    </span>
                                  ) : isFuture ? (
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                      Upcoming
                                    </span>
                                  ) : null}
                                </div>

                                {/* Full Topic Title - Spacious, No Cutoff */}
                                <div className="font-bold text-slate-900 dark:text-white text-sm sm:text-base leading-snug">
                                  {slot.topic_title || slot.subject_name}
                                </div>

                                {/* Breadcrumbs: Chapter + Rescheduled origin */}
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                                  {slot.chapter_title && (
                                    <div className="flex items-center gap-1.5">
                                      <BookOpen className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                      <span>{slot.chapter_title}</span>
                                    </div>
                                  )}

                                  {isRescheduled && slot.formatted_rescheduled_from && (
                                    <div className="text-indigo-600 dark:text-indigo-400 font-semibold flex items-center gap-1.5">
                                      <RefreshCw className="w-3 h-3 shrink-0" />
                                      <span>Moved from {slot.formatted_rescheduled_from}</span>
                                    </div>
                                  )}
                                </div>

                                {/* AI Rationale Toggle */}
                                {slot.ai_rationale && (
                                  <div className="pt-1">
                                    <button
                                      type="button"
                                      onClick={(e) => toggleCardRationale(slot.id, e)}
                                      className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-200 font-semibold flex items-center gap-1 cursor-pointer"
                                    >
                                      <Sparkles className="w-3.5 h-3.5" />
                                      <span>{isExpanded ? 'Hide explanation' : 'Why this session was scheduled?'}</span>
                                      <ChevronDown className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                                    </button>

                                    {isExpanded && (
                                      <div className="mt-2 text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900/90 p-3 rounded-xl border border-slate-200 dark:border-slate-800 leading-relaxed shadow-2xs animate-modal-pop">
                                        <span className="font-bold text-indigo-600 dark:text-indigo-400 block mb-0.5">Study Reason:</span>
                                        {slot.ai_rationale}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>

                              {/* Right Block: Status Dropdown & Action Buttons */}
                              <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 lg:w-56 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-200/60 dark:border-slate-800">
                                {/* Status Selector */}
                                {isLocked ? (
                                  <div className="text-xs font-bold py-1.5 px-3 rounded-xl border bg-emerald-50 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700 flex items-center gap-1.5 shadow-2xs">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                    <span>Completed</span>
                                    <span className="text-[10px] text-emerald-700 dark:text-emerald-300 ml-1 font-semibold flex items-center gap-0.5 bg-emerald-100 dark:bg-emerald-900/60 px-1.5 py-0.5 rounded">
                                      <Lock className="w-2.5 h-2.5" />
                                      <span>Locked</span>
                                    </span>
                                  </div>
                                ) : isRescheduledStatus ? (
                                  <div className="text-xs font-semibold py-1.5 px-3 rounded-xl border bg-purple-50 dark:bg-purple-950/70 text-purple-800 dark:text-purple-200 border-purple-200 dark:border-purple-800/80 flex items-center gap-1.5 shadow-2xs">
                                    <RefreshCw className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                                    <span>Moved to Future</span>
                                  </div>
                                ) : isFuture ? (
                                  <div className="text-xs font-semibold py-1.5 px-3 rounded-xl border bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 flex items-center gap-1.5 shadow-2xs" title="This session is scheduled for a future date">
                                    <Clock className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
                                    <span>Upcoming</span>
                                  </div>
                                ) : (
                                  <select
                                    value={slot.status === 'pending' ? 'scheduled' : (slot.status || 'scheduled')}
                                    onChange={(e) => handleSetStatus(slot.id, e.target.value, slot)}
                                    className={`text-xs font-bold py-1.5 px-3 rounded-xl border transition-colors cursor-pointer outline-none ${
                                      isMissed 
                                        ? 'bg-rose-50 dark:bg-rose-950/80 text-rose-800 dark:text-rose-200 border-rose-300 dark:border-rose-700' 
                                        : isInProgress
                                        ? 'bg-blue-50 dark:bg-blue-950/80 text-blue-800 dark:text-blue-200 border-blue-300 dark:border-blue-700'
                                        : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-slate-300 dark:border-slate-600 hover:border-indigo-400 dark:hover:border-indigo-500'
                                    }`}
                                    title="Update study status"
                                  >
                                    <option value="scheduled" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">⏳ Pending</option>
                                    <option value="in_progress" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">🔄 In Progress</option>
                                    <option value="completed" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">✅ Completed</option>
                                    <option value="missed" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">❌ Missed</option>
                                  </select>
                                )}

                                {/* Action Buttons */}
                                <div className="flex items-center gap-1.5">
                                  {isLocked ? (
                                    <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1">
                                      <ShieldCheck className="w-3.5 h-3.5" />
                                      <span>Verified Study Record</span>
                                    </span>
                                  ) : isRescheduledStatus ? (
                                    <button
                                      type="button"
                                      onClick={(e) => handleOpenReschedule(slot, e)}
                                      className="px-3 py-1.5 rounded-xl text-xs font-bold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 flex items-center gap-1 cursor-pointer transition-colors"
                                      title="Adjust target date or time"
                                    >
                                      <CalendarDays className="w-3.5 h-3.5" />
                                      <span>Adjust Date &rarr;</span>
                                    </button>
                                  ) : (
                                    <>
                                      {!isPast && (
                                        <button
                                          type="button"
                                          onClick={() => onLaunchFocus && onLaunchFocus(slot)}
                                          className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
                                          title="Start study timer for this topic"
                                        >
                                          <Play className="w-3.5 h-3.5 fill-white" />
                                          <span>Start Study</span>
                                        </button>
                                      )}

                                      <button
                                        type="button"
                                        onClick={(e) => handleOpenReschedule(slot, e)}
                                        className="p-1.5 rounded-xl text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/50 transition-colors cursor-pointer border border-transparent hover:border-amber-200 dark:hover:border-amber-900"
                                        title="Reschedule session to an upcoming date"
                                      >
                                        <CalendarDays className="w-4 h-4" />
                                      </button>

                                      <button
                                        type="button"
                                        onClick={(e) => handleOpenEditSession(slot, e)}
                                        className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer border border-transparent hover:border-slate-200 dark:border-slate-700"
                                        title="Edit session details"
                                      >
                                        <Edit3 className="w-4 h-4" />
                                      </button>

                                      <button
                                        type="button"
                                        onClick={(e) => handleDeleteSession(slot.id, e, slot)}
                                        className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer border border-transparent hover:border-rose-200 dark:hover:border-rose-900"
                                        title="Remove session"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* VIEW 2: DAILY AGENDA (Spacious Timeline View)                  */}
      {/* ============================================================== */}
      {!loading && totalSlots > 0 && viewMode === 'day' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-hidden">
          {/* Day Selector Pills */}
          <div className="border-b border-slate-200 dark:border-slate-800 flex overflow-x-auto bg-slate-100/80 dark:bg-slate-900/90 p-2 gap-2">
            {daysData.map((day, idx) => (
              <button
                key={day.day_num}
                onClick={() => setSelectedDayIndex(idx)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold shrink-0 transition-all flex items-center gap-2 cursor-pointer ${
                  selectedDayIndex === idx
                    ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs font-bold border border-slate-200 dark:border-slate-700'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-800/60'
                }`}
              >
                <span>{day.day_name}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                  selectedDayIndex === idx
                    ? 'bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300'
                    : 'bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                }`}>
                  {day.slots.length}
                </span>
                {day.is_today && (
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                )}
              </button>
            ))}
          </div>

          {/* Active Day Content */}
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>{daysData[selectedDayIndex]?.day_name}</span>
                  <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                    &bull; {daysData[selectedDayIndex]?.formatted_date}
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {daysData[selectedDayIndex]?.slots.length} study session(s) scheduled
                </p>
              </div>

              {daysData[selectedDayIndex]?.date >= getTodayDateStr() && (
                <button
                  onClick={() => handleOpenAddSession(daysData[selectedDayIndex]?.date, selectedDayIndex)}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Session to Day</span>
                </button>
              )}
            </div>

            {/* Timeline Cards */}
            <div className="space-y-4">
              {daysData[selectedDayIndex]?.slots.map((slot) => {
                const isCompleted = slot.status === 'completed';
                const isLocked = isCompleted;
                const isMissed = slot.status === 'missed';
                const isRescheduledStatus = slot.status === 'rescheduled';
                const isInProgress = slot.status === 'in_progress';
                const todayStr = getTodayDateStr();
                const nowTimeStr = getNowTimeStr();
                const slotStart = (slot.start_time || '').slice(0, 5);
                const isPast = !!slot.is_past || (slot.date && slot.date < todayStr);
                const isFuture = slot.date && (
                  slot.date > todayStr || 
                  (slot.date === todayStr && slotStart && slotStart > nowTimeStr)
                );
                const isAiRescheduled = slot.rescheduled_by === 'ai';
                const isManualRescheduled = slot.rescheduled_by === 'manual';
                const isRescheduled = slot.is_rescheduled || isAiRescheduled || isManualRescheduled || isRescheduledStatus;
                const isHighlighted = highlightedSlotId === slot.id;
                const activity = getActivityInfo(slot.session_type);

                return (
                  <div 
                    key={slot.id} 
                    id={`slot-card-${slot.id}`}
                    className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                      isHighlighted 
                        ? 'ring-4 ring-indigo-500 ring-offset-2 dark:ring-offset-slate-900 border-indigo-500 shadow-lg scale-[1.01] duration-300' 
                        : ''
                    } ${
                      isCompleted 
                        ? 'bg-emerald-50/30 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800/60 shadow-2xs' 
                        : isMissed 
                        ? 'bg-rose-50/30 dark:bg-rose-950/20 border-rose-300 dark:border-rose-800/60 shadow-2xs' 
                        : isRescheduledStatus
                        ? 'bg-purple-50/30 dark:bg-purple-950/20 border-purple-300 dark:border-purple-800/60 shadow-2xs'
                        : isInProgress
                        ? 'bg-blue-50/30 dark:bg-blue-950/20 border-blue-300 dark:border-blue-700/60 shadow-2xs'
                        : isAiRescheduled
                        ? 'bg-purple-50/30 dark:bg-purple-950/20 border-purple-300 dark:border-purple-800/60 shadow-2xs'
                        : isPast
                        ? 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-300 dark:border-slate-700/80 shadow-xs'
                        : 'bg-white dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/80 shadow-xs'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span 
                          className="font-mono font-bold px-2 py-0.5 rounded text-white text-[10px]"
                          style={{ backgroundColor: slot.subject_color || '#4f46e5' }}
                        >
                          {slot.subject_code}
                        </span>
                        <span className="font-semibold text-slate-900 dark:text-white text-xs sm:text-sm">
                          {slot.subject_name}
                        </span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${activity.bg}`}>
                          {activity.label}
                        </span>
                        {isLocked ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 flex items-center gap-1">
                            <Lock className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                            <span>Completed & Locked</span>
                          </span>
                        ) : isRescheduledStatus ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 flex items-center gap-1">
                            <RefreshCw className="w-3 h-3 text-purple-600 dark:text-purple-400" />
                            <span>Moved to Future</span>
                          </span>
                        ) : (isAiRescheduled || isManualRescheduled) ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 flex items-center gap-1">
                            <RefreshCw className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                            <span>Rescheduled</span>
                          </span>
                        ) : isPast ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                            Past Session
                          </span>
                        ) : isFuture ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                            Upcoming
                          </span>
                        ) : null}
                      </div>

                      <div className="flex items-center gap-2 font-mono text-xs text-slate-600 dark:text-slate-400">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{formatTimeRange(slot.start_time, slot.end_time)}</span>
                        <span className="text-[11px] text-slate-400">({slot.duration_minutes || calculateDurationMinutes(slot.start_time, slot.end_time)}m)</span>
                      </div>
                    </div>

                    <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-1">
                      {slot.topic_title || slot.subject_name}
                    </div>

                    {/* Rescheduled Note */}
                    {isRescheduled && slot.formatted_rescheduled_from && (
                      <div className="text-xs text-indigo-600 dark:text-indigo-400 mt-1 flex items-center gap-1.5 font-semibold">
                        <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                        <span>Originally scheduled for {slot.formatted_rescheduled_from}</span>
                      </div>
                    )}

                    {slot.chapter_title && (
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                        <span>{slot.chapter_title}</span>
                      </div>
                    )}

                    {slot.ai_rationale && (
                      <div className="mt-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2.5">
                        <Sparkles className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-indigo-600 dark:text-indigo-400 block mb-0.5">Study Reason:</span>
                          <span className="leading-relaxed">{slot.ai_rationale}</span>
                        </div>
                      </div>
                    )}

                    {/* Timeline Action Footer */}
                    <div className="mt-4 pt-3 border-t border-slate-200/50 dark:border-slate-700/50 flex flex-wrap items-center justify-between gap-2">
                      {isLocked ? (
                        <>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Status:</span>
                            <div className="text-xs font-bold py-1.5 px-3 rounded-lg border bg-emerald-50 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700 flex items-center gap-1.5 shadow-2xs">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              <span>Completed</span>
                              <span className="text-[10px] text-emerald-700 dark:text-emerald-300 ml-1 font-semibold flex items-center gap-0.5 bg-emerald-100 dark:bg-emerald-900/60 px-1.5 py-0.5 rounded">
                                <Lock className="w-2.5 h-2.5" />
                                <span>Locked</span>
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300 font-semibold">
                            <CheckCheck className="w-4 h-4 text-emerald-500" />
                            <span>Verified Study Record (Protected against edits)</span>
                          </div>
                        </>
                      ) : isRescheduledStatus ? (
                        <>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Status:</span>
                            <div className="text-xs font-semibold py-1.5 px-3 rounded-lg border bg-purple-50 dark:bg-purple-950/70 text-purple-800 dark:text-purple-200 border-purple-200 dark:border-purple-800/80 flex items-center gap-1.5 shadow-2xs">
                              <RefreshCw className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                              <span>Rescheduled &bull; Moved to Upcoming Slot</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={(e) => handleOpenReschedule(slot, e)}
                              className="px-3 py-1.5 rounded-lg text-xs font-bold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 flex items-center gap-1.5 cursor-pointer border border-indigo-200 dark:border-indigo-800"
                              title="Adjust target rescheduled date or time"
                            >
                              <CalendarDays className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                              <span>Adjust Target Date &rarr;</span>
                            </button>
                          </div>
                        </>
                      ) : isFuture ? (
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Status:</span>
                          <div className="text-xs font-semibold py-1.5 px-3 rounded-lg border bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 flex items-center gap-1.5 shadow-2xs" title="This session is scheduled for a future date">
                            <Clock className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
                            <span>Upcoming</span>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Status:</span>
                            <select
                              value={slot.status === 'pending' ? 'scheduled' : (slot.status || 'scheduled')}
                              onChange={(e) => handleSetStatus(slot.id, e.target.value, slot)}
                              className={`text-xs font-bold py-1.5 px-3 rounded-lg border transition-colors cursor-pointer outline-none ${
                                isMissed 
                                  ? 'bg-rose-50 dark:bg-rose-950/80 text-rose-800 dark:text-rose-200 border-rose-300 dark:border-rose-700' 
                                  : isInProgress
                                  ? 'bg-blue-50 dark:bg-blue-950/80 text-blue-800 dark:text-blue-200 border-blue-300 dark:border-blue-700'
                                  : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-slate-300 dark:border-slate-600 hover:border-indigo-400 dark:hover:border-indigo-500'
                              }`}
                              title="Update study status"
                            >
                              <option value="scheduled" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">⏳ Pending</option>
                              <option value="in_progress" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">🔄 In Progress</option>
                              <option value="completed" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">✅ Completed</option>
                              <option value="missed" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">❌ Missed</option>
                            </select>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {!isPast && (
                              <button
                                onClick={() => onLaunchFocus && onLaunchFocus(slot)}
                                className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                                title="Start study timer for this topic"
                              >
                                <Play className="w-3.5 h-3.5 fill-white" />
                                <span>Start Study</span>
                              </button>
                            )}

                            <button
                              onClick={(e) => handleOpenReschedule(slot, e)}
                              className="px-3 py-1.5 rounded-lg text-xs font-medium text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/50 flex items-center gap-1.5 cursor-pointer border border-amber-200 dark:border-amber-800"
                              title="Reschedule session to future date"
                            >
                              <CalendarDays className="w-3.5 h-3.5" />
                              <span>Reschedule</span>
                            </button>

                            <button
                              onClick={(e) => handleOpenEditSession(slot, e)}
                              className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-1.5 cursor-pointer border border-slate-200 dark:border-slate-700"
                              title="Edit session details (Topic, Date, Time, Status, Notes)"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>

                            <button
                              onClick={(e) => handleDeleteSession(slot.id, e, slot)}
                              className="px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 flex items-center gap-1.5 cursor-pointer border border-transparent hover:border-rose-200 dark:hover:border-rose-900"
                              title="Remove session"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}

              {daysData[selectedDayIndex]?.slots.length === 0 && (
                <div className="p-8 text-center bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
                  <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
                    No sessions scheduled for this day. Free time or catch-up buffer.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL 1: AI TIMETABLE PREVIEW & CONFIRMATION                   */}
      {/* ============================================================== */}
      {previewModalOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
          onClick={() => !applyingTimetable && setPreviewModalOpen(false)}
        >
          <div 
            className="rounded-3xl max-w-3xl w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 shadow-2xl flex flex-col max-h-[88vh] overflow-hidden animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="shrink-0 px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/80 dark:bg-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-md shadow-indigo-600/30">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    Preview Your AI Study Schedule
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Review the plan created by your AI Study Advisor before adding it to your calendar.
                  </p>
                </div>
              </div>

              {!applyingTimetable && (
                <button
                  onClick={() => setPreviewModalOpen(false)}
                  className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
              {generatingPreview ? (
                <div className="py-16 text-center space-y-3">
                  <RefreshCw className="w-8 h-8 text-indigo-600 dark:text-indigo-400 animate-spin mx-auto" />
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    Crafting Your Optimal Study Timetable...
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                    Reviewing your curriculum, unit difficulty, and scheduling topics during your peak productivity hours.
                  </p>
                </div>
              ) : previewData ? (
                <>
                  {/* Clean Summary Badges */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 flex items-center gap-3">
                      <Calendar className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                      <div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase">New Sessions Planned</div>
                        <div className="text-sm font-extrabold text-indigo-950 dark:text-indigo-200">
                          {previewData.proposed_slots?.length || 0} Sessions ({previewData.total_hours || 0} hrs)
                        </div>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/60 flex items-center gap-3">
                      <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase">Finished Work Kept</div>
                        <div className="text-sm font-extrabold text-emerald-950 dark:text-emerald-200">
                          {previewData.preserved_completed_count || 0} Safe & Untouched
                        </div>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-purple-50/70 dark:bg-purple-950/40 border border-purple-100 dark:border-purple-900/60 flex items-center gap-3">
                      <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0" />
                      <div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase">AI Planner</div>
                        <div className="text-xs font-bold text-purple-950 dark:text-purple-200 truncate">
                          Gemini AI Study Advisor
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Summary Note */}
                  {previewData.summary && (
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      <span className="font-bold text-indigo-600 dark:text-indigo-400 block mb-1">Study Strategy:</span>
                      {previewData.summary}
                    </div>
                  )}

                  {/* Sessions List */}
                  {previewData.proposed_slots?.length > 0 ? (
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Proposed Study Sessions ({previewData.proposed_slots.length})
                      </h4>

                      <div className="border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
                        {previewData.proposed_slots.map((slot, idx) => {
                          const activity = getActivityInfo(slot.activity || slot.session_type);
                          return (
                            <div 
                              key={idx}
                              className="p-3 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs"
                            >
                              <div className="flex items-start gap-3 flex-1 min-w-0">
                                <span 
                                  className="font-mono font-bold px-2 py-0.5 rounded text-white text-[10px] shrink-0 mt-0.5"
                                  style={{ backgroundColor: slot.subject_color || '#4f46e5' }}
                                >
                                  {slot.subject_code}
                                </span>

                                <div className="min-w-0 flex-1">
                                  <div className="font-bold text-slate-900 dark:text-white truncate">
                                    {slot.topic_title || slot.subject_name}
                                  </div>
                                  {slot.chapter_title && (
                                    <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                      {slot.chapter_title}
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center gap-3 shrink-0">
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${activity.bg}`}>
                                  {activity.label}
                                </span>

                                <div className="text-right font-mono text-[11px] text-slate-600 dark:text-slate-300">
                                  <div>{slot.date}</div>
                                  <div className="text-[10px] text-slate-400 font-semibold">{formatTimeRange(slot.start_time, slot.end_time)}</div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="p-8 text-center bg-indigo-50/50 dark:bg-indigo-950/30 rounded-2xl border border-dashed border-indigo-200 dark:border-indigo-900/50 space-y-2">
                      <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                        All Your Syllabus Topics Are Already Covered!
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                        There are no unassigned topics left to schedule for this week. You can add new subjects in the Syllabus tab or add sessions manually with the <strong>"+ Add Session"</strong> button.
                      </p>
                    </div>
                  )}
                </>
              ) : null}
            </div>

            {/* Modal Footer */}
            <div className="shrink-0 px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/80 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setPreviewModalOpen(false)}
                disabled={applyingTimetable}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmApplyTimetable}
                disabled={applyingTimetable || generatingPreview || !previewData?.proposed_slots?.length}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-500/20 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Check className={`w-4 h-4 ${applyingTimetable ? 'animate-spin' : ''}`} />
                <span>{applyingTimetable ? 'Saving Schedule...' : 'Save Schedule to Calendar'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL 2: ADD / EDIT STUDY SESSION MODAL                        */}
      {/* ============================================================== */}
      {sessionModalOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
          onClick={() => setSessionModalOpen(false)}
        >
          <div 
            className="rounded-3xl max-w-lg w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 shadow-2xl flex flex-col max-h-[85vh] sm:max-h-[82vh] overflow-hidden my-auto animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="shrink-0 px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/80 dark:bg-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {editingSession ? 'Edit Study Session' : 'Add Study Session'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {editingSession ? 'Change your study slot time or topic' : 'Plan a focused study session'}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSessionModalOpen(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form Body (Scrollable) */}
            <form id="session-form" onSubmit={handleSaveSession} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-3.5 text-xs">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Subject Selection */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Subject *
                </label>
                <select
                  value={sessionForm.subject}
                  onChange={(e) => setSessionForm({ ...sessionForm, subject: e.target.value, topic: '' })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs"
                  required
                >
                  <option value="">Select subject...</option>
                  {availableSubjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} - {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Topic Selection */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Syllabus Topic (Optional)
                </label>
                <select
                  value={sessionForm.topic}
                  onChange={(e) => setSessionForm({ ...sessionForm, topic: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs"
                >
                  <option value="">General Subject Study</option>
                  {availableTopics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.chapterTitle} &bull; {t.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date & Activity */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 text-xs">
                      <CalendarDays className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      <span>Study Date *</span>
                    </label>
                    <span className="text-[10px] text-slate-400 font-medium">No past dates allowed</span>
                  </div>
                  <input
                    type="date"
                    min={editingSession ? undefined : getTodayDateStr()}
                    value={sessionForm.date}
                    onChange={(e) => {
                      const d = e.target.value;
                      const todayStr = getTodayDateStr();
                      if (!editingSession && d && d < todayStr) {
                        setFormError("Cannot schedule a new session in the past. Please pick today or a future date.");
                        setSessionForm(prev => ({ ...prev, date: todayStr }));
                        return;
                      }
                      setFormError(null);
                      const dateObj = new Date(d);
                      const dayNum = isNaN(dateObj.getDay()) ? 0 : (dateObj.getDay() + 6) % 7;
                      setSessionForm({ ...sessionForm, date: d, day_of_week: dayNum });
                    }}
                    onBlur={(e) => {
                      const d = e.target.value;
                      const todayStr = getTodayDateStr();
                      if (!editingSession && (!d || d < todayStr)) {
                        setSessionForm(prev => ({ ...prev, date: todayStr }));
                      }
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs [color-scheme:light] dark:[color-scheme:dark] cursor-pointer"
                    required
                  />
                  {/* Quick Pick Date Pills */}
                  <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                    <span className="text-[10px] text-slate-400 font-bold">Quick:</span>
                    <button
                      type="button"
                      onClick={() => {
                        const t = getTodayDateStr();
                        const dateObj = new Date(t);
                        const dayNum = isNaN(dateObj.getDay()) ? 0 : (dateObj.getDay() + 6) % 7;
                        setSessionForm({ ...sessionForm, date: t, day_of_week: dayNum });
                      }}
                      className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950 text-slate-700 dark:text-slate-300 cursor-pointer"
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const tm = new Date();
                        tm.setDate(tm.getDate() + 1);
                        const t = tm.toISOString().split('T')[0];
                        const dayNum = (tm.getDay() + 6) % 7;
                        setSessionForm({ ...sessionForm, date: t, day_of_week: dayNum });
                      }}
                      className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950 text-slate-700 dark:text-slate-300 cursor-pointer"
                    >
                      Tomorrow
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const tm = new Date();
                        tm.setDate(tm.getDate() + 3);
                        const t = tm.toISOString().split('T')[0];
                        const dayNum = (tm.getDay() + 6) % 7;
                        setSessionForm({ ...sessionForm, date: t, day_of_week: dayNum });
                      }}
                      className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950 text-slate-700 dark:text-slate-300 cursor-pointer"
                    >
                      In 3 Days
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Study Activity
                  </label>
                  <select
                    value={sessionForm.session_type}
                    onChange={(e) => setSessionForm({ ...sessionForm, session_type: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs"
                  >
                    <option value="deep_work">Focus Study (Concepts & reading)</option>
                    <option value="revision">Quick Revision (Review & formulas)</option>
                    <option value="practice">Practice & Quiz (Problems & exercises)</option>
                    <option value="catch_up">Catch-up Time (Backlog topics)</option>
                  </select>
                </div>
              </div>

              {/* Start & End Times + Live Duration */}
              <div className="space-y-1.5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Start Time *
                    </label>
                    <input
                      type="time"
                      value={sessionForm.start_time}
                      onChange={(e) => setSessionForm({ ...sessionForm, start_time: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs font-mono"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      End Time *
                    </label>
                    <input
                      type="time"
                      value={sessionForm.end_time}
                      onChange={(e) => setSessionForm({ ...sessionForm, end_time: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs font-mono"
                      required
                    />
                  </div>
                </div>

                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5 pt-0.5">
                  <Clock className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  <span>Duration: <strong className="text-slate-700 dark:text-slate-200">{calculateDurationMinutes(sessionForm.start_time, sessionForm.end_time)} mins</strong></span>
                </div>
              </div>

              {/* Status Selection (Editable for past, present, and future) */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Session Status
                </label>
                <select
                  value={sessionForm.status === 'pending' ? 'scheduled' : (sessionForm.status || 'scheduled')}
                  onChange={(e) => setSessionForm({ ...sessionForm, status: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs font-medium"
                >
                  <option value="scheduled">⏳ Pending</option>
                  <option value="in_progress">🔄 In Progress</option>
                  <option value="completed">✅ Completed</option>
                  <option value="missed">❌ Missed</option>
                </select>
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  You can update status anytime, even after the date has passed.
                </span>
              </div>

              {/* Notes */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Study Goal / Notes (Optional)
                </label>
                <textarea
                  value={sessionForm.ai_rationale}
                  onChange={(e) => setSessionForm({ ...sessionForm, ai_rationale: e.target.value })}
                  placeholder="e.g. Read chapters 3 & 4 or solve 5 practice questions"
                  rows={2}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs"
                />
              </div>
            </form>

            {/* Fixed Modal Footer - Always 100% visible, never cut off! */}
            <div className="shrink-0 px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2.5 bg-slate-50/80 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setSessionModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="session-form"
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{editingSession ? 'Update Session' : 'Save Session'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL 3: RESCHEDULE STUDY SESSION MODAL                        */}
      {/* ============================================================== */}
      {rescheduleModalOpen && reschedulingSlot && (
        <div 
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
          onClick={() => setRescheduleModalOpen(false)}
        >
          <div 
            className="rounded-3xl max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 shadow-2xl flex flex-col max-h-[85vh] overflow-hidden my-auto animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="shrink-0 px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/80 dark:bg-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <CalendarDays className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Reschedule Study Session
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Move this session to an upcoming day & time
                  </p>
                </div>
              </div>

              <button
                onClick={() => setRescheduleModalOpen(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form id="reschedule-form" onSubmit={handleConfirmReschedule} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 text-xs">
              {rescheduleError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{rescheduleError}</span>
                </div>
              )}

              {/* Session Selector (Pick which session to reschedule) */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Select Session to Reschedule *
                </label>
                <select
                  value={reschedulingSlot?.id || ''}
                  onChange={(e) => {
                    const sid = parseInt(e.target.value, 10);
                    const chosen = allReschedulableSessions.find(s => s.id === sid);
                    if (chosen) {
                      setReschedulingSlot(chosen);
                      setRescheduleStartTime(chosen.start_time ? chosen.start_time.substring(0, 5) : '17:00');
                      setRescheduleEndTime(chosen.end_time ? chosen.end_time.substring(0, 5) : '18:30');
                      setRescheduleError(null);
                    }
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-xs font-semibold"
                >
                  {allReschedulableSessions.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.subject_code}: {s.topic_title || s.subject_name} ({s.day_label || s.date} at {formatFriendlyTime(s.start_time)})
                    </option>
                  ))}
                </select>
              </div>

              {/* Session Info Preview */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-1.5">
                <div className="flex items-center gap-2">
                  <span 
                    className="font-mono font-bold px-2 py-0.5 rounded text-white text-[10px]"
                    style={{ backgroundColor: reschedulingSlot?.subject_color || '#4f46e5' }}
                  >
                    {reschedulingSlot?.subject_code}
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white text-xs">
                    {reschedulingSlot?.subject_name}
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {reschedulingSlot?.topic_title || 'General Subject Study'}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <span>Current: {reschedulingSlot?.formatted_date || reschedulingSlot?.date}</span>
                  <span>&bull;</span>
                  <span>{formatTimeRange(reschedulingSlot?.start_time, reschedulingSlot?.end_time)}</span>
                </div>
              </div>

              {/* Target Date */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 text-xs">
                    <CalendarDays className="w-3.5 h-3.5 text-amber-500" />
                    <span>New Scheduled Date *</span>
                  </label>
                  <span className="text-[10px] text-slate-400 font-medium">No past dates allowed</span>
                </div>
                <input
                  type="date"
                  min={getTodayDateStr()}
                  value={rescheduleDate}
                  onChange={(e) => {
                    const d = e.target.value;
                    const todayStr = getTodayDateStr();
                    if (d && d < todayStr) {
                      setRescheduleError("Cannot select a date that has already passed. Please choose today or an upcoming date.");
                      setRescheduleDate(todayStr);
                      return;
                    }
                    setRescheduleError(null);
                    setRescheduleDate(d);
                  }}
                  onBlur={(e) => {
                    const d = e.target.value;
                    const todayStr = getTodayDateStr();
                    if (!d || d < todayStr) {
                      setRescheduleDate(todayStr);
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-xs [color-scheme:light] dark:[color-scheme:dark] cursor-pointer"
                  required
                />
                {/* Quick Pick Date Pills */}
                <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                  <span className="text-[10px] text-slate-400 font-bold">Quick:</span>
                  <button
                    type="button"
                    onClick={() => {
                      setRescheduleError(null);
                      setRescheduleDate(getTodayDateStr());
                    }}
                    className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-amber-950 text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRescheduleError(null);
                      const tm = new Date();
                      tm.setDate(tm.getDate() + 1);
                      setRescheduleDate(tm.toISOString().split('T')[0]);
                    }}
                    className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-amber-950 text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    Tomorrow
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRescheduleError(null);
                      const tm = new Date();
                      tm.setDate(tm.getDate() + 3);
                      setRescheduleDate(tm.toISOString().split('T')[0]);
                    }}
                    className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-amber-950 text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    In 3 Days
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRescheduleError(null);
                      const tm = new Date();
                      tm.setDate(tm.getDate() + 7);
                      setRescheduleDate(tm.toISOString().split('T')[0]);
                    }}
                    className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-amber-950 text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    Next Week
                  </button>
                </div>
              </div>

              {/* Start & End Times + Live Duration */}
              <div className="space-y-1.5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Start Time *
                    </label>
                    <input
                      type="time"
                      value={rescheduleStartTime}
                      onChange={(e) => setRescheduleStartTime(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-xs font-mono"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      End Time *
                    </label>
                    <input
                      type="time"
                      value={rescheduleEndTime}
                      onChange={(e) => setRescheduleEndTime(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-xs font-mono"
                      required
                    />
                  </div>
                </div>

                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5 pt-0.5">
                  <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>Duration: <strong className="text-slate-700 dark:text-slate-200">{calculateDurationMinutes(rescheduleStartTime, rescheduleEndTime)} mins</strong></span>
                </div>
              </div>

              {/* Explanatory note */}
              <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-900/60 text-[11px] text-amber-800 dark:text-amber-200 leading-relaxed">
                <span className="font-bold block mb-0.5">📌 Rescheduling Note:</span>
                This preserves your subject, topic, and notes. The session status will be reset to <strong>Pending</strong> on the new date so you can study and complete it. Overlapping sessions are strictly prevented.
              </div>
            </form>

            {/* Modal Footer */}
            <div className="shrink-0 px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2.5 bg-slate-50/80 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setRescheduleModalOpen(false)}
                disabled={rescheduleSubmitting}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="reschedule-form"
                disabled={rescheduleSubmitting}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-md shadow-amber-500/20 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <CalendarDays className={`w-4 h-4 ${rescheduleSubmitting ? 'animate-spin' : ''}`} />
                <span>{rescheduleSubmitting ? 'Rescheduling...' : 'Confirm Reschedule'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}