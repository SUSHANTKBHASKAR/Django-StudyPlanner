import React, { useState, useRef, useMemo } from 'react';
import { 
  BookOpen, Plus, Check, Clock, Flame, Calendar, CalendarDays, ChevronRight, ChevronDown, ChevronUp, 
  X, Layers, Upload, FileText, Image as ImageIcon, Sparkles, ExternalLink, 
  CheckCircle2, ArrowRight, Edit2, Trash2, Play, Search, Filter, GraduationCap, 
  FileCheck, AlertCircle, Loader2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import api from '../api';

function HumanStudyIllustration({ className = "w-64 h-52" }) {
  return (
    <svg
      viewBox="0 0 420 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Student studying at desk illustration"
    >
      <defs>
        {/* Soft background glow */}
        <radialGradient id="studyBackGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#818cf8" stopOpacity="0.25" />
          <stop offset="60%" stopColor="#c7d2fe" stopOpacity="0.10" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        {/* Lamp beam gradient */}
        <linearGradient id="lampBeamGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#fef3c7" stopOpacity="0.03" />
        </linearGradient>
        {/* Laptop screen glow */}
        <linearGradient id="screenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#6366f1" />
        </linearGradient>
      </defs>

      {/* Background Ambience */}
      <circle cx="210" cy="150" r="130" fill="url(#studyBackGlow)" />

      {/* Floating Sparkles & Study Ideas */}
      <g opacity="0.85">
        {/* Star 1 */}
        <path d="M 90 70 L 92 75 L 97 77 L 92 79 L 90 84 L 88 79 L 83 77 L 88 75 Z" fill="#6366f1" />
        {/* Star 2 */}
        <path d="M 340 85 L 342 90 L 347 92 L 342 94 L 340 99 L 338 94 L 333 92 L 338 90 Z" fill="#f59e0b" />
        {/* Star 3 (small) */}
        <path d="M 315 50 L 316.5 53.5 L 320 55 L 316.5 56.5 L 315 60 L 313.5 56.5 L 310 55 L 313.5 53.5 Z" fill="#818cf8" />
        {/* Small floating bubble / circle */}
        <circle cx="105" cy="105" r="3" fill="#cbd5e1" />
        <circle cx="325" cy="120" r="2.5" fill="#cbd5e1" />

        {/* Floating Lightbulb idea above student */}
        <g transform="translate(225, 55)">
          <circle cx="12" cy="12" r="14" fill="#fef08a" opacity="0.6" />
          <circle cx="12" cy="12" r="8" fill="#fde047" />
          <path d="M 9 17 H 15 M 10 19 H 14" stroke="#d97706" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M 12 1 V 3 M 20 4 L 18.5 5.5 M 4 4 L 5.5 5.5 M 23 12 H 21 M 3 12 H 1" stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      </g>

      {/* Ergonomic Study Chair (Backrest & base) */}
      <g>
        {/* Chair Back Cushion */}
        <path
          d="M 148 135 C 142 165, 142 195, 150 220"
          stroke="#475569"
          strokeWidth="14"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M 148 135 C 142 165, 142 195, 150 220"
          stroke="#64748b"
          strokeWidth="10"
          strokeLinecap="round"
          fill="none"
        />
        {/* Chair Seat */}
        <ellipse cx="170" cy="225" rx="28" ry="7" fill="#334155" />
        {/* Chair Leg / Stand */}
        <rect x="168" y="228" width="5" height="42" fill="#64748b" rx="2" />
        {/* Chair Swivel Base */}
        <path d="M 150 270 Q 170 266 190 270" stroke="#475569" strokeWidth="4" strokeLinecap="round" fill="none" />
      </g>

      {/* Student Character */}
      <g>
        {/* Torso / Hoodie */}
        <path
          d="M 168 172 C 158 186, 156 218, 160 230 L 212 230 C 215 212, 212 188, 204 172 Z"
          fill="#4f46e5"
        />
        {/* Hoodie highlight & seam */}
        <path d="M 178 174 C 182 184, 192 184, 196 174" stroke="#818cf8" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M 187 184 V 205" stroke="#4338ca" strokeWidth="2" strokeLinecap="round" />

        {/* Neck */}
        <rect x="180" y="155" width="12" height="18" rx="3" fill="#fed7aa" />

        {/* Head / Face */}
        <ellipse cx="187" cy="140" rx="17" ry="19" fill="#fed7aa" />
        {/* Cheerful eye looking at laptop */}
        <ellipse cx="193" cy="140" rx="2" ry="2.5" fill="#1e293b" />
        {/* Eye twinkle */}
        <circle cx="193.5" cy="139" r="0.7" fill="#ffffff" />
        {/* Eyebrow */}
        <path d="M 190 134 Q 194 133 198 135" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        {/* Gentle smiling mouth */}
        <path d="M 190 148 Q 194 152 198 147" stroke="#dc2626" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        {/* Rosy blush */}
        <ellipse cx="193" cy="145" rx="3.5" ry="2" fill="#fb7185" opacity="0.45" />

        {/* Stylized Modern Hair */}
        <path
          d="M 169 138 C 168 116, 182 110, 198 113 C 208 115, 211 126, 209 137 C 204 131, 197 128, 188 128 C 178 128, 172 133, 169 138 Z"
          fill="#1e293b"
        />

        {/* Sleek Over-ear Study Headphones */}
        <path
          d="M 174 140 C 174 122, 200 122, 200 140"
          stroke="#06b6d4"
          strokeWidth="3.5"
          fill="none"
          strokeLinecap="round"
        />
        {/* Headphone Ear Cushions */}
        <rect x="171" y="134" width="5" height="13" rx="2.5" fill="#0891b2" />
        <rect x="198" y="134" width="5" height="13" rx="2.5" fill="#0891b2" />

        {/* Arm reaching toward laptop keyboard */}
        <path
          d="M 196 182 C 208 192, 222 198, 242 208"
          stroke="#4338ca"
          strokeWidth="10"
          strokeLinecap="round"
          fill="none"
        />
        {/* Hand on trackpad / keyboard */}
        <circle cx="244" cy="209" r="5" fill="#fed7aa" />
      </g>

      {/* Desk Lamp Beam Cone */}
      <polygon points="123,158 230,222 120,222" fill="url(#lampBeamGrad)" />

      {/* Study Desk */}
      <g>
        {/* Table top slab with rounded edges */}
        <rect x="60" y="218" width="300" height="12" rx="6" fill="#e2e8f0" />
        <rect x="65" y="220" width="290" height="4" rx="2" fill="#cbd5e1" />
        {/* Modern angled desk legs */}
        <line x1="85" y1="230" x2="72" y2="285" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
        <line x1="335" y1="230" x2="348" y2="285" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
        {/* Floor shadow */}
        <ellipse cx="210" cy="286" rx="145" ry="6" fill="#cbd5e1" opacity="0.4" />
      </g>

      {/* Modern Angled Desk Lamp on Left */}
      <g>
        {/* Lamp Base */}
        <ellipse cx="102" cy="219" rx="12" ry="3.5" fill="#64748b" />
        {/* Lamp lower arm */}
        <line x1="102" y1="219" x2="106" y2="175" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
        {/* Joint knob */}
        <circle cx="106" cy="175" r="3.5" fill="#d97706" />
        {/* Lamp upper arm */}
        <line x1="106" y1="175" x2="124" y2="152" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
        {/* Lamp shade */}
        <path d="M 120 144 L 138 155 L 131 165 L 113 154 Z" fill="#ea580c" />
        {/* Lamp bulb glow */}
        <circle cx="123" cy="158" r="3.5" fill="#fef08a" />
      </g>

      {/* Open Laptop on Desk */}
      <g>
        {/* Laptop Base */}
        <polygon points="220,220 278,220 272,216 226,216" fill="#94a3b8" />
        {/* Laptop Screen Bezel */}
        <polygon points="236,216 284,166 278,164 231,214" fill="#1e293b" />
        {/* Illuminated Screen Canvas */}
        <polygon points="238,214 282,168 277,166 234,212" fill="url(#screenGrad)" />
        {/* Syllabus / Code Mockup Lines on Screen */}
        <line x1="244" y1="206" x2="262" y2="187" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" opacity="0.9" />
        <line x1="248" y1="208" x2="268" y2="189" stroke="#fef08a" strokeWidth="1.8" strokeLinecap="round" opacity="0.9" />
        <line x1="254" y1="210" x2="274" y2="191" stroke="#a7f3d0" strokeWidth="1.8" strokeLinecap="round" opacity="0.9" />
      </g>

      {/* Potted Succulent Plant on Left Desk */}
      <g>
        {/* Pot */}
        <polygon points="74,218 88,218 86,204 76,204" fill="#fb923c" />
        {/* Succulent Leaves */}
        <ellipse cx="81" cy="201" rx="4.5" ry="8" fill="#10b981" />
        <ellipse cx="78" cy="201" rx="4" ry="7" fill="#059669" transform="rotate(-25 78 201)" />
        <ellipse cx="84" cy="201" rx="4" ry="7" fill="#34d399" transform="rotate(25 84 201)" />
      </g>

      {/* Steaming Coffee Mug */}
      <g>
        <rect x="138" y="206" width="13" height="13" rx="2.5" fill="#f43f5e" />
        {/* Mug handle */}
        <path d="M 138 209 C 133 209, 133 216, 138 216" stroke="#f43f5e" strokeWidth="2" fill="none" strokeLinecap="round" />
        {/* Curling Steam */}
        <path d="M 142 203 C 141 199, 145 197, 143 193" stroke="#cbd5e1" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        <path d="M 147 202 C 148 198, 145 196, 148 192" stroke="#cbd5e1" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      </g>

      {/* Stack of Colorful Textbooks on Right */}
      <g>
        {/* Book 1 (bottom, indigo) */}
        <rect x="294" y="208" width="46" height="10" rx="2" fill="#4f46e5" />
        {/* Book 2 (middle, rose) */}
        <rect x="297" y="198" width="41" height="9" rx="2" fill="#e11d48" />
        {/* Book 3 (top, emerald) */}
        <rect x="300" y="190" width="37" height="8" rx="2" fill="#059669" />
        {/* Bookmark ribbon */}
        <path d="M 318 208 L 318 218 L 321 216 L 324 218 L 324 208" fill="#facc15" />
      </g>
    </svg>
  );
}

export default function CurriculumModule({ subjects = [], onRefresh, onLaunchFocus }) {
  const [selectedSubjectId, setSelectedSubjectId] = useState(subjects[0]?.id || null);
  const [courseSearchQuery, setCourseSearchQuery] = useState('');
  const [topicSearchQuery, setTopicSearchQuery] = useState('');
  const [topicFilterStatus, setTopicFilterStatus] = useState('all'); // 'all' | 'pending' | 'completed'

  // Accordion state: map of chapterId -> boolean (default true for expanded)
  const [expandedChapters, setExpandedChapters] = useState({});

  // Modal visibility states
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [showEditSubject, setShowEditSubject] = useState(false);
  const [editSubjectData, setEditSubjectData] = useState(null);
  const [showAddChapter, setShowAddChapter] = useState(false);
  const [showAddTopic, setShowAddTopic] = useState(null); // holds chapter object

  // Syllabus Document Ingestion States
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadTargetSubjectId, setUploadTargetSubjectId] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [parsedSyllabusResult, setParsedSyllabusResult] = useState(null);
  const [uploadedDocRecord, setUploadedDocRecord] = useState(null);
  const [isImporting, setIsImporting] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [addSubjectError, setAddSubjectError] = useState('');
  const [editSubjectError, setEditSubjectError] = useState('');
  const [addSubjectUncertain, setAddSubjectUncertain] = useState(null);
  const [editSubjectUncertain, setEditSubjectUncertain] = useState(null);
  const fileInputRef = useRef(null);

  // Async Button Spinning / Action States
  const [isSubmittingCourse, setIsSubmittingCourse] = useState(false);
  const [isUpdatingCourse, setIsUpdatingCourse] = useState(false);
  const [isDeletingCourse, setIsDeletingCourse] = useState(false);
  const [deletingChapterId, setDeletingChapterId] = useState(null);
  const [deletingTopicId, setDeletingTopicId] = useState(null);
  const [isSubmittingChapter, setIsSubmittingChapter] = useState(false);
  const [isSubmittingTopic, setIsSubmittingTopic] = useState(false);
  const [togglingTopicId, setTogglingTopicId] = useState(null);
  const [isGeneratingSyllabus, setIsGeneratingSyllabus] = useState(false);

  // Current date string in YYYY-MM-DD for min date constraint (no past dates or previous years)
  const todayStr = useMemo(() => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }, []);

  // Optimistic topic completion map so the circle toggle is INSTANT on click
  const [optimisticTopicMap, setOptimisticTopicMap] = useState({});

  // Dynamic AI 6-Unit Syllabus Reset & Preview States
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetTargetSubject, setResetTargetSubject] = useState(null);
  const [resetPreviewUnits, setResetPreviewUnits] = useState(null);
  const [isResetPreviewLoading, setIsResetPreviewLoading] = useState(false);
  const [isResetApplying, setIsResetApplying] = useState(false);
  const [resetModalError, setResetModalError] = useState('');

  function handleOpenResetModal(subj) {
    if (!subj) return;
    setResetTargetSubject(subj);
    setResetPreviewUnits(null);
    setResetModalError('');
    setShowResetModal(true);
  }

  async function handleFetchResetPreview() {
    if (!resetTargetSubject) return;
    setIsResetPreviewLoading(true);
    setResetModalError('');
    try {
      const res = await api.post(`/curriculum/subjects/${resetTargetSubject.id}/generate-default-syllabus/`, {
        preview: true,
        semester: resetTargetSubject.semester || 1,
        university: resetTargetSubject.university || ''
      });
      if (res.data?.units && res.data.units.length === 6) {
        setResetPreviewUnits(res.data.units);
      } else {
        setResetModalError('AI syllabus generator did not return exactly 6 valid units. Existing syllabus was preserved.');
      }
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to preview AI syllabus. Your existing syllabus was preserved intact.';
      setResetModalError(msg);
    } finally {
      setIsResetPreviewLoading(false);
    }
  }

  async function handleApplyResetSyllabus() {
    if (!resetTargetSubject) return;
    setIsResetApplying(true);
    setResetModalError('');
    try {
      await api.post(`/curriculum/subjects/${resetTargetSubject.id}/generate-default-syllabus/`, {
        force: true,
        semester: resetTargetSubject.semester || 1,
        university: resetTargetSubject.university || ''
      });
      confetti({ particleCount: 65, spread: 70, origin: { y: 0.6 } });
      setShowResetModal(false);
      setResetPreviewUnits(null);
      onRefresh();
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to generate dynamic 6-unit syllabus. Your existing syllabus was preserved intact.';
      setResetModalError(msg);
    } finally {
      setIsResetApplying(false);
    }
  }

  async function handleGenerateDefaultSyllabus(subjectId, force = false) {
    if (!subjectId) return;
    setIsGeneratingSyllabus(true);
    try {
      await api.post(`/curriculum/subjects/${subjectId}/generate-default-syllabus/`, { force });
      confetti({ particleCount: 55, spread: 65, origin: { y: 0.6 } });
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.error || "Error generating dynamic 6-unit syllabus. Existing syllabus was preserved.");
    } finally {
      setIsGeneratingSyllabus(false);
    }
  }

  const [newSubj, setNewSubj] = useState({
    name: '', code: '', category: 'technical', semester: 1, academic_year: '', university: '', credit_hours: 4, difficulty: 3, importance: 4, exam_date: '', color: '#4F46E5', target_grade: 'A'
  });
  const [isSwitchingSemester, setIsSwitchingSemester] = useState(false);

  async function handleSwitchSemester(targetSem) {
    if (!activeSubject || isSwitchingSemester) return;
    const target = parseInt(targetSem, 10);
    if (isNaN(target) || target < 1 || target > 12) return;
    if (target === (activeSubject.semester || 1)) return;

    setIsSwitchingSemester(true);
    try {
      const res = await api.post(`/curriculum/subjects/${activeSubject.id}/switch-semester/`, {
        semester: target,
        university: activeSubject.university || '',
        academic_year: activeSubject.academic_year || ''
      });
      if (res.data?.id) {
        setSelectedSubjectId(res.data.id);
      }
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.error || "Failed to switch semester. Please try again.");
    } finally {
      setIsSwitchingSemester(false);
    }
  }

  const [newChapterTitle, setNewChapterTitle] = useState('');
  const [newTopic, setNewTopic] = useState({
    title: '', estimated_minutes: 45, notes: ''
  });

  // Color options for courses
  const COLOR_PALETTE = [
    { label: 'Indigo', hex: '#4F46E5' },
    { label: 'Violet', hex: '#7C3AED' },
    { label: 'Sky', hex: '#0284C7' },
    { label: 'Emerald', hex: '#059669' },
    { label: 'Amber', hex: '#D97706' },
    { label: 'Rose', hex: '#E11D48' },
  ];

  // Resolve current active subject
  const currentSubjectId = selectedSubjectId || subjects[0]?.id || null;
  const activeSubject = subjects.find(s => s.id === currentSubjectId) || subjects[0] || null;

  // Filtered course list
  const filteredSubjects = useMemo(() => {
    if (!courseSearchQuery.trim()) return subjects;
    const q = courseSearchQuery.toLowerCase();
    return subjects.filter(s => 
      s.name?.toLowerCase().includes(q) || 
      s.code?.toLowerCase().includes(q)
    );
  }, [subjects, courseSearchQuery]);

  // Overall Global Curriculum Stats
  const globalStats = useMemo(() => {
    let totalTopics = 0;
    let completedTopics = 0;
    let totalMinutes = 0;

    subjects.forEach(s => {
      s.chapters?.forEach(ch => {
        ch.topics?.forEach(t => {
          totalTopics += 1;
          const isDone = optimisticTopicMap[t.id] !== undefined ? optimisticTopicMap[t.id] : Boolean(t.is_completed);
          if (isDone) completedTopics += 1;
          totalMinutes += (t.estimated_minutes || 45);
        });
      });
    });

    const progressPct = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;
    return {
      totalSubjects: subjects.length,
      totalTopics,
      completedTopics,
      progressPct,
      totalHours: (totalMinutes / 60).toFixed(1)
    };
  }, [subjects, optimisticTopicMap]);

  // Active Subject Detailed Stats
  const activeSubjectStats = useMemo(() => {
    if (!activeSubject) return { totalTopics: 0, completedTopics: 0, progress: 0, totalHours: 0 };
    let total = 0;
    let done = 0;
    let minutes = 0;

    activeSubject.chapters?.forEach(ch => {
      ch.topics?.forEach(t => {
        total += 1;
        const isCompleted = optimisticTopicMap[t.id] !== undefined 
          ? optimisticTopicMap[t.id] 
          : Boolean(t.is_completed);
        if (isCompleted) done += 1;
        minutes += (t.estimated_minutes || 45);
      });
    });

    const progress = total > 0 ? Math.round((done / total) * 100) : 0;
    return {
      totalTopics: total,
      completedTopics: done,
      progress,
      totalHours: (minutes / 60).toFixed(1)
    };
  }, [activeSubject, optimisticTopicMap]);

  // Toggle chapter accordion expand/collapse
  function toggleChapter(chapterId) {
    setExpandedChapters(prev => ({
      ...prev,
      [chapterId]: prev[chapterId] === false ? true : false
    }));
  }

  function setAllChaptersExpanded(expand) {
    if (!activeSubject?.chapters) return;
    const next = {};
    activeSubject.chapters.forEach(ch => {
      next[ch.id] = expand;
    });
    setExpandedChapters(next);
  }

  async function handleToggleTopic(topicId, currentCompletionStatus) {
    const nextStatus = !currentCompletionStatus;
    setOptimisticTopicMap(prev => ({ ...prev, [topicId]: nextStatus }));
    setTogglingTopicId(topicId);

    try {
      await api.post(`/curriculum/topics/${topicId}/toggle/`);
      onRefresh();
    } catch (err) {
      console.error("Toggle topic error:", err);
      setOptimisticTopicMap(prev => ({ ...prev, [topicId]: currentCompletionStatus }));
    } finally {
      setTogglingTopicId(null);
    }
  }

  async function handleCreateSubject(e, confirmUncertain = false) {
    if (e && e.preventDefault) e.preventDefault();
    setAddSubjectError('');
    if (!confirmUncertain) {
      setAddSubjectUncertain(null);
    }

    const cleanName = (newSubj.name || '').trim();
    if (!cleanName) {
      setAddSubjectError('Please enter a course name.');
      return;
    }

    // Pre-flight validation for exam_date
    if (newSubj.exam_date && newSubj.exam_date < todayStr) {
      setAddSubjectError('Exam date cannot be in the past or previous years. Please select today or a future date.');
      return;
    }

    // Pre-flight validation for credit_hours
    let ch = parseInt(newSubj.credit_hours, 10);
    if (isNaN(ch) || ch < 1) ch = 4;
    else if (ch > 5) ch = 5;

    const sem = parseInt(newSubj.semester, 10);
    const validSem = isNaN(sem) || sem < 1 ? 1 : sem > 12 ? 12 : sem;

    const diff = parseInt(newSubj.difficulty, 10);
    const validDiff = isNaN(diff) || diff < 1 ? 3 : diff > 5 ? 5 : diff;

    setIsSubmittingCourse(true);
    try {
      const res = await api.post('/curriculum/subjects/', {
        ...newSubj,
        name: cleanName,
        semester: validSem,
        academic_year: (newSubj.academic_year || '').trim(),
        university: (newSubj.university || '').trim(),
        credit_hours: ch,
        difficulty: validDiff,
        confirm_uncertain: confirmUncertain,
      });
      setShowAddSubject(false);
      setAddSubjectUncertain(null);
      setNewSubj({ name: '', code: '', category: 'technical', semester: 1, academic_year: '', university: '', credit_hours: 4, difficulty: 3, importance: 4, exam_date: '', color: '#4F46E5', target_grade: 'A' });
      if (res.data?.id) setSelectedSubjectId(res.data.id);
      onRefresh();
    } catch (err) {
      const data = err.response?.data;
      if (data?.is_uncertain && !confirmUncertain) {
        setAddSubjectUncertain(data);
      } else {
        let errMsg = data?.error;
        if (!errMsg && data && typeof data === 'object') {
          const entries = Object.entries(data);
          if (entries.length > 0) {
            const [field, val] = entries[0];
            const msg = Array.isArray(val) ? val[0] : val;
            errMsg = `${field.charAt(0).toUpperCase() + field.slice(1)}: ${msg}`;
          }
        }
        setAddSubjectError(errMsg || "Could not save course. Please check the entered fields.");
      }
    } finally {
      setIsSubmittingCourse(false);
    }
  }

  async function handleUpdateSubject(e, confirmUncertain = false) {
    if (e && e.preventDefault) e.preventDefault();
    if (!editSubjectData) return;
    setEditSubjectError('');
    if (!confirmUncertain) {
      setEditSubjectUncertain(null);
    }

    const cleanName = (editSubjectData.name || '').trim();
    if (!cleanName) {
      setEditSubjectError('Please enter a course name.');
      return;
    }

    // Pre-flight validation for exam_date
    if (editSubjectData.exam_date && editSubjectData.exam_date < todayStr) {
      setEditSubjectError('Exam date cannot be in the past or previous years. Please select today or a future date.');
      return;
    }

    // Pre-flight validation for credit_hours
    let ch = parseInt(editSubjectData.credit_hours, 10);
    if (isNaN(ch) || ch < 1) ch = 4;
    else if (ch > 5) ch = 5;

    const sem = parseInt(editSubjectData.semester, 10);
    const validSem = isNaN(sem) || sem < 1 ? 1 : sem > 12 ? 12 : sem;

    const diff = parseInt(editSubjectData.difficulty, 10);
    const validDiff = isNaN(diff) || diff < 1 ? 3 : diff > 5 ? 5 : diff;

    setIsUpdatingCourse(true);
    try {
      await api.patch(`/curriculum/subjects/${editSubjectData.id}/`, {
        ...editSubjectData,
        name: cleanName,
        semester: validSem,
        academic_year: (editSubjectData.academic_year || '').trim(),
        university: (editSubjectData.university || '').trim(),
        credit_hours: ch,
        difficulty: validDiff,
        confirm_uncertain: confirmUncertain,
      });
      setShowEditSubject(false);
      setEditSubjectUncertain(null);
      onRefresh();
    } catch (err) {
      const data = err.response?.data;
      if (data?.is_uncertain && !confirmUncertain) {
        setEditSubjectUncertain(data);
      } else {
        let errMsg = data?.error;
        if (!errMsg && data && typeof data === 'object') {
          const entries = Object.entries(data);
          if (entries.length > 0) {
            const [field, val] = entries[0];
            const msg = Array.isArray(val) ? val[0] : val;
            errMsg = `${field.charAt(0).toUpperCase() + field.slice(1)}: ${msg}`;
          }
        }
        setEditSubjectError(errMsg || "Could not update course. Please check the entered fields.");
      }
    } finally {
      setIsUpdatingCourse(false);
    }
  }

  async function handleDeleteSubject(subjectId) {
    const subj = subjects.find(s => s.id === subjectId) || activeSubject;
    const subjName = subj ? `${subj.code ? subj.code + ' - ' : ''}${subj.name}` : 'this course';
    if (!window.confirm(`Are you sure you want to delete ${subjName} and all its chapters/topics? This action cannot be undone.`)) {
      return;
    }
    setIsDeletingCourse(true);
    try {
      await api.delete(`/curriculum/subjects/${subjectId}/`);
      setShowEditSubject(false);
      const remaining = subjects.filter(s => s.id !== subjectId);
      if (remaining.length > 0) {
        setSelectedSubjectId(remaining[0].id);
      } else {
        setSelectedSubjectId(null);
      }
      onRefresh();
    } catch (err) {
      alert("Error deleting course");
    } finally {
      setIsDeletingCourse(false);
    }
  }

  async function handleDeleteChapter(chapterId, chapterTitle = '') {
    const label = chapterTitle ? `chapter "${chapterTitle}"` : 'this chapter';
    if (!window.confirm(`Are you sure you want to delete ${label} and all its topics?`)) {
      return;
    }
    setDeletingChapterId(chapterId);
    try {
      await api.delete(`/curriculum/chapters/${chapterId}/`);
      onRefresh();
    } catch (err) {
      alert("Error deleting chapter");
    } finally {
      setDeletingChapterId(null);
    }
  }

  async function handleDeleteTopic(topicId, topicTitle = '') {
    const label = topicTitle ? `topic "${topicTitle}"` : 'this topic';
    if (!window.confirm(`Are you sure you want to delete ${label}?`)) {
      return;
    }
    setDeletingTopicId(topicId);
    try {
      await api.delete(`/curriculum/topics/${topicId}/`);
      onRefresh();
    } catch (err) {
      alert("Error deleting topic");
    } finally {
      setDeletingTopicId(null);
    }
  }

  async function handleCreateChapter(e) {
    e.preventDefault();
    if (!activeSubject) return;
    setIsSubmittingChapter(true);
    try {
      await api.post(`/curriculum/subjects/${activeSubject.id}/chapters/`, { title: newChapterTitle });
      setShowAddChapter(false);
      setNewChapterTitle('');
      onRefresh();
    } catch (err) {
      alert("Error adding chapter");
    } finally {
      setIsSubmittingChapter(false);
    }
  }

  async function handleCreateTopic(e) {
    e.preventDefault();
    if (!showAddTopic) return;
    setIsSubmittingTopic(true);
    try {
      await api.post(`/curriculum/chapters/${showAddTopic.id}/topics/`, newTopic);
      setShowAddTopic(null);
      setNewTopic({ title: '', estimated_minutes: 45, notes: '' });
      onRefresh();
    } catch (err) {
      alert("Error adding topic");
    } finally {
      setIsSubmittingTopic(false);
    }
  }

  // --- SYLLABUS DOCUMENT INGESTION HANDLERS ---
  async function handleUploadAndParse(e) {
    e.preventDefault();
    if (!uploadFile) return;
    setUploadError('');

    const formData = new FormData();
    formData.append('file', uploadFile);
    if (uploadTargetSubjectId) {
      formData.append('subject_id', uploadTargetSubjectId);
    }

    setIsExtracting(true);
    try {
      const res = await api.post('/curriculum/upload-syllabus/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setUploadedDocRecord(res.data.document);
      setParsedSyllabusResult(res.data.parsed);
    } catch (err) {
      const errMsg = err.response?.data?.error || "Error analyzing document. Please upload an authentic academic syllabus or study outline.";
      setUploadError(errMsg);
    } finally {
      setIsExtracting(false);
    }
  }

  async function handleConfirmImport() {
    if (!parsedSyllabusResult) return;
    setIsImporting(true);
    try {
      const payload = {
        document_id: uploadedDocRecord?.id,
        subject_id: uploadTargetSubjectId || null,
        course_name: parsedSyllabusResult.course_name,
        course_code: parsedSyllabusResult.course_code,
        credit_hours: parsedSyllabusResult.credit_hours || 4,
        difficulty: parsedSyllabusResult.difficulty || 3,
        chapters: parsedSyllabusResult.chapters || [],
        confirm_uncertain: true
      };

      const res = await api.post('/curriculum/confirm-syllabus-import/', payload);
      confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
      setShowUploadModal(false);
      setUploadFile(null);
      setParsedSyllabusResult(null);
      setUploadedDocRecord(null);
      if (res.data?.subject?.id) {
        setSelectedSubjectId(res.data.subject.id);
      }
      onRefresh();
    } catch (err) {
      alert("Error importing syllabus into curriculum.");
    } finally {
      setIsImporting(false);
    }
  }

  return (
    <div className="space-y-4">
      
      {/* 1. Sleek, Compact Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1 border-b border-slate-200/60">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
              Syllabus & Course Modules
            </h1>
            <span className="text-[11px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full hidden sm:inline">
              {globalStats.totalSubjects} Courses &bull; {globalStats.totalTopics} Topics
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Auto-extract chapters & topics from college syllabi (PDF / Image) or customize modules and track mastery.
          </p>
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              setUploadTargetSubjectId(activeSubject?.id || '');
              setShowUploadModal(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-bold rounded-lg text-xs shadow-xs transition-all cursor-pointer active:scale-98"
            title="Upload syllabus PDF or image to parse chapters with AI"
          >
            <Sparkles className="w-3.5 h-3.5 text-violet-200" />
            <span>Upload College Syllabus</span>
          </button>

          <button
            onClick={() => setShowAddSubject(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 font-bold border border-slate-200 rounded-lg text-xs transition-all cursor-pointer active:scale-98 shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5 text-slate-500" />
            <span>Add Course</span>
          </button>
        </div>
      </div>

      {/* 2. Micro Global Metrics Strip (Super Compact & Clean) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
        <div className="py-2 px-3 bg-white rounded-xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Courses</span>
          <span className="font-extrabold text-slate-900 text-sm">{globalStats.totalSubjects} enrolled</span>
        </div>
        <div className="py-2 px-3 bg-white rounded-xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Topics</span>
          <span className="font-extrabold text-slate-900 text-sm">{globalStats.totalTopics}</span>
        </div>
        <div className="py-2 px-3 bg-white rounded-xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Mastery</span>
          <span className="font-extrabold text-emerald-600 text-sm">{globalStats.completedTopics} done ({globalStats.progressPct}%)</span>
        </div>
        <div className="py-2 px-3 bg-white rounded-xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Est. Study Load</span>
          <span className="font-extrabold text-indigo-600 text-sm">~{globalStats.totalHours} hrs</span>
        </div>
      </div>

      {/* 3. Main Workspace: Sidebar + Detailed Subject Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        
        {/* Left: Courses Navigation Sidebar (4 of 12 Cols) */}
        <div className="lg:col-span-4 space-y-2.5">
          
          {/* Courses Header */}
          <div className="flex items-center justify-between px-0.5">
            <span className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider">
              Enrolled Courses ({subjects.length})
            </span>
          </div>

          {/* Search Input with Proper Padding & Clear Icon */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by code or course name..."
              value={courseSearchQuery}
              onChange={(e) => setCourseSearchQuery(e.target.value)}
              className="w-full pl-9 pr-8 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-2xs"
            />
            {courseSearchQuery && (
              <button
                type="button"
                onClick={() => setCourseSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
                title="Clear course search"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Compact Courses List */}
          <div className="space-y-1.5">
            {filteredSubjects.map((subj) => {
              const isSelected = activeSubject?.id === subj.id;
              const docCount = subj.documents?.length || 0;
              const subjColor = subj.color_code || subj.color || '#4F46E5';

              return (
                <div
                  key={subj.id}
                  onClick={() => setSelectedSubjectId(subj.id)}
                  className={`group relative p-3 rounded-xl border transition-all cursor-pointer overflow-hidden ${
                    isSelected 
                      ? 'bg-white border-indigo-500/80 shadow-xs ring-1 ring-indigo-500/15' 
                      : 'bg-white/90 hover:bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {/* Active Indicator Stripe */}
                  <div 
                    className={`absolute left-0 top-0 bottom-0 w-1 transition-all ${
                      isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-40'
                    }`}
                    style={{ backgroundColor: subjColor }}
                  />

                  {/* Header Row: Code, PDF tag, Priority Score */}
                  <div className="flex items-center justify-between gap-1.5 pl-1">
                    <div className="flex items-center gap-1.5">
                      <span 
                        className="w-2 h-2 rounded-full shrink-0" 
                        style={{ backgroundColor: subjColor }}
                      />
                      <span className="font-mono font-bold text-xs text-slate-900 bg-slate-100 px-1.5 py-0.2 rounded">
                        {subj.code}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      {docCount > 0 && (
                        <span 
                          className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-violet-50 text-violet-700 border border-violet-100 flex items-center gap-0.5"
                          title="College syllabus file attached"
                        >
                          <FileCheck className="w-2.5 h-2.5" />
                          <span>PDF</span>
                        </span>
                      )}
                      
                      <span 
                        className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-50 text-amber-800 border border-amber-100 flex items-center gap-0.5"
                        title="AI Workload Priority Score"
                      >
                        <Flame className="w-2.5 h-2.5 text-amber-500" />
                        <span>{subj.ai_priority_score}</span>
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteSubject(subj.id);
                        }}
                        className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                        title={`Delete ${subj.code || subj.name}`}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Course Name */}
                  <h3 className="text-xs font-bold text-slate-900 mt-1 pl-1 line-clamp-1 leading-snug">
                    {subj.name}
                  </h3>

                  {/* Micro Progress Bar & Quick Details */}
                  <div className="mt-2 pl-1 space-y-1">
                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
                      <span>Sem {subj.semester || 1} &bull; {subj.total_topics_count || 0} topics &bull; {subj.credit_hours} Credits</span>
                      <span className="font-bold text-slate-700">{subj.progress_percentage || 0}%</span>
                    </div>
                    <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-300"
                        style={{ 
                          width: `${subj.progress_percentage || 0}%`, 
                          backgroundColor: subjColor 
                        }}
                      />
                    </div>
                  </div>

                  {/* Exam Date Pill if scheduled */}
                  {subj.exam_date && (
                    <div className="mt-1.5 pl-1 pt-1.5 border-t border-slate-100 flex items-center justify-between text-[9px]">
                      <span className="text-rose-600 font-bold flex items-center gap-1">
                        <Calendar className="w-2.5 h-2.5 text-rose-500" />
                        <span>Exam: {subj.exam_date}</span>
                      </span>
                      <span className="text-slate-400">Diff: {subj.difficulty}/5</span>
                    </div>
                  )}
                </div>
              );
            })}

            {filteredSubjects.length === 0 && (
              <div className="p-6 text-center bg-white rounded-xl border border-dashed border-slate-200 space-y-2">
                <BookOpen className="w-6 h-6 mx-auto text-slate-300" />
                <p className="text-xs text-slate-500">No courses match your search.</p>
                <button 
                  onClick={() => { setCourseSearchQuery(''); setShowAddSubject(true); }}
                  className="px-3 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-lg text-xs transition-colors cursor-pointer"
                >
                  + Add New Course
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Detailed Syllabus Modules & Active Course Hub (8 of 12 Cols) */}
        <div className="lg:col-span-8 space-y-3">
          {activeSubject ? (
            <div className="space-y-3">
              
              {/* Active Subject Compact Hero Card */}
              <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-4 sm:p-5 shadow-xs border border-slate-800">
                {/* Background ambient glow */}
                <div 
                  className="absolute -right-12 -top-12 w-44 h-44 rounded-full blur-2xl opacity-20 pointer-events-none"
                  style={{ backgroundColor: activeSubject.color_code || '#6366f1' }}
                />

                <div className="relative z-10 space-y-2.5">
                  {/* Top Bar: Code, Credits, Priority, and Quick Actions */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold text-xs bg-white/10 text-indigo-200 px-2 py-0.5 rounded-md border border-white/10">
                        {activeSubject.code}
                      </span>
                      <span className="text-[11px] font-semibold bg-white/10 text-slate-200 px-2 py-0.5 rounded-md border border-white/10">
                        {activeSubject.credit_hours} Credits
                      </span>
                      <div className="relative inline-flex items-center">
                        <select
                          value={activeSubject.semester || 1}
                          disabled={isSwitchingSemester}
                          onChange={(e) => handleSwitchSemester(e.target.value)}
                          className="text-[11px] font-bold bg-indigo-900/80 hover:bg-indigo-800 text-indigo-100 pl-2 pr-6 py-0.5 rounded-md border border-indigo-400/40 cursor-pointer appearance-none transition-colors"
                          title="Switch course semester (loads or generates semester-specific syllabus)"
                        >
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((s) => (
                            <option key={s} value={s} className="bg-slate-900 text-white">
                              Semester {s}
                            </option>
                          ))}
                        </select>
                        {isSwitchingSemester ? (
                          <Loader2 className="w-3 h-3 text-indigo-300 animate-spin absolute right-1.5 pointer-events-none" />
                        ) : (
                          <ChevronDown className="w-3 h-3 text-indigo-300 absolute right-1.5 pointer-events-none" />
                        )}
                      </div>
                      {activeSubject.academic_year && (
                        <span className="text-[11px] font-medium bg-white/10 text-slate-200 px-2 py-0.5 rounded-md border border-white/10 flex items-center gap-1">
                          <span>📅</span>
                          <span className="truncate max-w-[150px]">{activeSubject.academic_year}</span>
                        </span>
                      )}
                      {activeSubject.university && (
                        <span className="text-[11px] font-medium bg-white/10 text-slate-200 px-2 py-0.5 rounded-md border border-white/10 flex items-center gap-1">
                          <span>🏛️</span>
                          <span className="truncate max-w-[150px]">{activeSubject.university}</span>
                        </span>
                      )}
                      <span className="text-[10px] font-bold bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-md border border-amber-500/30 flex items-center gap-1">
                        <Flame className="w-3 h-3 text-amber-400" />
                        <span>Priority Score: {activeSubject.ai_priority_score}</span>
                      </span>
                    </div>

                    {/* Action buttons inside banner */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setEditSubjectData({
                            id: activeSubject.id,
                            name: activeSubject.name,
                            code: activeSubject.code,
                            category: activeSubject.category || 'technical',
                            semester: activeSubject.semester || 1,
                            academic_year: activeSubject.academic_year || '',
                            university: activeSubject.university || '',
                            credit_hours: activeSubject.credit_hours,
                            difficulty: activeSubject.difficulty,
                            exam_date: activeSubject.exam_date || ''
                          });
                          setShowEditSubject(true);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-bold border border-white/15 transition-all cursor-pointer"
                        title="Edit course name, code, or details"
                      >
                        <Edit2 className="w-3 h-3 text-indigo-300" />
                        <span>Edit Course</span>
                      </button>

                      <button
                        onClick={() => setShowAddChapter(true)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg text-xs font-bold shadow-2xs transition-all cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add Chapter</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteSubject(activeSubject.id)}
                        disabled={isDeletingCourse}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-500/20 hover:bg-rose-500/35 text-rose-200 hover:text-white rounded-lg text-xs font-bold border border-rose-400/30 transition-all cursor-pointer disabled:opacity-60"
                        title="Delete this course and all its chapters"
                      >
                        {isDeletingCourse ? (
                          <Loader2 className="w-3 h-3 text-rose-300 animate-spin" />
                        ) : (
                          <Trash2 className="w-3 h-3 text-rose-300" />
                        )}
                        <span className="hidden sm:inline">Delete Course</span>
                      </button>
                    </div>
                  </div>

                  {/* Course Title */}
                  <div>
                    <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                      {activeSubject.name}
                    </h2>
                    {activeSubject.exam_date && (
                      <div className="flex items-center gap-1 text-[11px] text-rose-300 font-semibold mt-0.5">
                        <Calendar className="w-3 h-3 text-rose-400" />
                        <span>Scheduled Exam: {activeSubject.exam_date}</span>
                      </div>
                    )}
                  </div>

                  {/* Compact Progress Row */}
                  <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-3 text-[11px]">
                      <span className="text-slate-300">
                        Topics: <strong className="text-white">{activeSubjectStats.completedTopics}/{activeSubjectStats.totalTopics}</strong>
                      </span>
                      <span className="text-emerald-400 font-bold">
                        {activeSubjectStats.progress}% Completed
                      </span>
                      <span className="text-indigo-200">
                        ~{activeSubjectStats.totalHours} hrs load
                      </span>
                      <span className="text-slate-300">
                        {activeSubject.chapters?.length || 0} Modules
                      </span>
                    </div>
                  </div>

                  {/* Active Course Progress Bar */}
                  <div className="w-full h-1.5 bg-white/15 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-indigo-400 to-emerald-400 rounded-full transition-all duration-300"
                      style={{ width: `${activeSubjectStats.progress}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Attached Syllabus Document Ribbon (Slim & Clean) */}
              {activeSubject.documents && activeSubject.documents.length > 0 ? (
                <div className="py-2 px-3 bg-gradient-to-r from-violet-50 to-indigo-50/70 border border-violet-100 rounded-xl flex items-center justify-between text-xs gap-2">
                  <div className="flex items-center gap-2 truncate">
                    <FileText className="w-4 h-4 text-violet-600 shrink-0" />
                    <span className="font-bold text-slate-800 text-xs">Syllabus Document:</span>
                    <span className="text-violet-700 font-semibold truncate max-w-xs">{activeSubject.documents[0].file_name}</span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <a
                      href={
                        activeSubject.documents[0].file_url?.startsWith('http')
                          ? activeSubject.documents[0].file_url
                          : (typeof window !== 'undefined' && window.location.port === '5173'
                              ? `http://${window.location.hostname}:8000${activeSubject.documents[0].file_url}`
                              : activeSubject.documents[0].file_url)
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-bold text-[11px] flex items-center gap-1 transition-colors shadow-2xs"
                    >
                      <span>View File</span>
                      <ExternalLink className="w-2.5 h-2.5 text-slate-400" />
                    </a>
                    <button
                      onClick={() => {
                        setUploadTargetSubjectId(activeSubject.id);
                        setShowUploadModal(true);
                      }}
                      className="px-2.5 py-1 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      Re-upload
                    </button>
                  </div>
                </div>
              ) : (activeSubject.chapters && activeSubject.chapters.length > 0) ? (
                <div className="py-2 px-3 bg-gradient-to-r from-indigo-50/90 via-white to-violet-50/80 border border-indigo-100 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-md bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                      <Sparkles className="w-3 h-3 text-indigo-600" />
                    </div>
                    <div>
                      <span className="font-bold text-indigo-950 text-xs">AI-Synthesized Academic Syllabus (Semester {activeSubject.semester || 1})</span>
                      <span className="text-[10px] text-slate-500 ml-1.5 hidden md:inline">&bull; 6 units generated for {activeSubject.name}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                    <button
                      onClick={() => handleOpenResetModal(activeSubject)}
                      disabled={isGeneratingSyllabus || isResetApplying}
                      className="px-2.5 py-1 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-md text-[10px] font-semibold transition-all cursor-pointer flex items-center gap-1 active:scale-98"
                      title="AI Dynamic Syllabus Generator & Reset 6 Units"
                    >
                      {isResetApplying ? (
                        <>
                          <Loader2 className="w-3 h-3 text-indigo-600 animate-spin" />
                          <span>Generating...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3 h-3 text-indigo-600" />
                          <span>Reset 6 Units</span>
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => {
                        setUploadTargetSubjectId(activeSubject.id);
                        setShowUploadModal(true);
                      }}
                      className="px-2.5 py-1 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-bold rounded-lg text-[10px] transition-all shrink-0 cursor-pointer shadow-2xs active:scale-98"
                    >
                      + Upload Official PDF
                    </button>
                  </div>
                </div>
              ) : null}

              {/* Topics Toolbar: Search within course, Filter Status, Expand/Collapse */}
              {activeSubject.chapters && activeSubject.chapters.length > 0 && (
                <div className="bg-white rounded-xl border border-slate-200/90 p-2 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-2">
                  <div className="relative w-full sm:w-64">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Search topics in this course..."
                      value={topicSearchQuery}
                      onChange={(e) => setTopicSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-8 py-1.5 bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    />
                    {topicSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setTopicSearchQuery('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
                        title="Clear topic search"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-between w-full sm:w-auto gap-2">
                    {/* Status Filter Buttons */}
                    <div className="inline-flex p-0.5 bg-slate-100 rounded-lg text-xs font-bold text-slate-600">
                      <button
                        onClick={() => setTopicFilterStatus('all')}
                        className={`px-2 py-1 rounded-md transition-all cursor-pointer ${
                          topicFilterStatus === 'all' ? 'bg-white text-indigo-700 shadow-2xs' : 'hover:text-slate-900'
                        }`}
                      >
                        All
                      </button>
                      <button
                        onClick={() => setTopicFilterStatus('pending')}
                        className={`px-2 py-1 rounded-md transition-all cursor-pointer ${
                          topicFilterStatus === 'pending' ? 'bg-white text-indigo-700 shadow-2xs' : 'hover:text-slate-900'
                        }`}
                      >
                        Pending
                      </button>
                      <button
                        onClick={() => setTopicFilterStatus('completed')}
                        className={`px-2 py-1 rounded-md transition-all cursor-pointer ${
                          topicFilterStatus === 'completed' ? 'bg-white text-indigo-700 shadow-2xs' : 'hover:text-slate-900'
                        }`}
                      >
                        Done
                      </button>
                    </div>

                    {/* Expand / Collapse All */}
                    <div className="flex items-center gap-1 text-[11px]">
                      <button
                        onClick={() => setAllChaptersExpanded(true)}
                        className="px-2 py-1 text-slate-500 hover:text-indigo-600 font-bold hover:bg-slate-50 rounded-md transition-colors cursor-pointer"
                      >
                        Expand All
                      </button>
                      <span className="text-slate-300">|</span>
                      <button
                        onClick={() => setAllChaptersExpanded(false)}
                        className="px-2 py-1 text-slate-500 hover:text-indigo-600 font-bold hover:bg-slate-50 rounded-md transition-colors cursor-pointer"
                      >
                        Collapse All
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Chapters & Topics Accordion Tree */}
              <div className="space-y-2.5">
                {activeSubject.chapters && activeSubject.chapters.length > 0 ? (
                  activeSubject.chapters.map((ch, idx) => {
                    const isExpanded = expandedChapters[ch.id] !== false; // default expanded

                    // Filter topics in chapter based on search & completion filter
                    const filteredTopics = (ch.topics || []).filter(top => {
                      const isCompleted = optimisticTopicMap[top.id] !== undefined 
                        ? optimisticTopicMap[top.id] 
                        : Boolean(top.is_completed);

                      if (topicFilterStatus === 'pending' && isCompleted) return false;
                      if (topicFilterStatus === 'completed' && !isCompleted) return false;
                      if (topicSearchQuery.trim() && !top.title.toLowerCase().includes(topicSearchQuery.toLowerCase())) {
                        return false;
                      }
                      return true;
                    });

                    // Chapter Progress
                    const totalInChapter = ch.topics?.length || 0;
                    const doneInChapter = (ch.topics || []).filter(t => {
                      return optimisticTopicMap[t.id] !== undefined ? optimisticTopicMap[t.id] : Boolean(t.is_completed);
                    }).length;
                    const chapterPct = totalInChapter > 0 ? Math.round((doneInChapter / totalInChapter) * 100) : 0;

                    return (
                      <div 
                        key={ch.id} 
                        className="rounded-xl border border-slate-200/90 overflow-hidden bg-white shadow-2xs transition-all hover:border-slate-300"
                      >
                        {/* Chapter Header / Accordion Trigger */}
                        <div className="px-3.5 py-2.5 bg-gradient-to-r from-slate-50/80 via-white to-slate-50/50 border-b border-slate-100 flex items-center justify-between gap-2.5">
                          <div 
                            onClick={() => toggleChapter(ch.id)}
                            className="flex items-center gap-2.5 flex-1 cursor-pointer select-none"
                          >
                            <span className="w-5 h-5 rounded-md bg-indigo-600 text-white font-extrabold text-[10px] flex items-center justify-center shrink-0 shadow-2xs">
                              {ch.order || idx + 1}
                            </span>
                            
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 tracking-tight">
                                {ch.title}
                              </h4>
                              <span className="text-[10px] text-slate-400 font-semibold">
                                ({totalInChapter} {totalInChapter === 1 ? 'topic' : 'topics'})
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {/* Chapter mini progress badge */}
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200/80 hidden sm:inline">
                              {doneInChapter}/{totalInChapter} ({chapterPct}%)
                            </span>

                            {/* Add Topic button */}
                            <button
                              onClick={() => setShowAddTopic(ch)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-md text-xs transition-colors cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                              <span className="hidden sm:inline">Add Topic</span>
                            </button>

                            {/* Delete Chapter button */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteChapter(ch.id, ch.title);
                              }}
                              disabled={deletingChapterId === ch.id}
                              className="p-1 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors cursor-pointer"
                              title="Delete chapter and all its topics"
                            >
                              {deletingChapterId === ch.id ? (
                                <Loader2 className="w-3.5 h-3.5 text-rose-600 animate-spin" />
                              ) : (
                                <Trash2 className="w-3.5 h-3.5" />
                              )}
                            </button>

                            {/* Chevron Toggle */}
                            <button
                              onClick={() => toggleChapter(ch.id)}
                              className="p-1 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
                              title={isExpanded ? "Collapse chapter" : "Expand chapter"}
                            >
                              {isExpanded ? (
                                <ChevronUp className="w-3.5 h-3.5" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Collapsible Content: Topics List */}
                        {isExpanded && (
                          <div className="divide-y divide-slate-100">
                            {filteredTopics.map((topic) => {
                              const isCompleted = optimisticTopicMap[topic.id] !== undefined 
                                ? optimisticTopicMap[topic.id] 
                                : Boolean(topic.is_completed);

                              return (
                                <div 
                                  key={topic.id} 
                                  className="px-3.5 py-2 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors group"
                                >
                                  {/* Left: Completion Check Circle + Title */}
                                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                                    <button 
                                      type="button"
                                      onClick={() => handleToggleTopic(topic.id, isCompleted)}
                                      className="shrink-0 p-0.5 rounded-full transition-transform active:scale-90 cursor-pointer focus:outline-hidden"
                                      title={isCompleted ? "Topic completed - Click to mark pending" : "Click to mark completed"}
                                    >
                                      {togglingTopicId === topic.id ? (
                                        <div className="w-4.5 h-4.5 rounded-full flex items-center justify-center">
                                          <Loader2 className="w-3.5 h-3.5 text-indigo-600 animate-spin" />
                                        </div>
                                      ) : isCompleted ? (
                                        <div className="w-4.5 h-4.5 rounded-full bg-emerald-600 border-2 border-emerald-600 flex items-center justify-center text-white shadow-2xs">
                                          <Check className="w-3 h-3 stroke-[3] text-white" />
                                        </div>
                                      ) : (
                                        <div className="w-4.5 h-4.5 rounded-full border-2 border-slate-300 hover:border-indigo-500 hover:bg-indigo-50/50 transition-colors bg-white flex items-center justify-center" />
                                      )}
                                    </button>

                                    <div className="truncate flex-1">
                                      <div className={`text-xs font-semibold transition-colors ${
                                        isCompleted ? 'line-through text-slate-400' : 'text-slate-800'
                                      }`}>
                                        {topic.title}
                                      </div>
                                      {topic.notes && (
                                        <div className="text-[10px] text-slate-400 truncate">{topic.notes}</div>
                                      )}
                                    </div>
                                  </div>

                                  {/* Right: Duration Tag, Status Pill, Launch Focus Pomodoro, Delete Topic */}
                                  <div className="flex items-center gap-1.5 sm:gap-2 text-xs shrink-0">
                                    <span className="text-slate-400 text-[10px] font-medium hidden sm:inline-flex items-center gap-1">
                                      <Clock className="w-2.5 h-2.5 text-slate-400" />
                                      <span>{topic.estimated_minutes || 45}m</span>
                                    </span>
                                    
                                    <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold border transition-colors ${
                                      isCompleted 
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                                        : 'bg-slate-100 text-slate-600 border-slate-200'
                                    }`}>
                                      {isCompleted ? 'Done ✓' : 'Pending'}
                                    </span>

                                    {/* Direct Pomodoro Launch */}
                                    <button
                                      onClick={() => onLaunchFocus({ subject: activeSubject, topic })}
                                      className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 transition-colors cursor-pointer"
                                      title="Launch 25-minute Pomodoro focus room for this topic"
                                    >
                                      <Play className="w-2 h-2 fill-indigo-700" />
                                      <span>Focus</span>
                                    </button>

                                    {/* Delete Topic Button */}
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteTopic(topic.id, topic.title);
                                      }}
                                      disabled={deletingTopicId === topic.id}
                                      className="p-1 text-slate-300 hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors cursor-pointer"
                                      title="Delete topic"
                                    >
                                      {deletingTopicId === topic.id ? (
                                        <Loader2 className="w-3 h-3 text-rose-600 animate-spin" />
                                      ) : (
                                        <Trash2 className="w-3 h-3" />
                                      )}
                                    </button>
                                  </div>
                                </div>
                              );
                            })}

                            {filteredTopics.length === 0 && (
                              <div className="py-3 px-4 text-center text-xs text-slate-400 bg-slate-50/30">
                                {ch.topics?.length === 0 ? (
                                  <div className="space-y-1">
                                    <p>No topics added to this unit yet.</p>
                                    <button
                                      onClick={() => setShowAddTopic(ch)}
                                      className="text-indigo-600 font-bold hover:underline cursor-pointer"
                                    >
                                      + Add first topic to {ch.title}
                                    </button>
                                  </div>
                                ) : (
                                  <p>No topics match your current filter query.</p>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : activeSubject.chapters && activeSubject.chapters.length > 0 ? (
                  <div className="py-10 text-center bg-white rounded-xl border border-dashed border-slate-200 space-y-2">
                    <Search className="w-8 h-8 mx-auto text-slate-300" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">No Matching Topics Found</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        No chapters or topics matched your search filter "{topicSearchQuery}".
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setTopicSearchQuery('');
                        setTopicFilterStatus('all');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-xs cursor-pointer"
                    >
                      Reset Filter
                    </button>
                  </div>
                ) : (
                  <div className="py-10 px-6 text-center bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-4 max-w-2xl mx-auto">
                    <HumanStudyIllustration className="w-64 h-52 mx-auto drop-shadow-sm" />
                    
                    <div className="space-y-1.5">
                      <h3 className="text-base font-bold text-slate-900 tracking-tight">
                        No Syllabus Units Added Yet
                      </h3>
                      <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                        No official syllabus document has been linked for <strong className="text-slate-800 font-semibold">{activeSubject.name}</strong>. Generate an AI-synthesized 6-unit academic curriculum with 1 click, or upload your college syllabus PDF / Image.
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                      <button
                        onClick={() => handleOpenResetModal(activeSubject)}
                        disabled={isGeneratingSyllabus || isResetApplying}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60 text-white font-bold rounded-xl text-xs shadow-md hover:shadow-lg cursor-pointer active:scale-98 transition-all group"
                      >
                        {isResetApplying ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin text-white" />
                            <span>Synthesizing 6 Units & Topics...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4 text-indigo-200 group-hover:rotate-12 transition-transform" />
                            <span>✨ Generate 6-Unit Academic Syllabus</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => {
                          setUploadTargetSubjectId(activeSubject.id);
                          setShowUploadModal(true);
                        }}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors cursor-pointer"
                      >
                        <Upload className="w-4 h-4 text-slate-500" />
                        <span>Upload College Syllabus PDF / Image</span>
                      </button>
                    </div>

                    <div className="pt-2 flex items-center justify-center gap-4 text-[11px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> 6 Standard Units
                      </span>
                      <span>&bull;</span>
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Fully Editable Topics
                      </span>
                      <span>&bull;</span>
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Spaced Repetition Ready
                      </span>
                    </div>
                  </div>
                )}
              </div>

            </div>
          ) : (
            <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-xs text-slate-400 space-y-2">
              <BookOpen className="w-8 h-8 mx-auto text-slate-300" />
              <p>Select or add a course from the left menu to view syllabus modules.</p>
            </div>
          )}
        </div>

      </div>

      {/* MODAL 1: SYLLABUS PDF / IMAGE UPLOAD & AI EXTRACTION MODAL */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm animate-backdrop flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-5 space-y-4 shadow-2xl border border-slate-200/90 max-h-[92vh] overflow-y-auto modal-scrollbar animate-modal-pop my-auto">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900">AI College Syllabus Document Ingestion</h3>
                  <span className="text-[10px] text-slate-400">Extracts course title, units, and topics from PDF or image</span>
                </div>
              </div>
              <button 
                onClick={() => {
                  setShowUploadModal(false);
                  setParsedSyllabusResult(null);
                  setUploadFile(null);
                  setUploadError('');
                }} 
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Document Verification Error Banner */}
            {uploadError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-xs text-rose-800">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <span className="font-bold block">Document Verification Failed</span>
                  <p className="text-rose-700 text-[11px] mt-0.5 leading-snug">{uploadError}</p>
                </div>
                <button type="button" onClick={() => setUploadError('')} className="text-rose-400 hover:text-rose-600 cursor-pointer">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* STEP A: File Selection & Upload */}
            {!parsedSyllabusResult ? (
              <form onSubmit={handleUploadAndParse} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                    Target Academic Course
                  </label>
                  <select
                    value={uploadTargetSubjectId}
                    onChange={(e) => setUploadTargetSubjectId(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-slate-50 font-semibold focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20"
                  >
                    <option value="">✨ Auto-Detect & Create as New Course</option>
                    {subjects.map(s => (
                      <option key={s.id} value={s.id}>Attach to: {s.code} - {s.name}</option>
                    ))}
                  </select>
                </div>

                {/* Drag and Drop File Picker Area */}
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
                    uploadFile 
                      ? 'border-indigo-500 bg-indigo-50/30' 
                      : 'border-slate-300 hover:border-indigo-400 bg-slate-50/50 hover:bg-slate-50'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,image/png,image/jpeg,image/jpg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setUploadFile(e.target.files[0]);
                      }
                    }}
                  />

                  {uploadFile ? (
                    <div className="space-y-1.5">
                      <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto shadow-2xs">
                        {uploadFile.name.endsWith('.pdf') ? <FileText className="w-5 h-5" /> : <ImageIcon className="w-5 h-5" />}
                      </div>
                      <div className="font-bold text-slate-800 text-xs">{uploadFile.name}</div>
                      <div className="text-[10px] text-slate-400">
                        {(uploadFile.size / 1024).toFixed(1)} KB &bull; Click to change file
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                        <Upload className="w-5 h-5" />
                      </div>
                      <div className="font-bold text-slate-700 text-xs">Click or drag & drop syllabus document here</div>
                      <p className="text-[10px] text-slate-400">Supports PDF documents (.pdf) or syllabus images (.png, .jpg, .jpeg)</p>
                    </div>
                  )}
                </div>

                <div className="p-2.5 bg-violet-50/70 rounded-xl border border-violet-100 flex items-start gap-2 text-[11px] text-violet-950">
                  <Sparkles className="w-3.5 h-3.5 text-violet-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Intelligent Syllabus Extraction:</span>
                    <p className="text-violet-700 text-[10px] mt-0.5 leading-relaxed">
                      Our multi-pass parser extracts course title, course code, units, and individual topics with recommended study durations. You can preview and edit the details before importing.
                    </p>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <button 
                    type="button" 
                    onClick={() => setShowUploadModal(false)} 
                    className="px-3.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    disabled={!uploadFile || isExtracting}
                    className="px-4 py-1.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 disabled:opacity-50 text-white font-bold rounded-lg text-xs shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    {isExtracting ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                        <span>Analyzing with AI...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Analyze & Extract Syllabus</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              /* STEP B: AI Extraction Review & Confirmation */
              <div className="space-y-3.5 text-xs">
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <div className="font-bold text-emerald-950 text-xs">Syllabus Successfully Extracted!</div>
                      <div className="text-[10px] text-emerald-700">Review units and topics below before adding to curriculum.</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full">
                    {parsedSyllabusResult.chapters?.length || 0} Units Detected
                  </span>
                </div>

                {/* Course Details (Editable) */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-0.5">Course Title</label>
                    <input
                      type="text"
                      value={parsedSyllabusResult.course_name || ''}
                      onChange={(e) => setParsedSyllabusResult({ ...parsedSyllabusResult, course_name: e.target.value })}
                      className="w-full px-2.5 py-1 bg-white border border-slate-200 rounded-md text-xs font-semibold focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-0.5">Code</label>
                      <input
                        type="text"
                        value={parsedSyllabusResult.course_code || ''}
                        onChange={(e) => setParsedSyllabusResult({ ...parsedSyllabusResult, course_code: e.target.value })}
                        className="w-full px-2 py-1 bg-white border border-slate-200 rounded-md text-xs font-mono font-bold focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-0.5">Credits (1-5)</label>
                      <input
                        type="number"
                        min="1"
                        max="5"
                        value={parsedSyllabusResult.credit_hours || 4}
                        onChange={(e) => {
                          let val = parseInt(e.target.value, 10);
                          if (isNaN(val)) val = 1;
                          if (val > 5) val = 5;
                          if (val < 1) val = 1;
                          setParsedSyllabusResult({ ...parsedSyllabusResult, credit_hours: val });
                        }}
                        className="w-full px-2 py-1 bg-white border border-slate-200 rounded-md text-xs font-bold focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Chapters & Topics Preview */}
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  <div className="font-bold text-slate-700 text-xs">Extracted Units & Topics:</div>
                  {parsedSyllabusResult.chapters?.map((ch, idx) => (
                    <div key={idx} className="p-2.5 bg-white rounded-lg border border-slate-200 space-y-1">
                      <div className="font-bold text-indigo-700 text-xs flex items-center justify-between">
                        <span>{ch.title}</span>
                        <span className="text-[10px] text-slate-400 font-normal">({ch.topics?.length || 0} topics)</span>
                      </div>
                      <ul className="pl-4 list-disc space-y-0.5 text-[11px] text-slate-600">
                        {ch.topics?.map((top, tIdx) => (
                          <li key={tIdx}>
                            <span>{top.title}</span>
                            <span className="text-slate-400 text-[10px] ml-1">({top.estimated_minutes || 45}m)</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setParsedSyllabusResult(null)}
                    className="text-xs text-slate-500 hover:text-slate-700 font-semibold cursor-pointer"
                  >
                    &larr; Re-upload File
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowUploadModal(false)}
                      className="px-3 py-1.5 border rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={isImporting}
                      onClick={handleConfirmImport}
                      className="px-4 py-1.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 disabled:opacity-60 text-white font-bold rounded-lg text-xs shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-98 transition-all"
                    >
                      {isImporting ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                          <span>Importing...</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-3 h-3" />
                          <span>Confirm & Import</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      {/* MODAL 2: Add Subject Modal */}
      {showAddSubject && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm animate-backdrop flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200/90 my-auto flex flex-col max-h-[92vh] animate-modal-pop overflow-hidden">
            {/* Header: Fixed at top */}
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 shrink-0 bg-white">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 text-white flex items-center justify-center shadow-xs">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-tight">Add New Academic Course</h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">Enter course details, academic semester, and institutional context.</p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => { setShowAddSubject(false); setAddSubjectError(''); setAddSubjectUncertain(null); }} 
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                title="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Form Body with sleek modal-scrollbar */}
            <form onSubmit={handleCreateSubject} id="add-course-form" className="flex flex-col flex-1 overflow-hidden min-h-0">
              <div className="flex-1 overflow-y-auto modal-scrollbar p-5 space-y-3.5 text-xs">
                {addSubjectError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-xs text-rose-800">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div className="flex-1 text-[11px] leading-snug">{addSubjectError}</div>
                  <button type="button" onClick={() => setAddSubjectError('')} className="text-rose-400 hover:text-rose-600 cursor-pointer">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {addSubjectUncertain && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-2 text-xs text-amber-900">
                  <div className="flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <span className="font-bold block text-amber-950">Uncommon / Emerging Course Name</span>
                      <p className="text-[11px] text-amber-800 mt-0.5 leading-snug">
                        "{addSubjectUncertain.course_name}" is an unfamiliar academic subject title. If this is an authentic college course or specialized elective, you can confirm and add it.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-1.5 border-t border-amber-200/60">
                    <button
                      type="button"
                      onClick={() => setAddSubjectUncertain(null)}
                      className="px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100 rounded-lg transition-colors cursor-pointer"
                    >
                      Edit Title
                    </button>
                    <button
                      type="button"
                      disabled={isSubmittingCourse}
                      onClick={() => handleCreateSubject(null, true)}
                      className="px-3 py-1 bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white font-bold rounded-lg text-[11px] flex items-center gap-1 shadow-2xs transition-all cursor-pointer"
                    >
                      {isSubmittingCourse ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" />
                          <span>Confirming...</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-3 h-3" />
                          <span>Confirm & Add Course</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1.5">Course Name</label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g. Distributed Systems & Cloud Computing or Aptitude PEA 305" 
                  value={newSubj.name} 
                  onChange={e => setNewSubj({...newSubj, name: e.target.value})}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                  Subject Category
                </label>
                <select
                  value={newSubj.category}
                  onChange={e => setNewSubj({...newSubj, category: e.target.value})}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/70 font-medium focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-800"
                >
                  <option value="technical">💻 Technical & Computer Science</option>
                  <option value="aptitude">🧠 Aptitude & Analytical Skills (PEA/CRT)</option>
                  <option value="mathematics">📐 Mathematics & Statistics</option>
                  <option value="engineering">⚙️ Core Engineering (ECE, Mech, Civil)</option>
                  <option value="management">📊 Management & Business Studies</option>
                  <option value="humanities">📚 Humanities & Social Sciences</option>
                  <option value="science">🔬 Natural & Applied Sciences</option>
                  <option value="language">🗣️ Language & Communication Skills</option>
                </select>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Assigns official code prefix and generates category-specific curriculum units.
                </span>
              </div>

              {/* Semester & Academic Year: Clean 2-column grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Semester (1 - 12)
                  </label>
                  <select
                    value={newSubj.semester}
                    onChange={e => setNewSubj({...newSubj, semester: parseInt(e.target.value, 10)})}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/70 font-medium focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-800"
                  >
                    {[...Array(12)].map((_, i) => (
                      <option key={i + 1} value={i + 1}>Semester {i + 1}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-slate-800">Academic Year</label>
                    <span className="text-[10px] text-slate-400 font-normal">(Optional)</span>
                  </div>
                  <input
                    type="text"
                    placeholder="e.g. 2026-2027"
                    value={newSubj.academic_year}
                    onChange={e => setNewSubj({...newSubj, academic_year: e.target.value})}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-medium placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  />
                </div>
              </div>

              {/* University / College: Dedicated Full-Width Row */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-800">University / College</label>
                  <span className="text-[10px] text-slate-400 font-normal">(Optional)</span>
                </div>
                <input
                  type="text"
                  placeholder="e.g. Lovely Professional University or Stanford"
                  value={newSubj.university}
                  onChange={e => setNewSubj({...newSubj, university: e.target.value})}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-medium placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>

              {/* Course Code & Credit Hours */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-slate-800">Course Code</label>
                    <span className="text-[10px] text-slate-400 font-normal">(Optional)</span>
                  </div>
                  <input 
                    type="text" 
                    placeholder="Auto-assigned if blank" 
                    value={newSubj.code} 
                    onChange={e => setNewSubj({...newSubj, code: e.target.value})}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-mono font-bold placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  />
                  <span className="text-[10px] text-slate-400 block mt-1 leading-tight">
                    e.g. PEA305 or leave blank for auto code
                  </span>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Credit Hours (1 - 5)
                  </label>
                  <input 
                    type="number" 
                    min="1" 
                    max="5" 
                    step="1" 
                    required 
                    value={newSubj.credit_hours} 
                    onChange={e => {
                      const val = e.target.value;
                      if (val === '') {
                        setNewSubj({ ...newSubj, credit_hours: '' });
                        return;
                      }
                      let num = parseInt(val, 10);
                      if (isNaN(num)) num = 1;
                      else if (num > 5) num = 5;
                      else if (num < 1) num = 1;
                      setNewSubj({ ...newSubj, credit_hours: num });
                    }}
                    onBlur={() => {
                      let num = parseInt(newSubj.credit_hours, 10);
                      if (isNaN(num) || num < 1) num = 1;
                      if (num > 5) num = 5;
                      setNewSubj({ ...newSubj, credit_hours: num });
                    }}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  />
                </div>
              </div>

              {/* Difficulty & Exam Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1.5">Difficulty (1 - 5)</label>
                  <select 
                    value={newSubj.difficulty} 
                    onChange={e => setNewSubj({...newSubj, difficulty: e.target.value})}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/70 font-medium focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-800"
                  >
                    {[1, 2, 3, 4, 5].map(v => (
                      <option key={v} value={v}>
                        {v} {v === 5 ? '(Hardest)' : v === 1 ? '(Easiest)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <CalendarDays className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      <span>Exam Date</span>
                    </label>
                    <span className="text-[10px] text-slate-400 font-normal">Upcoming dates only</span>
                  </div>
                  <input 
                    type="date" 
                    min={todayStr} 
                    value={newSubj.exam_date} 
                    onChange={e => {
                      const val = e.target.value;
                      if (val && val < todayStr) {
                        setAddSubjectError('Exam date cannot be in the past or previous years. Please select today or a future date.');
                      } else {
                        setAddSubjectError('');
                      }
                      setNewSubj({ ...newSubj, exam_date: val });
                    }}
                    onBlur={() => {
                      if (newSubj.exam_date && newSubj.exam_date < todayStr) {
                        setAddSubjectError('Exam date cannot be in the past or previous years.');
                        setNewSubj({ ...newSubj, exam_date: '' });
                      }
                    }}
                    className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all [color-scheme:light] dark:[color-scheme:dark] cursor-pointer"
                  />
                </div>
              </div>

              {/* Accent Color Picker */}
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1.5">Theme Color</label>
                <div className="flex items-center gap-2.5 pt-0.5">
                  {COLOR_PALETTE.map(c => (
                    <button
                      type="button"
                      key={c.hex}
                      onClick={() => setNewSubj({ ...newSubj, color: c.hex })}
                      className={`w-6 h-6 rounded-full transition-all cursor-pointer ${
                        newSubj.color === c.hex ? 'scale-110 ring-2 ring-offset-2 ring-indigo-500 shadow-xs' : 'hover:scale-105 opacity-80 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: c.hex }}
                      title={c.label}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Footer: Fixed at bottom with clear, prominent buttons */}
            <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/80 flex items-center justify-end gap-2.5 shrink-0">
              <button 
                type="button" 
                onClick={() => setShowAddSubject(false)} 
                className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-white transition-all cursor-pointer shadow-2xs"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                onClick={handleCreateSubject}
                disabled={isSubmittingCourse}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold rounded-xl text-xs shadow-sm hover:shadow transition-all cursor-pointer flex items-center gap-1.5 active:scale-98"
              >
                {isSubmittingCourse ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving Course...</span>
                  </>
                ) : (
                  <span>Save Course</span>
                )}
              </button>
            </div>
          </form>
          </div>
        </div>
      )}

      {/* MODAL 3: Edit Subject Modal */}
      {showEditSubject && editSubjectData && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm animate-backdrop flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200/90 my-auto flex flex-col max-h-[92vh] animate-modal-pop overflow-hidden">
            {/* Header: Fixed at top */}
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 shrink-0 bg-white">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-500 text-white flex items-center justify-center shadow-xs">
                  <Edit2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-tight">Edit Academic Course</h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">Modify course details, credits, or academic scheduling.</p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => { setShowEditSubject(false); setEditSubjectError(''); setEditSubjectUncertain(null); }} 
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                title="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Form Body with sleek modal-scrollbar */}
            <form onSubmit={handleUpdateSubject} id="edit-course-form" className="flex flex-col flex-1 overflow-hidden min-h-0">
              <div className="flex-1 overflow-y-auto modal-scrollbar p-5 space-y-3.5 text-xs">
                {editSubjectError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-xs text-rose-800">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div className="flex-1 text-[11px] leading-snug">{editSubjectError}</div>
                  <button type="button" onClick={() => setEditSubjectError('')} className="text-rose-400 hover:text-rose-600 cursor-pointer">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {editSubjectUncertain && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-2 text-xs text-amber-900">
                  <div className="flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <span className="font-bold block text-amber-950">Uncommon / Emerging Course Name</span>
                      <p className="text-[11px] text-amber-800 mt-0.5 leading-snug">
                        "{editSubjectUncertain.course_name}" is an unfamiliar academic subject title. If this is an authentic college course or specialized elective, you can confirm and update it.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-1.5 border-t border-amber-200/60">
                    <button
                      type="button"
                      onClick={() => setEditSubjectUncertain(null)}
                      className="px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100 rounded-lg transition-colors cursor-pointer"
                    >
                      Edit Title
                    </button>
                    <button
                      type="button"
                      disabled={isUpdatingCourse}
                      onClick={() => handleUpdateSubject(null, true)}
                      className="px-3 py-1 bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white font-bold rounded-lg text-[11px] flex items-center gap-1 shadow-2xs transition-all cursor-pointer"
                    >
                      {isUpdatingCourse ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" />
                          <span>Confirming...</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-3 h-3" />
                          <span>Confirm & Update Course</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1.5">Course Name</label>
                <input 
                  type="text" 
                  required 
                  value={editSubjectData.name} 
                  onChange={e => setEditSubjectData({...editSubjectData, name: e.target.value})}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1.5">Subject Category</label>
                <select
                  value={editSubjectData.category || 'technical'}
                  onChange={e => setEditSubjectData({...editSubjectData, category: e.target.value})}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/70 font-medium focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-800"
                >
                  <option value="technical">💻 Technical & Computer Science</option>
                  <option value="aptitude">🧠 Aptitude & Analytical Skills (PEA/CRT)</option>
                  <option value="mathematics">📐 Mathematics & Statistics</option>
                  <option value="engineering">⚙️ Core Engineering (ECE, Mech, Civil)</option>
                  <option value="management">📊 Management & Business Studies</option>
                  <option value="humanities">📚 Humanities & Social Sciences</option>
                  <option value="science">🔬 Natural & Applied Sciences</option>
                  <option value="language">🗣️ Language & Communication Skills</option>
                </select>
              </div>

              {/* Semester & Academic Year: Clean 2-column grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Semester (1 - 12)
                  </label>
                  <select
                    value={editSubjectData.semester || 1}
                    onChange={e => setEditSubjectData({...editSubjectData, semester: parseInt(e.target.value, 10)})}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/70 font-medium focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-800"
                  >
                    {[...Array(12)].map((_, i) => (
                      <option key={i + 1} value={i + 1}>Semester {i + 1}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-slate-800">Academic Year</label>
                    <span className="text-[10px] text-slate-400 font-normal">(Optional)</span>
                  </div>
                  <input
                    type="text"
                    placeholder="e.g. 2026-2027"
                    value={editSubjectData.academic_year || ''}
                    onChange={e => setEditSubjectData({...editSubjectData, academic_year: e.target.value})}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-medium placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  />
                </div>
              </div>

              {/* University / College: Dedicated Full-Width Row */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-800">University / College</label>
                  <span className="text-[10px] text-slate-400 font-normal">(Optional)</span>
                </div>
                <input
                  type="text"
                  placeholder="e.g. Lovely Professional University or Stanford"
                  value={editSubjectData.university || ''}
                  onChange={e => setEditSubjectData({...editSubjectData, university: e.target.value})}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-medium placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>

              {/* Course Code & Credit Hours */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-slate-800">Course Code</label>
                    <span className="text-[10px] text-slate-400 font-normal">(Optional)</span>
                  </div>
                  <input 
                    type="text" 
                    placeholder="Auto-assigned if blank"
                    value={editSubjectData.code} 
                    onChange={e => setEditSubjectData({...editSubjectData, code: e.target.value})}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-mono font-bold focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Credit Weight (1 - 5)
                  </label>
                  <input 
                    type="number" 
                    min="1" 
                    max="5" 
                    step="1" 
                    required 
                    value={editSubjectData.credit_hours} 
                    onChange={e => {
                      const val = e.target.value;
                      if (val === '') {
                        setEditSubjectData({ ...editSubjectData, credit_hours: '' });
                        return;
                      }
                      let num = parseInt(val, 10);
                      if (isNaN(num)) num = 1;
                      else if (num > 5) num = 5;
                      else if (num < 1) num = 1;
                      setEditSubjectData({ ...editSubjectData, credit_hours: num });
                    }}
                    onBlur={() => {
                      let num = parseInt(editSubjectData.credit_hours, 10);
                      if (isNaN(num) || num < 1) num = 1;
                      if (num > 5) num = 5;
                      setEditSubjectData({ ...editSubjectData, credit_hours: num });
                    }}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  />
                </div>
              </div>

              {/* Difficulty & Exam Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1.5">Difficulty (1 - 5)</label>
                  <select 
                    value={editSubjectData.difficulty} 
                    onChange={e => setEditSubjectData({...editSubjectData, difficulty: e.target.value})}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50/70 font-medium focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-800"
                  >
                    {[1, 2, 3, 4, 5].map(v => (
                      <option key={v} value={v}>
                        {v} {v === 5 ? '(Hardest)' : v === 1 ? '(Easiest)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <CalendarDays className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      <span>Exam Date</span>
                    </label>
                    <span className="text-[10px] text-slate-400 font-normal">Upcoming dates only</span>
                  </div>
                  <input 
                    type="date" 
                    min={todayStr} 
                    value={editSubjectData.exam_date || ''} 
                    onChange={e => {
                      const val = e.target.value;
                      if (val && val < todayStr) {
                        setEditSubjectError('Exam date cannot be in the past or previous years. Please select today or a future date.');
                      } else {
                        setEditSubjectError('');
                      }
                      setEditSubjectData({ ...editSubjectData, exam_date: val });
                    }}
                    onBlur={() => {
                      if (editSubjectData.exam_date && editSubjectData.exam_date < todayStr) {
                        setEditSubjectError('Exam date cannot be in the past or previous years.');
                        setEditSubjectData({ ...editSubjectData, exam_date: '' });
                      }
                    }}
                    className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all [color-scheme:light] dark:[color-scheme:dark] cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Footer: Fixed at bottom */}
            <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/80 flex items-center justify-between gap-2.5 shrink-0">
              <button
                type="button"
                disabled={isDeletingCourse}
                onClick={() => handleDeleteSubject(editSubjectData.id)}
                className="px-3 py-2 bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-rose-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-98 shadow-2xs"
              >
                {isDeletingCourse ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 text-rose-600 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Course</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-2">
                <button 
                  type="button" 
                  onClick={() => setShowEditSubject(false)} 
                  className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-white transition-all cursor-pointer shadow-2xs"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  onClick={handleUpdateSubject}
                  disabled={isUpdatingCourse}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold rounded-xl text-xs shadow-sm hover:shadow transition-all cursor-pointer flex items-center gap-1.5 active:scale-98"
                >
                  {isUpdatingCourse ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Updating Course...</span>
                    </>
                  ) : (
                    <span>Update Course</span>
                  )}
                </button>
              </div>
            </div>
          </form>
          </div>
        </div>
      )}


      {/* MODAL 4: Add Chapter Modal */}
      {showAddChapter && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm animate-backdrop flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-4 sm:p-5 space-y-4 shadow-2xl border border-slate-200/90 max-h-[92vh] overflow-y-auto modal-scrollbar animate-modal-pop my-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  <BookOpen className="w-3.5 h-3.5" />
                </div>
                <h3 className="text-xs sm:text-sm font-bold text-slate-900">Add Chapter to {activeSubject?.code}</h3>
              </div>
              <button 
                onClick={() => setShowAddChapter(false)} 
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateChapter} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1.5">
                  Chapter / Unit Title
                </label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g. Unit 3: Concurrency & Synchronization" 
                  value={newChapterTitle} 
                  onChange={e => setNewChapterTitle(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-2xs placeholder-slate-400"
                  autoFocus
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button 
                  type="button" 
                  onClick={() => setShowAddChapter(false)} 
                  className="px-3.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmittingChapter}
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold rounded-lg text-xs cursor-pointer shadow-xs active:scale-98 transition-all flex items-center gap-1.5"
                >
                  {isSubmittingChapter ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Creating Chapter...</span>
                    </>
                  ) : (
                    <span>Create Chapter</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: Add Topic Modal */}
      {showAddTopic && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm animate-backdrop flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-4 sm:p-5 space-y-4 shadow-2xl border border-slate-200/90 max-h-[92vh] overflow-y-auto modal-scrollbar animate-modal-pop my-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  <Plus className="w-3.5 h-3.5" />
                </div>
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 truncate max-w-xs">Add Topic to {showAddTopic.title}</h3>
              </div>
              <button 
                onClick={() => setShowAddTopic(null)} 
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateTopic} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1.5">Topic Title</label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g. Semaphores, Mutex Locks & Monitors" 
                  value={newTopic.title} 
                  onChange={e => setNewTopic({...newTopic, title: e.target.value})}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-2xs placeholder-slate-400"
                  autoFocus
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1.5">Est. Duration</label>
                  <input 
                    type="number" 
                    value={newTopic.estimated_minutes} 
                    onChange={e => setNewTopic({...newTopic, estimated_minutes: e.target.value})}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1.5">Unit Ref</label>
                  <input 
                    type="text" 
                    disabled
                    value={showAddTopic.title}
                    className="w-full px-3.5 py-2 border border-slate-200 bg-slate-50 text-slate-500 rounded-xl text-xs font-semibold cursor-not-allowed truncate"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1.5">Notes / Key Concepts (Optional)</label>
                <input 
                  type="text" 
                  placeholder="e.g. Classical dining philosophers problem" 
                  value={newTopic.notes} 
                  onChange={e => setNewTopic({...newTopic, notes: e.target.value})}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 placeholder-slate-400"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button 
                  type="button" 
                  onClick={() => setShowAddTopic(null)} 
                  className="px-3.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmittingTopic}
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold rounded-lg text-xs cursor-pointer shadow-xs active:scale-98 transition-all flex items-center gap-1.5"
                >
                  {isSubmittingTopic ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Adding Topic...</span>
                    </>
                  ) : (
                    <span>Add Topic</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: AI Dynamic Syllabus Generation & Reset 6 Units */}
      {showResetModal && resetTargetSubject && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm animate-backdrop flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-4 sm:p-5 space-y-4 shadow-2xl border border-slate-200/90 max-h-[92vh] flex flex-col animate-modal-pop my-auto overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center shadow-xs">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    AI Dynamic Syllabus Generation
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Synthesize authentic 6-unit academic curriculum with 0 hardcoding
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowResetModal(false);
                  setResetPreviewUnits(null);
                  setResetModalError('');
                }}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Error Banner */}
            {resetModalError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-rose-700 text-xs shrink-0">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <span className="font-bold block">Generation Notice:</span>
                  <span>{resetModalError}</span>
                  <span className="block mt-1 text-[11px] font-semibold text-emerald-700">
                    🛡️ Your previous syllabus was kept 100% intact.
                  </span>
                </div>
              </div>
            )}

            {/* Course Summary Pill */}
            <div className="p-3 bg-indigo-50/70 border border-indigo-100 rounded-xl space-y-1 shrink-0">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="font-bold text-xs text-indigo-950">
                  {resetTargetSubject.code ? `${resetTargetSubject.code} — ` : ''}{resetTargetSubject.name}
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold bg-indigo-200/60 text-indigo-800 px-2 py-0.5 rounded-md">
                    Semester {resetTargetSubject.semester || 1}
                  </span>
                  {resetTargetSubject.university && (
                    <span className="text-[10px] font-semibold bg-white/80 text-slate-700 px-2 py-0.5 rounded-md border border-indigo-100">
                      🏛️ {resetTargetSubject.university}
                    </span>
                  )}
                </div>
              </div>
              <p className="text-[11px] text-indigo-800 leading-relaxed">
                Clicking generate will invoke the AI academic service to dynamically construct exactly 6 units with relevant subtopics and study durations.
              </p>
            </div>

            {/* Content Area: Either Preview or Initial Description */}
            <div className="flex-1 overflow-y-auto modal-scrollbar space-y-3 min-h-[140px] pr-1">
              {resetPreviewUnits ? (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-slate-700 font-bold px-1">
                    <span className="flex items-center gap-1.5 text-emerald-700">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Validated 6-Unit Academic Syllabus Preview
                    </span>
                    <span className="text-[10px] font-normal text-slate-400">
                      Total Units: {resetPreviewUnits.length}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {resetPreviewUnits.map((u, idx) => (
                      <div key={idx} className="p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-bold text-xs text-slate-900 leading-snug">
                            {u.title}
                          </h4>
                          <span className="text-[10px] font-semibold bg-slate-200/70 text-slate-700 px-1.5 py-0.5 rounded shrink-0">
                            {u.topics?.length || 0} topics
                          </span>
                        </div>
                        {u.description && (
                          <p className="text-[11px] text-slate-500 leading-tight">
                            {u.description}
                          </p>
                        )}
                        <ul className="pt-1 space-y-0.5 border-t border-slate-200/60">
                          {u.topics?.map((t, tIdx) => (
                            <li key={tIdx} className="text-[11px] text-slate-700 flex items-center justify-between">
                              <span className="truncate pr-2">&bull; {t.title}</span>
                              <span className="text-[10px] font-mono text-slate-400 shrink-0">
                                {t.estimated_minutes || 45}m
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="py-6 text-center space-y-2">
                  <Sparkles className="w-8 h-8 text-indigo-500 mx-auto animate-pulse" />
                  <h4 className="font-bold text-xs text-slate-800">
                    Ready to dynamically synthesize 6 units
                  </h4>
                  <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                    You can preview the syllabus before applying, or immediately re-generate and replace the active 6 units.
                  </p>
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-100 shrink-0 gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowResetModal(false);
                  setResetPreviewUnits(null);
                  setResetModalError('');
                }}
                disabled={isResetPreviewLoading || isResetApplying}
                className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <div className="flex items-center gap-2">
                {!resetPreviewUnits ? (
                  <>
                    <button
                      type="button"
                      onClick={handleFetchResetPreview}
                      disabled={isResetPreviewLoading || isResetApplying}
                      className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-60 text-slate-800 font-bold rounded-lg text-xs transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      {isResetPreviewLoading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                          <span>Generating Preview...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                          <span>Preview 6 Units</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleApplyResetSyllabus}
                      disabled={isResetPreviewLoading || isResetApplying}
                      className="px-4 py-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60 text-white font-bold rounded-lg text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5 active:scale-98"
                    >
                      {isResetApplying ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                          <span>Synthesizing Syllabus...</span>
                        </>
                      ) : (
                        <>
                          <span>⚡ Confirm & Generate</span>
                        </>
                      )}
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleFetchResetPreview}
                      disabled={isResetPreviewLoading || isResetApplying}
                      className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold rounded-lg text-xs transition-colors cursor-pointer flex items-center gap-1"
                    >
                      {isResetPreviewLoading ? (
                        <Loader2 className="w-3 h-3 animate-spin text-indigo-600" />
                      ) : (
                        <Sparkles className="w-3 h-3 text-indigo-600" />
                      )}
                      <span>Re-Preview</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleApplyResetSyllabus}
                      disabled={isResetApplying}
                      className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold rounded-lg text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5 active:scale-98"
                    >
                      {isResetApplying ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                          <span>Applying to Course...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Confirm & Apply 6 Units</span>
                        </>
                      )}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
