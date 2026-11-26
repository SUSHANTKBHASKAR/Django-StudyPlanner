import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, Brain, Sparkles, CheckCircle2, AlertCircle, Clock, 
  Calendar, RotateCcw, HelpCircle, Trophy, BarChart3, ChevronRight, 
  ChevronDown, Search, Plus, Filter, Play, Pause, ArrowLeft,
  FileText, Layers, Award, Send, RefreshCw, Check, X, ShieldAlert,
  Flame, BookMarked, ThumbsUp, AlertTriangle, ArrowRight, GraduationCap,
  TrendingUp, Zap, Target, Star, Compass, Sliders, CalendarDays,
  Timer, Bookmark, Smile, CheckSquare, Code2, Lightbulb,
  Shuffle, Volume2, VolumeX, ChevronLeft, Save, Copy, Trash2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import api from '../api';
import { useTheme } from '../context/ThemeContext';

export default function RevisionModule({ onRefresh }) {
  const { isDark } = useTheme();

  // Navigation Sub-tab
  const [currentView, setCurrentView] = useState('dashboard'); // 'dashboard', 'syllabus', 'workspace', 'calendar', 'analytics'

  // Global Revision Data
  const [dashboardData, setDashboardData] = useState(null);
  const [subjectsBrowser, setSubjectsBrowser] = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState(null);
  const [calendarData, setCalendarData] = useState(null);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Workspace Active Topic
  const [activeTopicId, setActiveTopicId] = useState(null);
  const [activeTopicDetail, setActiveTopicDetail] = useState(null);
  const [workspaceTab, setWorkspaceTab] = useState('notes'); // 'notes', 'flashcards', 'quiz', 'tutor'

  // Workspace Timer
  const [timerSeconds, setTimerSeconds] = useState(15 * 60);
  const [timerInitialSeconds, setTimerInitialSeconds] = useState(15 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const timerIntervalRef = useRef(null);

  // Workspace Confidence & Notes
  const [confidenceChoice, setConfidenceChoice] = useState('medium');
  const [sessionNotes, setSessionNotes] = useState('');
  const [sessionKeyPoints, setSessionKeyPoints] = useState('');
  const [savingPersonalNotes, setSavingPersonalNotes] = useState(false);
  const [personalNotesSavedTime, setPersonalNotesSavedTime] = useState(null);
  const [copiedCodeIdx, setCopiedCodeIdx] = useState(null);

  // AI Notes State
  const [generatingNotes, setGeneratingNotes] = useState(false);

  // Flashcards State
  const [flashcardIdx, setFlashcardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [generatingCards, setGeneratingCards] = useState(false);
  const [deckFinished, setDeckFinished] = useState(false);
  const [masteredIds, setMasteredIds] = useState([]);
  const [learningIds, setLearningIds] = useState([]);
  const [cardOrder, setCardOrder] = useState([]);
  const [isShuffled, setIsShuffled] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Practice Quiz State & Live Working Timer
  const [generatingQuiz, setGeneratingQuiz] = useState(false);
  const [quizQuestionCount, setQuizQuestionCount] = useState(5);
  const [quizDifficulty, setQuizDifficulty] = useState('medium');
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitting, setQuizSubmitting] = useState(false);
  const [quizResult, setQuizResult] = useState(null);
  const [quizResultFilter, setQuizResultFilter] = useState('all'); // 'all', 'correct', 'incorrect'
  const [quizTimerSeconds, setQuizTimerSeconds] = useState(10 * 60);
  const [quizTimerInitial, setQuizTimerInitial] = useState(10 * 60);
  const [quizTimerRunning, setQuizTimerRunning] = useState(false);
  const [quizTimerPaused, setQuizTimerPaused] = useState(false);
  const [quizTimeTaken, setQuizTimeTaken] = useState(0);
  const quizAnswersRef = useRef(quizAnswers);
  const quizTimerSecondsRef = useRef(quizTimerSeconds);
  useEffect(() => {
    quizAnswersRef.current = quizAnswers;
  }, [quizAnswers]);
  useEffect(() => {
    quizTimerSecondsRef.current = quizTimerSeconds;
  }, [quizTimerSeconds]);

  // AI Tutor Q&A State
  const [tutorQuestion, setTutorQuestion] = useState('');
  const [tutorHistory, setTutorHistory] = useState([]);
  const [tutorLoading, setTutorLoading] = useState(false);
  const [copiedSnippetIdx, setCopiedSnippetIdx] = useState(null);
  const [copiedMsgIdx, setCopiedMsgIdx] = useState(null);
  const [tutorSpeakingIdx, setTutorSpeakingIdx] = useState(null);
  const tutorChatContainerRef = useRef(null);
  const prevTutorCountRef = useRef(0);

  useEffect(() => {
    // Only scroll the internal chat box when a NEW message arrives or loading starts
    // Never scroll the entire page/window down when the user simply opens or enters the tab
    if (workspaceTab === 'tutor' && tutorChatContainerRef.current) {
      if (tutorHistory.length > prevTutorCountRef.current || tutorLoading) {
        tutorChatContainerRef.current.scrollTo({
          top: tutorChatContainerRef.current.scrollHeight,
          behavior: 'smooth'
        });
      }
    }
    prevTutorCountRef.current = tutorHistory.length;
  }, [tutorHistory.length, tutorLoading, workspaceTab]);

  // Reschedule Modal State
  const [rescheduleTopic, setRescheduleTopic] = useState(null);
  const [newRescheduleDate, setNewRescheduleDate] = useState('');
  const [rescheduleReason, setRescheduleReason] = useState('');
  const [rescheduleError, setRescheduleError] = useState('');

  // Filters for syllabus browser
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Calendar View month navigation
  const [calendarYear, setCalendarYear] = useState(new Date().getFullYear());
  const [calendarMonth, setCalendarMonth] = useState(new Date().getMonth() + 1);

  // Today string for min date validation
  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    loadAllRevisionData();
  }, []);

  // Timer countdown hook
  useEffect(() => {
    if (timerRunning) {
      timerIntervalRef.current = setInterval(() => {
        setTimerSeconds(prev => {
          if (prev <= 1) {
            clearInterval(timerIntervalRef.current);
            setTimerRunning(false);
            try {
              confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
            } catch (e) {}
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerIntervalRef.current);
    }
    return () => clearInterval(timerIntervalRef.current);
  }, [timerRunning]);

  async function loadAllRevisionData(year = calendarYear, month = calendarMonth) {
    setLoading(true);
    setErrorMsg('');
    try {
      const [resDash, resSubj, resCal, resAna] = await Promise.all([
        api.get('/revision/dashboard/'),
        api.get('/revision/subjects/'),
        api.get(`/revision/calendar/?year=${year}&month=${month}`),
        api.get('/revision/analytics/')
      ]);
      setDashboardData(resDash.data);
      setSubjectsBrowser(resSubj.data);
      if (resSubj.data.length > 0 && !selectedSubjectId) {
        setSelectedSubjectId(resSubj.data[0].id);
      }
      setCalendarData(resCal.data);
      setAnalyticsData(resAna.data);
    } catch (err) {
      console.error("Revision fetch error:", err);
      setErrorMsg("Failed to load revision data. Please check backend connection.");
    } finally {
      setLoading(false);
    }
  }

  function showNotification(msg) {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4500);
  }

  // --- TOPIC WORKSPACE ACTIONS ---
  async function openTopicWorkspace(topicId) {
    setLoading(true);
    try {
      const res = await api.get(`/revision/topics/${topicId}/`);
      setActiveTopicId(topicId);
      setActiveTopicDetail(res.data);
      setConfidenceChoice(res.data.confidence_level || 'medium');

      // Populate personal notes if previously saved
      const personalNote = (res.data.notes || []).find(n => !n.is_ai_generated);
      if (personalNote) {
        setSessionKeyPoints(personalNote.key_concepts || '');
        setSessionNotes(personalNote.content || '');
        setPersonalNotesSavedTime(new Date(personalNote.updated_at || personalNote.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      } else {
        setSessionNotes('');
        setSessionKeyPoints('');
        setPersonalNotesSavedTime(null);
      }

      setTimerSeconds(15 * 60);
      setTimerInitialSeconds(15 * 60);
      setTimerRunning(false);
      setFlashcardIdx(0);
      setIsFlipped(false);
      setActiveQuiz(null);
      setQuizResult(null);
      setQuizTimerRunning(false);
      setQuizTimerPaused(false);
      setQuizTimeTaken(0);
      setTutorHistory([]);
      setWorkspaceTab('notes');
      setCurrentView('workspace');
    } catch (err) {
      console.error("Open workspace error:", err);
      setErrorMsg("Could not load topic workspace details.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAddTopicToRevision(topicId) {
    try {
      await api.post('/revision/topics/', { topic_id: topicId });
      showNotification("Topic added to your revision list!");
      loadAllRevisionData();
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to add topic to revision.");
    }
  }

  async function handleAddChapterToRevision(chapterId) {
    try {
      await api.post('/revision/topics/', { chapter_id: chapterId });
      showNotification("All unit topics added to your revision list!");
      loadAllRevisionData();
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to add unit to revision.");
    }
  }

  async function handleCompleteSession() {
    if (!activeTopicId) return;
    const elapsedMinutes = Math.max(1, Math.round((timerInitialSeconds - timerSeconds) / 60)) || 15;

    try {
      const res = await api.post(`/revision/topics/${activeTopicId}/complete-session/`, {
        duration_minutes: elapsedMinutes,
        confidence_rating: confidenceChoice,
        notes: sessionNotes,
        key_points: sessionKeyPoints
      });

      confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
      showNotification(res.data.message || "Revision completed successfully! Well done!");
      if (onRefresh) onRefresh();
      
      openTopicWorkspace(activeTopicId);
      loadAllRevisionData();
    } catch (err) {
      console.error("Complete session error:", err);
      setErrorMsg("Failed to record revision session.");
    }
  }

  // --- AI ACTIONS ---
  async function handleGenerateAINotes() {
    if (!activeTopicId) return;
    setGeneratingNotes(true);
    try {
      await api.post(`/revision/ai/generate-notes/${activeTopicId}/`);
      showNotification("AI Study notes generated successfully!");
      const res = await api.get(`/revision/topics/${activeTopicId}/`);
      setActiveTopicDetail(res.data);
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to generate AI notes.");
    } finally {
      setGeneratingNotes(false);
    }
  }

  async function handleSavePersonalNotes() {
    if (!activeTopicId) return;
    setSavingPersonalNotes(true);
    try {
      const personalNote = (activeTopicDetail?.notes || []).find(n => !n.is_ai_generated);
      await api.post(`/revision/topics/${activeTopicId}/notes/`, {
        id: personalNote ? personalNote.id : undefined,
        title: 'Personal Study Notes',
        key_concepts: sessionKeyPoints,
        content: sessionNotes,
      });
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setPersonalNotesSavedTime(nowStr);
      showNotification("Personal notes saved successfully! 💾");
      const res = await api.get(`/revision/topics/${activeTopicId}/`);
      setActiveTopicDetail(res.data);
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to save personal notes.");
    } finally {
      setSavingPersonalNotes(false);
    }
  }

  function handleCopySnippet(text, idx) {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedCodeIdx(idx);
    setTimeout(() => setCopiedCodeIdx(null), 2000);
  }

  function renderFormattedNoteSection(text) {
    if (!text) return null;
    const lines = text.split('\n');

    return (
      <div className="space-y-2 text-xs sm:text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
        {lines.map((line, lIdx) => {
          const trimmed = line.trim();
          if (!trimmed) return <div key={lIdx} className="h-1" />;

          const isBullet = trimmed.startsWith('•') || trimmed.startsWith('- ') || trimmed.startsWith('* ');
          const content = isBullet ? trimmed.replace(/^[•\-\*]\s*/, '') : trimmed;

          const parts = content.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);

          const formattedLine = parts.map((part, pIdx) => {
            if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
              return (
                <strong key={pIdx} className="font-extrabold text-slate-900 dark:text-white">
                  {part.slice(2, -2)}
                </strong>
              );
            }
            if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
              return (
                <code key={pIdx} className="mx-1 px-1.5 py-0.5 rounded-md font-mono text-[0.9em] font-bold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                  {part.slice(1, -1)}
                </code>
              );
            }
            return part;
          });

          if (isBullet) {
            return (
              <div key={lIdx} className="flex items-start gap-2 pl-1">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 shrink-0" />
                <span className="flex-1">{formattedLine}</span>
              </div>
            );
          }

          return (
            <p key={lIdx} className="leading-relaxed">
              {formattedLine}
            </p>
          );
        })}
      </div>
    );
  }

  async function handleGenerateFlashcards() {
    if (!activeTopicId) return;
    setGeneratingCards(true);
    try {
      await api.post(`/revision/ai/generate-flashcards/${activeTopicId}/`, {
        count: 5,
        difficulty: 'medium'
      });
      showNotification("New practice flashcards generated!");
      const res = await api.get(`/revision/topics/${activeTopicId}/`);
      setActiveTopicDetail(res.data);
      setFlashcardIdx(0);
      setIsFlipped(false);
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to generate flashcards.");
    } finally {
      setGeneratingCards(false);
    }
  }

  // Initialize card order and reset deck state when topic flashcards change
  useEffect(() => {
    const cards = activeTopicDetail?.flashcards || [];
    setCardOrder(cards.map((_, i) => i));
    setFlashcardIdx(0);
    setIsFlipped(false);
    setDeckFinished(false);
    setMasteredIds([]);
    setLearningIds([]);
    setIsShuffled(false);
  }, [activeTopicDetail?.flashcards?.length, activeTopicId]);

  // Keyboard navigation for interactive flashcards
  useEffect(() => {
    if (workspaceTab !== 'flashcards' || deckFinished) return;

    function handleKeyDown(e) {
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped(prev => !prev);
      } else if (e.key === '1') {
        e.preventDefault();
        handleFlashcardReview(1);
      } else if (e.key === '2') {
        e.preventDefault();
        handleFlashcardReview(4);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevCard();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextCard();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [workspaceTab, deckFinished, flashcardIdx, cardOrder, activeTopicDetail?.flashcards]);

  function handleShuffleCards() {
    const cards = activeTopicDetail?.flashcards || [];
    if (cards.length <= 1) return;
    const indices = cards.map((_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    setCardOrder(indices);
    setFlashcardIdx(0);
    setIsFlipped(false);
    setDeckFinished(false);
    setIsShuffled(true);
    showNotification("Cards shuffled! 🔀");
  }

  function handleResetShuffle() {
    const cards = activeTopicDetail?.flashcards || [];
    setCardOrder(cards.map((_, i) => i));
    setFlashcardIdx(0);
    setIsFlipped(false);
    setDeckFinished(false);
    setIsShuffled(false);
  }

  function handleSpeakCard(text) {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    try {
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
        return;
      }
      const clean = (text || '').replace(/[`*_#]/g, ' ');
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.rate = 0.95;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.error(e);
      setIsSpeaking(false);
    }
  }

  function handlePrevCard() {
    if (flashcardIdx > 0) {
      setIsFlipped(false);
      setFlashcardIdx(prev => prev - 1);
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      }
    }
  }

  function handleNextCard() {
    const total = cardOrder.length || activeTopicDetail?.flashcards?.length || 0;
    if (flashcardIdx + 1 < total) {
      setIsFlipped(false);
      setFlashcardIdx(prev => prev + 1);
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      }
    } else {
      setDeckFinished(true);
      try {
        confetti({ particleCount: 80, spread: 75, origin: { y: 0.6 } });
      } catch (e) {}
    }
  }

  async function handleFlashcardReview(rating) {
    const rawCards = activeTopicDetail?.flashcards || [];
    const currentRealIdx = cardOrder[flashcardIdx] ?? flashcardIdx;
    const card = rawCards[currentRealIdx];
    if (!card) return;

    if (rating >= 3) {
      setMasteredIds(prev => Array.from(new Set([...prev, card.id])));
      setLearningIds(prev => prev.filter(id => id !== card.id));
      try {
        confetti({
          particleCount: 25,
          spread: 45,
          origin: { y: 0.7 }
        });
      } catch (e) {}
    } else {
      setLearningIds(prev => Array.from(new Set([...prev, card.id])));
      setMasteredIds(prev => prev.filter(id => id !== card.id));
    }

    try {
      await api.post(`/quizzes/flashcards/${card.id}/review/`, { rating });
    } catch (err) {
      console.error(err);
    }

    setIsFlipped(false);
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }

    const total = cardOrder.length || rawCards.length;
    if (flashcardIdx + 1 < total) {
      setFlashcardIdx(prev => prev + 1);
    } else {
      setDeckFinished(true);
      try {
        confetti({
          particleCount: 90,
          spread: 80,
          origin: { y: 0.55 }
        });
      } catch (e) {}
      showNotification("You finished this flashcard deck! 🎉");
    }
  }

  function renderFlashcardContent(text) {
    if (!text) return null;
    const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
        return (
          <code 
            key={idx} 
            className="mx-1 px-2.5 py-0.5 rounded-lg font-mono text-[0.92em] font-bold bg-indigo-100/90 dark:bg-indigo-950/90 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 shadow-2xs inline-block"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return (
          <strong key={idx} className="font-extrabold text-slate-900 dark:text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  }

  async function handleGeneratePracticeQuiz() {
    if (!activeTopicId) return;
    setGeneratingQuiz(true);
    setQuizResult(null);
    setQuizResultFilter('all');
    setQuizAnswers({});
    try {
      const res = await api.post(`/revision/ai/generate-quiz/${activeTopicId}/`, {
        count: quizQuestionCount,
        difficulty: quizDifficulty
      });
      setActiveQuiz(res.data);
      const totalSecs = (res.data.time_limit_minutes || (quizQuestionCount * 2)) * 60;
      setQuizTimerSeconds(totalSecs);
      quizTimerSecondsRef.current = totalSecs;
      setQuizTimerInitial(totalSecs);
      setQuizTimerRunning(true);
      setQuizTimerPaused(false);
      setQuizTimeTaken(0);
      showNotification(`Quiz started! Live countdown timer set to ${Math.round(totalSecs / 60)} minutes. ⏱️`);
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to generate practice quiz.");
    } finally {
      setGeneratingQuiz(false);
    }
  }

  // Live Working Countdown Timer for Practice Quiz
  useEffect(() => {
    if (!activeQuiz || quizResult || !quizTimerRunning || quizTimerPaused) return;

    const interval = setInterval(() => {
      setQuizTimerSeconds(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setQuizTimerRunning(false);
          // Auto submit when time runs out
          submitQuizAnswers(activeQuiz, quizAnswersRef.current, true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [activeQuiz, quizResult, quizTimerRunning, quizTimerPaused]);

  async function submitQuizAnswers(quizObj, answersObj, isTimeUp = false) {
    if (!quizObj) return;
    setQuizSubmitting(true);
    setQuizTimerRunning(false);
    const remaining = quizTimerSecondsRef.current || 0;
    const elapsed = Math.max(1, quizTimerInitial - remaining);
    setQuizTimeTaken(elapsed);

    try {
      const res = await api.post(`/revision/ai/submit-quiz/${quizObj.quiz_id}/`, {
        answers: answersObj || quizAnswersRef.current
      });
      setQuizResult(res.data);
      setQuizResultFilter('all');
      if (res.data.passed) {
        try {
          confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
        } catch (e) {}
      }
      if (isTimeUp) {
        showNotification("Time is up! Your quiz has been submitted automatically. ⏰");
      } else {
        showNotification("Quiz submitted successfully! Great work! 🎉");
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to submit quiz.");
    } finally {
      setQuizSubmitting(false);
    }
  }

  function handleSubmitQuiz(e) {
    if (e && e.preventDefault) e.preventDefault();
    submitQuizAnswers(activeQuiz, quizAnswers, false);
  }

  function handleResetQuiz() {
    if (window.confirm("Are you sure you want to exit this quiz? Your current progress will be lost.")) {
      setActiveQuiz(null);
      setQuizResult(null);
      setQuizTimerRunning(false);
      setQuizTimerPaused(false);
      setQuizAnswers({});
    }
  }

  function formatQuizTimer(secs) {
    const safeSecs = Math.max(0, secs || 0);
    const m = Math.floor(safeSecs / 60);
    const s = safeSecs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function formatDurationText(secs) {
    if (!secs || secs < 60) return `${secs || 0}s`;
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return s > 0 ? `${m}m ${s}s` : `${m} mins`;
  }

  async function handleSendTutorQuestion(e, customPrompt = '') {
    if (e && e.preventDefault) e.preventDefault();
    const q = (customPrompt || tutorQuestion).trim();
    if (!q || !activeTopicId) return;
    setTutorQuestion('');
    setTutorLoading(true);

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newHistory = [...tutorHistory, { role: 'user', content: q, time: now }];
    setTutorHistory(newHistory);

    try {
      const res = await api.post(`/revision/ai/explain-topic/${activeTopicId}/`, { question: q });
      setTutorHistory([...newHistory, { role: 'assistant', content: res.data.answer, time: now }]);
    } catch (err) {
      console.error(err);
      setTutorHistory([...newHistory, { 
        role: 'assistant', 
        content: "I ran into a temporary issue connecting to the AI tutor service. Please check your network and try asking again.", 
        time: now 
      }]);
    } finally {
      setTutorLoading(false);
    }
  }

  // --- AI TUTOR CODE EDITOR & CLEAN PLAIN-TEXT RENDERERS ---
  function handleCopyCodeSnippet(codeText, snippetKey) {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(codeText);
    setCopiedSnippetIdx(snippetKey);
    setTimeout(() => {
      setCopiedSnippetIdx(null);
    }, 2000);
  }

  function handleCopyTutorMessage(fullText, msgIdx) {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(fullText);
    setCopiedMsgIdx(msgIdx);
    setTimeout(() => {
      setCopiedMsgIdx(null);
    }, 2000);
  }

  function handleSpeakTutorResponse(text, idx) {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    try {
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        if (tutorSpeakingIdx === idx) {
          setTutorSpeakingIdx(null);
          return;
        }
      }
      const clean = (text || '')
        .replace(/```[\s\S]*?```/g, ' Code example provided in the code editor panel. ')
        .replace(/[`*_#~]/g, ' ')
        .replace(/\s+/g, ' ');

      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.rate = 1.0;
      utterance.onend = () => setTutorSpeakingIdx(null);
      utterance.onerror = () => setTutorSpeakingIdx(null);
      setTutorSpeakingIdx(idx);
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.error(e);
      setTutorSpeakingIdx(null);
    }
  }

  function parseMessageBlocks(content) {
    if (!content) return [];
    const blocks = [];
    const regex = /```([a-zA-Z0-9_\-+]*)\s*([\s\S]*?)```/g;
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        const textChunk = content.substring(lastIndex, match.index).trim();
        if (textChunk) {
          blocks.push({ type: 'text', content: textChunk });
        }
      }
      blocks.push({
        type: 'code',
        language: match[1]?.trim() || 'code',
        code: match[2]?.trim() || ''
      });
      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < content.length) {
      const remaining = content.substring(lastIndex).trim();
      if (remaining) {
        blocks.push({ type: 'text', content: remaining });
      }
    }

    return blocks.length > 0 ? blocks : [{ type: 'text', content }];
  }

  function renderCodeLine(line) {
    if (!line) return ' ';
    const trimmed = line.trim();

    // Full line comment
    if (trimmed.startsWith('//') || trimmed.startsWith('#') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
      return <span className="text-emerald-400/90 italic">{line}</span>;
    }

    // Inline comment check
    const commentIdx = line.indexOf('//');
    if (commentIdx !== -1) {
      const codePart = line.substring(0, commentIdx);
      const commentPart = line.substring(commentIdx);
      return (
        <>
          <span>{codePart}</span>
          <span className="text-emerald-400/90 italic">{commentPart}</span>
        </>
      );
    }

    return <span>{line}</span>;
  }

  function renderCodeEditorPanel(code, language, snippetKey) {
    const lines = (code || '').split('\n');
    const isCopied = copiedSnippetIdx === snippetKey;
    const lang = (language || 'code').toLowerCase();
    const displayLang = (language || 'code').toUpperCase();
    const ext = lang === 'python' ? 'py' : lang === 'javascript' ? 'js' : lang === 'sql' ? 'sql' : lang === 'cpp' ? 'cpp' : 'java';
    const fileName = `SolutionSnippet.${ext}`;

    return (
      <div key={snippetKey} className="my-3.5 rounded-2xl overflow-hidden border border-slate-700/80 bg-[#0d1117] shadow-xl text-left">
        {/* Editor Window Top Bar */}
        <div className="bg-[#161b22] px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs font-mono">
          <div className="flex items-center gap-2">
            {/* macOS Window Controls */}
            <div className="flex items-center gap-1.5 mr-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56] inline-block shadow-xs" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e] inline-block shadow-xs" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f] inline-block shadow-xs" />
            </div>
            <div className="flex items-center gap-1.5 text-slate-300">
              <Code2 className="w-3.5 h-3.5 text-indigo-400" />
              <span className="text-[11px] font-bold tracking-tight">{fileName}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-slate-800 text-indigo-300 uppercase tracking-wider border border-slate-700">
              {displayLang}
            </span>

            <button
              type="button"
              onClick={() => handleCopyCodeSnippet(code, snippetKey)}
              className="text-[11px] font-bold text-slate-400 hover:text-white flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer border border-transparent hover:border-slate-700"
              title="Copy code to clipboard"
            >
              {isCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Code</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Editor Body with Line Numbers */}
        <div className="flex overflow-x-auto p-3 text-[12px] font-mono leading-relaxed select-text">
          {/* Line Numbers Column */}
          <div className="select-none text-slate-600 text-right pr-3.5 pl-1.5 border-r border-slate-800/80 shrink-0 font-mono text-[11px] leading-relaxed">
            {lines.map((_, idx) => (
              <div key={idx}>{idx + 1}</div>
            ))}
          </div>

          {/* Code Lines */}
          <div className="pl-4 text-slate-100 flex-1 whitespace-pre font-mono leading-relaxed">
            {lines.map((line, idx) => (
              <div key={idx}>
                {renderCodeLine(line)}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  function stripSpecialSymbols(text) {
    if (!text) return '';
    let res = text;
    // Strip markdown headers hashes: ### Header -> Header
    res = res.replace(/^#{1,6}\s+/gm, '');
    // Replace & with 'and'
    res = res.replace(/&amp;/g, 'and').replace(/\s+&\s+/g, ' and ');
    // Remove decorative dividers
    res = res.replace(/^[-*_]{3,}\s*$/gm, '');
    return res;
  }

  function renderFormattedSpans(text) {
    if (!text) return null;
    const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
        return (
          <code
            key={idx}
            className="mx-1 px-2 py-0.5 rounded-md font-mono text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 border border-slate-200 dark:border-slate-700 shadow-2xs inline-block"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return (
          <strong key={idx} className="font-bold text-slate-900 dark:text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  }

  function renderCleanPlainText(textChunk) {
    if (!textChunk) return null;
    const paragraphs = textChunk.split(/\n\n+/);

    return (
      <div className="space-y-3 text-slate-800 dark:text-slate-100 text-xs sm:text-[13px] leading-relaxed">
        {paragraphs.map((para, pIdx) => {
          const lines = para.split('\n');

          // Numbered list detection
          const isNumberedList = lines.every(l => /^\s*\d+[\.\)]\s+/.test(l.trim()));
          if (isNumberedList && lines.length > 1) {
            return (
              <div key={pIdx} className="space-y-2 pl-1 my-2">
                {lines.map((line, lIdx) => {
                  const match = line.trim().match(/^(\d+)[\.\)]\s+(.*)/);
                  if (match) {
                    const num = match[1];
                    const cleanText = stripSpecialSymbols(match[2]);
                    return (
                      <div key={lIdx} className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-black text-[10px] flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                          {num}
                        </span>
                        <div className="flex-1 leading-relaxed">
                          {renderFormattedSpans(cleanText)}
                        </div>
                      </div>
                    );
                  }
                  return <p key={lIdx}>{stripSpecialSymbols(line)}</p>;
                })}
              </div>
            );
          }

          // Bullet list detection
          const isBulletList = lines.every(l => /^\s*[\*\-•]\s+/.test(l.trim()));
          if (isBulletList && lines.length > 1) {
            return (
              <div key={pIdx} className="space-y-1.5 pl-1 my-2">
                {lines.map((line, lIdx) => {
                  const cleanText = stripSpecialSymbols(line.replace(/^\s*[\*\-•]\s+/, ''));
                  return (
                    <div key={lIdx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 mt-2" />
                      <div className="flex-1 leading-relaxed">
                        {renderFormattedSpans(cleanText)}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          }

          // Section Header detection
          const trimmed = para.trim();
          const cleanHeading = stripSpecialSymbols(trimmed);
          if (lines.length === 1 && (cleanHeading.endsWith(':') || (cleanHeading.length < 50 && !cleanHeading.endsWith('.')))) {
            return (
              <h5 key={pIdx} className="font-extrabold text-slate-900 dark:text-white text-xs sm:text-sm tracking-tight pt-1">
                {cleanHeading}
              </h5>
            );
          }

          // Regular paragraph
          return (
            <p key={pIdx} className="leading-relaxed">
              {renderFormattedSpans(stripSpecialSymbols(para))}
            </p>
          );
        })}
      </div>
    );
  }

  function renderTutorResponse(content, msgIdx) {
    const blocks = parseMessageBlocks(content);
    return (
      <div className="space-y-2">
        {blocks.map((block, bIdx) => {
          if (block.type === 'code') {
            return renderCodeEditorPanel(block.code, block.language, `${msgIdx}-${bIdx}`);
          }
          return (
            <div key={bIdx}>
              {renderCleanPlainText(block.content)}
            </div>
          );
        })}
      </div>
    );
  }

  // --- RESCHEDULING SAFEGUARD ---
  async function handleConfirmReschedule(e) {
    e.preventDefault();
    if (!rescheduleTopic) return;
    if (!newRescheduleDate) {
      setRescheduleError("Please select a date.");
      return;
    }
    if (newRescheduleDate < todayStr) {
      setRescheduleError("Cannot select a past date. Please choose today or a future date.");
      return;
    }

    try {
      await api.post(`/revision/topics/${rescheduleTopic.id}/reschedule/`, {
        new_date: newRescheduleDate,
        reason: rescheduleReason || "Student adjusted date"
      });
      showNotification(`Revision moved to ${newRescheduleDate}.`);
      setRescheduleTopic(null);
      setNewRescheduleDate('');
      setRescheduleReason('');
      setRescheduleError('');
      loadAllRevisionData();
    } catch (err) {
      console.error(err);
      setRescheduleError(err.response?.data?.error || "Failed to reschedule topic.");
    }
  }

  function formatTime(secs) {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  // Month navigation for calendar
  function handlePrevMonth() {
    let y = calendarYear;
    let m = calendarMonth - 1;
    if (m < 1) {
      m = 12;
      y -= 1;
    }
    setCalendarYear(y);
    setCalendarMonth(m);
    loadAllRevisionData(y, m);
  }

  function handleNextMonth() {
    let y = calendarYear;
    let m = calendarMonth + 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
    setCalendarYear(y);
    setCalendarMonth(m);
    loadAllRevisionData(y, m);
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-2 sm:px-4 pb-16">
      
      {/* 1. HERO BANNER: FRIENDLY & WELCOMING */}
      <div className="relative rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 shadow-xl border border-slate-800/90 overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-1/3 -mb-12 w-80 h-80 bg-violet-500/15 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 text-xs font-bold backdrop-blur-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Smart Study Reminders Active</span>
              </span>
              <span className="text-slate-400 text-xs font-semibold">&bull; Long-Term Memory Boost</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white flex items-center gap-2.5">
              <span>Syllabus Revision & Practice</span>
              <Sparkles className="w-6 h-6 text-indigo-400 animate-bounce" />
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
              Revise key topics at the best time so you remember them easily for exams. Practice with AI study notes, flashcards, and quick quizzes.
            </p>
          </div>

          {/* Sub-Navigation Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-900/80 rounded-2xl border border-slate-800 shadow-inner backdrop-blur-md shrink-0">
            <button
              onClick={() => setCurrentView('dashboard')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                currentView === 'dashboard'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => setCurrentView('syllabus')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                currentView === 'syllabus'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Syllabus Topics</span>
            </button>

            <button
              onClick={() => setCurrentView('calendar')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                currentView === 'calendar'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Calendar</span>
            </button>

            <button
              onClick={() => setCurrentView('analytics')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                currentView === 'analytics'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              <Trophy className="w-4 h-4" />
              <span>Analytics</span>
            </button>

            {activeTopicDetail && (
              <button
                onClick={() => setCurrentView('workspace')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  currentView === 'workspace'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/80 hover:bg-emerald-900/60'
                }`}
              >
                <RotateCcw className="w-4 h-4 animate-spin text-emerald-300" />
                <span>Workspace ({activeTopicDetail.display_title.slice(0, 14)}...)</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Floating Notifications */}
      {successMsg && (
        <div className="flex items-center gap-3 p-4 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100 rounded-2xl text-xs font-bold shadow-md animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="flex-1">{successMsg}</span>
          <button onClick={() => setSuccessMsg('')} className="p-1 text-emerald-600 hover:text-emerald-800 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      {errorMsg && (
        <div className="flex items-center gap-3 p-4 bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-100 rounded-2xl text-xs font-bold shadow-md animate-fadeIn">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span className="flex-1">{errorMsg}</span>
          <button onClick={() => setErrorMsg('')} className="p-1 text-rose-600 hover:text-rose-800 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. REVISION DASHBOARD VIEW */}
      {/* ============================================================== */}
      {currentView === 'dashboard' && dashboardData && (
        <div className="space-y-6">
          
          {/* Top 5 Metrics Cards with Simple Student Terms */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            
            {/* 1. Total Topics */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md transition-all">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[11px] font-extrabold uppercase tracking-wider">In Revision List</span>
                <BookOpen className="w-4 h-4 text-slate-400" />
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-3xl font-black text-slate-900 dark:text-white">{dashboardData.total_topics}</span>
                <span className="text-xs font-bold text-slate-500">topics</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">ready to revise</p>
            </div>

            {/* 2. Completed Topics */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-emerald-100 dark:border-emerald-950 shadow-xs hover:shadow-md transition-all">
              <div className="flex items-center justify-between text-emerald-600">
                <span className="text-[11px] font-extrabold uppercase tracking-wider">Completed</span>
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-3xl font-black text-emerald-600">{dashboardData.completed_topics}</span>
                <span className="text-xs font-bold text-emerald-500 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-full">
                  {dashboardData.completion_percentage}%
                </span>
              </div>
              <p className="text-[11px] text-emerald-600/70 mt-1">well understood</p>
            </div>

            {/* 3. Pending Topics */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-indigo-100 dark:border-indigo-950 shadow-xs hover:shadow-md transition-all">
              <div className="flex items-center justify-between text-indigo-600">
                <span className="text-[11px] font-extrabold uppercase tracking-wider">Ready to Revise</span>
                <Clock className="w-4 h-4" />
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-3xl font-black text-indigo-600">{dashboardData.pending_topics}</span>
                <span className="text-xs font-bold text-indigo-500">topics</span>
              </div>
              <p className="text-[11px] text-indigo-500/70 mt-1">upcoming for review</p>
            </div>

            {/* 4. Overdue Topics */}
            <div className={`p-5 rounded-3xl border shadow-xs hover:shadow-md transition-all ${
              dashboardData.overdue_topics > 0
                ? 'bg-rose-50/30 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900'
                : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800'
            }`}>
              <div className="flex items-center justify-between text-rose-600">
                <span className="text-[11px] font-extrabold uppercase tracking-wider">Missed / Needs Review</span>
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-3xl font-black text-rose-600">{dashboardData.overdue_topics}</span>
                <span className="text-xs font-bold text-rose-500 bg-rose-50 dark:bg-rose-950 px-2 py-0.5 rounded-full">
                  {dashboardData.overdue_topics > 0 ? "Catch Up" : "None"}
                </span>
              </div>
              <p className="text-[11px] text-rose-500/70 mt-1">past scheduled date</p>
            </div>

            {/* 5. Weak Topics */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-amber-100 dark:border-amber-950 shadow-xs hover:shadow-md transition-all col-span-2 sm:col-span-1">
              <div className="flex items-center justify-between text-amber-600">
                <span className="text-[11px] font-extrabold uppercase tracking-wider">Needs More Practice</span>
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-3xl font-black text-amber-600">{dashboardData.weak_topics}</span>
                <span className="text-xs font-bold text-amber-600 bg-amber-50 dark:bg-amber-950 px-2 py-0.5 rounded-full">
                  Tricky
                </span>
              </div>
              <p className="text-[11px] text-amber-600/70 mt-1">marked as tricky</p>
            </div>

          </div>

          {/* Full-width Milestone & Progress Card */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Overall Revision Progress
                  </h3>
                  <p className="text-xs text-slate-500">
                    {dashboardData.completed_topics} of {dashboardData.total_topics} topics revised and well understood
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500">Exam Readiness:</span>
                <span className="text-sm font-black text-indigo-600 dark:text-indigo-400">
                  {dashboardData.completion_percentage}%
                </span>
              </div>
            </div>

            {/* Multi-stage Progress Bar */}
            <div className="w-full h-3.5 bg-slate-100 dark:bg-slate-800 rounded-full p-0.5 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-indigo-500 via-violet-600 to-emerald-500 rounded-full transition-all duration-700 shadow-xs"
                style={{ width: `${Math.max(4, dashboardData.completion_percentage)}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 font-semibold px-1">
              <span>0% Start</span>
              <span>25% Getting Started</span>
              <span>50% Halfway There</span>
              <span>75% Strong Understanding</span>
              <span>100% Exam Ready</span>
            </div>
          </div>

          {/* Two-Column Grid: Due Topics on Left, Subject Coverage on Right */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Left: Due & Upcoming Revision Queue */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <Clock className="w-4 h-4 text-indigo-600" />
                    Topics to Revise (Today & Upcoming)
                  </h3>
                  <button 
                    onClick={() => setCurrentView('syllabus')}
                    className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    Explore Syllabus <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {dashboardData.upcoming_sessions && dashboardData.upcoming_sessions.length > 0 ? (
                  <div className="space-y-3 mt-4">
                    {dashboardData.upcoming_sessions.map(item => (
                      <div 
                        key={item.id}
                        className="p-4 bg-slate-50/80 dark:bg-slate-800/60 rounded-2xl border border-slate-200/70 dark:border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-indigo-300 dark:hover:border-indigo-600 transition-all"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-mono">
                              {item.subject_code}
                            </span>
                            <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {item.display_title}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-[11px] text-slate-500">
                            <span>Revision #{item.revision_count + 1}</span>
                            <span>&bull;</span>
                            <span className={item.is_overdue ? 'text-rose-600 font-extrabold' : 'text-slate-600 dark:text-slate-300'}>
                              Due: {item.next_revision_date || 'Today'}
                            </span>
                            {item.confidence_level && (
                              <>
                                <span>&bull;</span>
                                <span className="capitalize">{item.confidence_level === 'low' ? 'Needs Practice' : item.confidence_level === 'high' ? 'Mastered' : 'Understood'}</span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => {
                              setRescheduleTopic(item);
                              setNewRescheduleDate(item.next_revision_date || todayStr);
                            }}
                            className="px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 rounded-xl border border-slate-200 dark:border-slate-600 cursor-pointer transition-all"
                          >
                            Change Date
                          </button>

                          <button
                            onClick={() => openTopicWorkspace(item.id)}
                            className="px-4 py-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer transition-all active:scale-98"
                          >
                            <span>Revise</span>
                            <Play className="w-3.5 h-3.5 fill-white" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-12 text-center space-y-3">
                    <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto opacity-70" />
                    <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                      You are completely caught up! No overdue revision sessions.
                    </p>
                    <button
                      onClick={() => setCurrentView('syllabus')}
                      className="px-4 py-2 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-xl text-xs font-bold border border-indigo-200 dark:border-indigo-800 cursor-pointer"
                    >
                      + Add New Topics from Syllabus
                    </button>
                  </div>
                )}
              </div>

              {/* Weak Topics Attention Banner */}
              {dashboardData.weak_topics > 0 && (
                <div className="mt-4 p-4 bg-amber-50/80 dark:bg-amber-950/40 rounded-2xl border border-amber-200 dark:border-amber-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                    <div>
                      <h4 className="text-xs font-bold text-amber-900 dark:text-amber-200">
                        {dashboardData.weak_topics} Topic(s) Need More Practice
                      </h4>
                      <p className="text-[11px] text-amber-700 dark:text-amber-300">
                        You marked these topics as tricky. A quick revision will help you master them!
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setCurrentView('analytics')}
                    className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold cursor-pointer shrink-0"
                  >
                    Review Tricky Topics
                  </button>
                </div>
              )}
            </div>

            {/* Right: Subject Revision Coverage & Recent Sessions */}
            <div className="space-y-6">
              
              {/* Subject Revision Coverage */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <BookMarked className="w-4 h-4 text-indigo-600" />
                    Revision Progress by Subject
                  </h3>
                  <span className="text-xs text-slate-400 font-semibold">Active Courses</span>
                </div>

                <div className="space-y-3">
                  {dashboardData.subject_stats && dashboardData.subject_stats.map(subj => (
                    <div 
                      key={subj.id}
                      className="p-3.5 bg-slate-50/80 dark:bg-slate-800/50 rounded-2xl border border-slate-200/70 dark:border-slate-700/60 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                          <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: subj.color || '#4F46E5' }} />
                          <span>{subj.code}</span>
                          <span className="text-slate-400 font-normal truncate max-w-[150px]">{subj.name}</span>
                        </div>
                        <span className="font-extrabold text-slate-700 dark:text-slate-300">
                          {subj.completed_topics}/{subj.total_topics} topics ({subj.progress_percentage}%)
                        </span>
                      </div>

                      <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div 
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${subj.progress_percentage}%`, backgroundColor: subj.color || '#4F46E5' }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Revision Session Activity Feed */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-emerald-600" />
                    Recently Revised Topics
                  </h3>
                  <span className="text-xs text-slate-400 font-semibold">Revision History</span>
                </div>

                {dashboardData.recent_sessions && dashboardData.recent_sessions.length > 0 ? (
                  <div className="space-y-2.5">
                    {dashboardData.recent_sessions.map(s => (
                      <div 
                        key={s.id}
                        className="p-3 bg-slate-50/80 dark:bg-slate-800/40 rounded-2xl border border-slate-200/60 dark:border-slate-700/40 flex items-center justify-between text-xs gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-slate-800 dark:text-slate-200 truncate">
                            {s.topic_title}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            Revision #{s.revision_number} &bull; {s.duration_minutes}m on {s.session_date}
                          </div>
                        </div>

                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase shrink-0 ${
                          s.confidence_rating === 'high' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' :
                          s.confidence_rating === 'low' ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300' :
                          'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        }`}>
                          {s.confidence_rating === 'high' ? 'Mastered' : s.confidence_rating === 'low' ? 'Needs Practice' : 'Understood'}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 py-4 text-center">No completed revision sessions yet. Start your first session!</p>
                )}
              </div>

            </div>

          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 3. SUBJECT-WISE SYLLABUS BROWSER VIEW */}
      {/* ============================================================== */}
      {currentView === 'syllabus' && (
        <div className="space-y-6">
          
          {/* Subject Pills Selection */}
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
            {subjectsBrowser.map(subj => (
              <button
                key={subj.id}
                onClick={() => setSelectedSubjectId(subj.id)}
                className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2.5 shrink-0 cursor-pointer ${
                  selectedSubjectId === subj.id
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: subj.color || '#4F46E5' }} />
                <span>{subj.code}</span>
                <span className="hidden sm:inline">&bull; {subj.name}</span>
              </button>
            ))}
          </div>

          {/* Search & Filter Bar */}
          <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search topics by title or keyword..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
              <Filter className="w-4 h-4 text-slate-500" />
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-300 focus:outline-hidden"
              >
                <option value="all">All Topics</option>
                <option value="in_revision">In My Revision List</option>
                <option value="not_added">Not Added Yet</option>
                <option value="completed">Fully Mastered</option>
                <option value="overdue">Needs Review (Overdue)</option>
              </select>
            </div>
          </div>

          {/* Chapters and Topics Accordion */}
          {(() => {
            const currentSubj = subjectsBrowser.find(s => s.id === selectedSubjectId) || subjectsBrowser[0];
            if (!currentSubj) {
              return <div className="text-center py-12 text-xs text-slate-500">No subjects found in your profile.</div>;
            }

            return (
              <div className="space-y-4">
                {currentSubj.chapters.map(chapter => {
                  const filteredTopics = chapter.topics.filter(t => {
                    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase());
                    if (!matchesSearch) return false;
                    if (statusFilter === 'all') return true;
                    if (statusFilter === 'in_revision') return t.is_in_revision;
                    if (statusFilter === 'not_added') return !t.is_in_revision;
                    if (statusFilter === 'completed') return t.revision_status === 'completed';
                    if (statusFilter === 'overdue') return t.is_overdue;
                    return true;
                  });

                  if (filteredTopics.length === 0 && searchQuery) return null;

                  return (
                    <div 
                      key={chapter.id}
                      className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden"
                    >
                      {/* Chapter Header */}
                      <div className="p-4 sm:p-5 bg-slate-50/90 dark:bg-slate-800/70 border-b border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-indigo-600" />
                            {chapter.title}
                          </h4>
                          <p className="text-[11px] text-slate-500 font-medium">
                            {chapter.in_revision_count} of {chapter.total_topics} topics in your revision list
                          </p>
                        </div>

                        {chapter.in_revision_count < chapter.total_topics && (
                          <button
                            onClick={() => handleAddChapterToRevision(chapter.id)}
                            className="px-3.5 py-1.5 bg-indigo-50 dark:bg-indigo-950/80 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-300 rounded-xl text-xs font-bold border border-indigo-200 dark:border-indigo-800 flex items-center gap-1.5 cursor-pointer shrink-0 transition-all active:scale-98"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add All Topics in this Unit ({chapter.total_topics - chapter.in_revision_count} remaining)</span>
                          </button>
                        )}
                      </div>

                      {/* Topic Rows */}
                      <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                        {filteredTopics.map(topic => (
                          <div 
                            key={topic.id}
                            className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                          >
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-bold text-slate-900 dark:text-white">
                                  {topic.title}
                                </span>

                                {topic.is_in_revision ? (
                                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                                    topic.revision_status === 'completed'
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300'
                                      : topic.is_overdue
                                      ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-300'
                                      : 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950 dark:text-indigo-300'
                                  }`}>
                                    {topic.revision_status === 'completed' ? 'Mastered' : topic.is_overdue ? 'Needs Review' : 'Ready to Revise'}
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-medium text-slate-400">
                                    Not Added Yet
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-3 text-[11px] text-slate-500">
                                <span>~{topic.estimated_minutes} mins estimated</span>
                                {topic.is_in_revision && (
                                  <>
                                    <span>&bull;</span>
                                    <span>Revised {topic.revision_count} time(s)</span>
                                    {topic.next_revision_date && (
                                      <>
                                        <span>&bull;</span>
                                        <span>Next: {topic.next_revision_date}</span>
                                      </>
                                    )}
                                  </>
                                )}
                              </div>
                            </div>

                            <div className="shrink-0 flex items-center gap-2">
                              {topic.is_in_revision ? (
                                <button
                                  onClick={() => openTopicWorkspace(topic.revision_id)}
                                  className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer transition-all active:scale-98"
                                >
                                  <span>Open Workspace</span>
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleAddTopicToRevision(topic.id)}
                                  className="px-3.5 py-1.5 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 cursor-pointer transition-all"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                  <span>Add to Revision</span>
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </div>
      )}

      {/* ============================================================== */}
      {/* 4. REVISION WORKSPACE (DEDICATED TOPIC INTERFACE) */}
      {/* ============================================================== */}
      {currentView === 'workspace' && activeTopicDetail && (
        <div className="space-y-6 animate-fadeIn">
          
          {/* Header Bar */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <button
                onClick={() => setCurrentView('syllabus')}
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer mb-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Topics List</span>
              </button>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-mono">
                  {activeTopicDetail.subject_code}
                </span>
                <span className="text-xs text-slate-400">&bull; {activeTopicDetail.display_unit}</span>
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                {activeTopicDetail.display_title}
              </h2>

              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 font-medium pt-1">
                <span className="font-bold text-indigo-600 dark:text-indigo-400">
                  Revision Round #{activeTopicDetail.revision_count + 1}
                </span>
                <span>&bull;</span>
                <span>Next Scheduled: {activeTopicDetail.next_revision_date || 'Today'}</span>
                {activeTopicDetail.is_overdue && (
                  <span className="text-rose-600 font-extrabold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Missed Scheduled Date
                  </span>
                )}
              </div>
            </div>

            {/* Study Countdown Timer Widget */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center gap-4 shrink-0 shadow-xs">
              <div className="text-center pr-1">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Study Timer</span>
                <span className="text-3xl font-black font-mono text-indigo-600 dark:text-indigo-400">
                  {formatTime(timerSeconds)}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setTimerRunning(!timerRunning)}
                  className={`p-3 rounded-2xl text-white font-bold cursor-pointer transition-all shadow-sm active:scale-95 ${
                    timerRunning ? 'bg-amber-500 hover:bg-amber-600' : 'bg-indigo-600 hover:bg-indigo-700'
                  }`}
                  title={timerRunning ? "Pause Timer" : "Start Timer"}
                >
                  {timerRunning ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
                </button>
                <button
                  onClick={() => {
                    setTimerRunning(false);
                    setTimerSeconds(15 * 60);
                  }}
                  className="p-3 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-2xl hover:bg-slate-300 cursor-pointer transition-all"
                  title="Reset 15 min"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Workspace Tabs */}
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 overflow-x-auto">
            <button
              onClick={() => setWorkspaceTab('notes')}
              className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
                workspaceTab === 'notes'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Study Notes & Summary</span>
            </button>

            <button
              onClick={() => setWorkspaceTab('flashcards')}
              className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
                workspaceTab === 'flashcards'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Practice Flashcards ({activeTopicDetail.flashcards?.length || 0})</span>
            </button>

            <button
              onClick={() => setWorkspaceTab('quiz')}
              className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
                workspaceTab === 'quiz'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <HelpCircle className="w-4 h-4" />
              <span>Quick Practice Quiz</span>
            </button>

            <button
              onClick={() => setWorkspaceTab('tutor')}
              className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
                workspaceTab === 'tutor'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Sparkles className="w-4 h-4 text-violet-400" />
              <span>Ask AI Tutor</span>
            </button>
          </div>

          {/* TAB 1: NOTES & CONCEPTS */}
          {workspaceTab === 'notes' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
              
              {/* LEFT COLUMN: AI Generated Structured Notes */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm p-5 sm:p-6 flex flex-col h-[640px]">
                
                {/* Header Card */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-violet-50 dark:bg-violet-950/70 border border-violet-100 dark:border-violet-800/80 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold shrink-0">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                        AI Study Notes & Summary
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                        Core concepts, plain definitions, formulas & exam tips.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleGenerateAINotes}
                    disabled={generatingNotes}
                    className="px-3.5 py-1.5 bg-violet-50 dark:bg-violet-950/80 hover:bg-violet-100 text-violet-700 dark:text-violet-300 text-xs font-bold rounded-xl border border-violet-200 dark:border-violet-800 flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-all shadow-2xs"
                  >
                    {generatingNotes ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    <span>{generatingNotes ? "Generating..." : "Regenerate AI Notes"}</span>
                  </button>
                </div>

                {/* Notes Body Area */}
                {activeTopicDetail.notes && activeTopicDetail.notes.length > 0 ? (
                  <div className="flex-1 overflow-y-auto modal-scrollbar pt-4 pr-1.5 space-y-4">
                    {activeTopicDetail.notes.filter(n => n.is_ai_generated || n.overview || n.definitions).map(n => (
                      <div key={n.id} className="space-y-4">
                        
                        {/* Title Bar */}
                        <div className="flex items-center justify-between px-1">
                          <span className="text-[11px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5" />
                            <span>{n.title}</span>
                          </span>
                          <span className="text-[10px] font-semibold text-slate-400">
                            AI Generated Summary
                          </span>
                        </div>

                        {/* Section 1: Summary in Plain Words */}
                        {n.overview && (
                          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-indigo-50/70 via-indigo-50/30 to-violet-50/40 dark:from-indigo-950/40 dark:via-slate-850 dark:to-indigo-950/20 border border-indigo-200/80 dark:border-indigo-900/60 space-y-2 shadow-2xs">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-extrabold text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
                                <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                                <span>Summary in Plain Words</span>
                              </span>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100/80 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">
                                Plain English
                              </span>
                            </div>
                            {renderFormattedNoteSection(n.overview)}
                          </div>
                        )}

                        {/* Section 2: Important Definitions */}
                        {n.definitions && (
                          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 dark:bg-slate-850/70 border border-slate-200/80 dark:border-slate-800 space-y-2.5 shadow-2xs">
                            <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900 dark:text-white">
                              <Bookmark className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                              <span>Important Definitions & Terminology</span>
                            </div>
                            {renderFormattedNoteSection(n.definitions)}
                          </div>
                        )}

                        {/* Section 3: Core Points to Remember */}
                        {n.key_concepts && (
                          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 dark:bg-slate-850/70 border border-slate-200/80 dark:border-slate-800 space-y-2.5 shadow-2xs">
                            <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900 dark:text-white">
                              <CheckSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                              <span>Key Principles & Rules</span>
                            </div>
                            {renderFormattedNoteSection(n.key_concepts)}
                          </div>
                        )}

                        {/* Section 4: Code & Formulas */}
                        {n.formulas_or_code && (
                          <div className="rounded-2xl border border-neutral-700/80 bg-[#1a1a1a] text-neutral-100 overflow-hidden shadow-sm">
                            <div className="flex items-center justify-between px-4 py-2.5 border-b border-neutral-800 bg-[#212121]">
                              <span className="text-xs font-bold text-neutral-300 flex items-center gap-2">
                                <Code2 className="w-4 h-4 text-indigo-400" />
                                <span>Formulas & Code Implementation</span>
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopySnippet(n.formulas_or_code, n.id)}
                                className="px-2 py-1 rounded-lg text-[10px] font-bold text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors flex items-center gap-1 cursor-pointer"
                              >
                                {copiedCodeIdx === n.id ? (
                                  <>
                                    <Check className="w-3 h-3 text-emerald-400" />
                                    <span className="text-emerald-400">Copied!</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3" />
                                    <span>Copy Code</span>
                                  </>
                                )}
                              </button>
                            </div>
                            <pre className="p-4 text-xs font-mono overflow-x-auto leading-relaxed text-indigo-200 modal-scrollbar selection:bg-indigo-600">
                              {n.formulas_or_code}
                            </pre>
                          </div>
                        )}

                        {/* Section 5: Real-Life Examples */}
                        {n.examples && (
                          <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/60 space-y-2 shadow-2xs">
                            <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-900 dark:text-emerald-200">
                              <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                              <span>Real-Life Examples & Analogies</span>
                            </div>
                            {renderFormattedNoteSection(n.examples)}
                          </div>
                        )}

                        {/* Section 6: Exam Tips & Common Traps */}
                        {n.exam_tips && (
                          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/30 border border-amber-200/90 dark:border-amber-800/70 space-y-2 shadow-2xs">
                            <div className="flex items-center gap-2 text-xs font-extrabold text-amber-900 dark:text-amber-200">
                              <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                              <span>High-Yield Exam Tips</span>
                            </div>
                            {renderFormattedNoteSection(n.exam_tips)}
                          </div>
                        )}

                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
                    <div className="w-16 h-16 rounded-3xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mx-auto">
                      <FileText className="w-8 h-8" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">No structured notes yet</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Generate high-yield chapter summaries and exam definitions in seconds.</p>
                    </div>
                    <button
                      onClick={handleGenerateAINotes}
                      disabled={generatingNotes}
                      className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer inline-flex items-center gap-2 transition-all"
                    >
                      {generatingNotes ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                      <span>Generate Study Notes with AI</span>
                    </button>
                  </div>
                )}
              </div>

              {/* RIGHT COLUMN: Personal Notes & Formulas */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm p-5 sm:p-6 flex flex-col h-[640px]">
                
                {/* Header Card */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-100 dark:border-indigo-800/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                        Your Personal Notes & Formulas
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                        Active recall cheat sheet saved directly to your topic.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {personalNotesSavedTime && (
                      <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-1 rounded-md border border-emerald-200 dark:border-emerald-800">
                        <Check className="w-3 h-3" />
                        <span>Saved {personalNotesSavedTime}</span>
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={handleSavePersonalNotes}
                      disabled={savingPersonalNotes}
                      className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5 transition-all active:scale-98 disabled:opacity-60"
                    >
                      {savingPersonalNotes ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <Save className="w-3.5 h-3.5" />
                          <span>Save Notes</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Form Fields Area */}
                <div className="flex-1 flex flex-col justify-between py-4 space-y-4 overflow-y-auto modal-scrollbar pr-1">
                  
                  {/* Field 1: Key Formulas & Quick Rules */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                        <Zap className="w-3.5 h-3.5 text-amber-500" />
                        <span>Key Formulas, Syntax & Quick Rules</span>
                      </label>

                      {/* Quick Insertion Chips */}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setSessionKeyPoints(prev => prev + (prev ? '\n' : '') + '• Formula: ')}
                          className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors cursor-pointer"
                        >
                          + Formula
                        </button>
                        <button
                          type="button"
                          onClick={() => setSessionKeyPoints(prev => prev + (prev ? '\n' : '') + '• Rule: ')}
                          className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors cursor-pointer"
                        >
                          + Rule
                        </button>
                      </div>
                    </div>

                    <textarea
                      rows={5}
                      value={sessionKeyPoints}
                      onChange={e => setSessionKeyPoints(e.target.value)}
                      placeholder="Write down critical equations, method syntax (e.g. .filter(p)), or cheat sheet facts..."
                      className="w-full p-3.5 bg-slate-50/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 leading-relaxed resize-none transition-all"
                    />
                  </div>

                  {/* Field 2: Tricky Concepts & Personal Observations */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                        <Brain className="w-3.5 h-3.5 text-violet-500" />
                        <span>Tricky Concepts & Personal Observations</span>
                      </label>

                      {/* Quick Insertion Chips */}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setSessionNotes(prev => prev + (prev ? '\n' : '') + '• Common Trap: ')}
                          className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors cursor-pointer"
                        >
                          + Common Trap
                        </button>
                        <button
                          type="button"
                          onClick={() => setSessionNotes(prev => prev + (prev ? '\n' : '') + '• Ask Tutor: ')}
                          className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors cursor-pointer"
                        >
                          + Question
                        </button>
                      </div>
                    </div>

                    <textarea
                      rows={5}
                      value={sessionNotes}
                      onChange={e => setSessionNotes(e.target.value)}
                      placeholder="Points you struggled with, edge cases, questions to ask, or steps you figured out today..."
                      className="w-full p-3.5 bg-slate-50/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 leading-relaxed resize-none transition-all"
                    />
                  </div>

                </div>

                {/* Bottom Footer Notice */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span>Notes persist and are available every time you revise this topic.</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleSavePersonalNotes}
                    disabled={savingPersonalNotes}
                    className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline cursor-pointer"
                  >
                    Save now →
                  </button>
                </div>

              </div>

            </div>
          )}

          {/* TAB 2: FLASHCARDS */}
          {workspaceTab === 'flashcards' && (
            <div className="max-w-2xl mx-auto space-y-5">
              {activeTopicDetail.flashcards && activeTopicDetail.flashcards.length > 0 ? (
                (() => {
                  const rawCards = activeTopicDetail.flashcards || [];
                  const totalCards = cardOrder.length || rawCards.length;
                  const currentRealIdx = cardOrder[flashcardIdx] ?? flashcardIdx;
                  const card = rawCards[currentRealIdx] || rawCards[0];
                  const progressPct = Math.round(((flashcardIdx + 1) / totalCards) * 100);

                  if (deckFinished) {
                    return (
                      <div className="p-8 sm:p-10 text-center bg-gradient-to-b from-white via-indigo-50/40 to-white dark:from-slate-900 dark:via-slate-850 dark:to-slate-900 rounded-3xl border-2 border-indigo-200/90 dark:border-indigo-800/80 shadow-2xl space-y-6 animate-in fade-in zoom-in-95 duration-200">
                        <div className="relative inline-block">
                          <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-amber-400 via-amber-500 to-yellow-500 text-white flex items-center justify-center shadow-xl shadow-amber-500/30 mx-auto">
                            <Trophy className="w-10 h-10 stroke-[2.2]" />
                          </div>
                          <div className="absolute -top-1.5 -right-1.5 w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center text-sm font-black shadow-md border-2 border-white dark:border-slate-900">
                            ✓
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                            Deck Completed! Great Job! 🎉
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium max-w-md mx-auto">
                            You've reviewed all {totalCards} flashcards for this topic. Consistent spaced repetition locks knowledge into long-term memory!
                          </p>
                        </div>

                        {/* Summary Stats Grid */}
                        <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
                          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 text-center">
                            <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 block">
                              {masteredIds.length}
                            </span>
                            <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider">
                              Mastered
                            </span>
                          </div>

                          <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/80 text-center">
                            <span className="text-2xl font-black text-rose-600 dark:text-rose-400 block">
                              {learningIds.length}
                            </span>
                            <span className="text-[11px] font-bold text-rose-700 dark:text-rose-300 uppercase tracking-wider">
                              Still Learning
                            </span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => {
                              setDeckFinished(false);
                              setFlashcardIdx(0);
                              setIsFlipped(false);
                            }}
                            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer flex items-center gap-2 transition-transform active:scale-98"
                          >
                            <RotateCcw className="w-4 h-4" />
                            <span>Practice Deck Again</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setWorkspaceTab('quiz')}
                            className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-white rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 cursor-pointer flex items-center gap-2 transition-colors"
                          >
                            <HelpCircle className="w-4 h-4 text-indigo-500" />
                            <span>Take Practice Quiz</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setWorkspaceTab('notes')}
                            className="px-4 py-2.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white text-xs font-bold cursor-pointer transition-colors"
                          >
                            <span>Back to Notes</span>
                          </button>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-4">
                      {/* Top Deck Progress Bar */}
                      <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden shadow-inner">
                        <div 
                          className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 h-full rounded-full transition-all duration-300 ease-out"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>

                      {/* Header Deck Controls */}
                      <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                            <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                            <span>Card {flashcardIdx + 1} of {totalCards}</span>
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                            {progressPct}%
                          </span>

                          {/* Live Score Counter Badges */}
                          {masteredIds.length > 0 && (
                            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                              ✓ {masteredIds.length} Mastered
                            </span>
                          )}
                          {learningIds.length > 0 && (
                            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                              🔄 {learningIds.length} Learning
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          {/* Shuffle Button */}
                          <button
                            type="button"
                            onClick={isShuffled ? handleResetShuffle : handleShuffleCards}
                            className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                              isShuffled
                                ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border-indigo-300 dark:border-indigo-700'
                                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-indigo-600'
                            }`}
                            title={isShuffled ? "Reset card order" : "Shuffle card deck"}
                          >
                            <Shuffle className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">{isShuffled ? "Shuffled" : "Shuffle"}</span>
                          </button>

                          {/* Restart Deck Button */}
                          <button
                            type="button"
                            onClick={() => {
                              setFlashcardIdx(0);
                              setIsFlipped(false);
                              setDeckFinished(false);
                            }}
                            className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer"
                            title="Restart deck from beginning"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>

                          {/* Generate AI Flashcards */}
                          <button
                            onClick={handleGenerateFlashcards}
                            disabled={generatingCards}
                            className="px-3 py-1.5 bg-violet-50 dark:bg-violet-950/80 hover:bg-violet-100 text-violet-700 dark:text-violet-300 text-xs font-bold rounded-xl border border-violet-200 dark:border-violet-800 flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-all shadow-2xs"
                          >
                            {generatingCards ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                            <span className="hidden sm:inline">{generatingCards ? "Generating..." : "Generate AI Cards"}</span>
                          </button>
                        </div>
                      </div>

                      {/* 3D Interactive Flip Card */}
                      <div 
                        onClick={() => setIsFlipped(!isFlipped)}
                        className="relative w-full h-[320px] sm:h-[350px] cursor-pointer select-none [perspective:1400px] group"
                      >
                        <div 
                          className={`w-full h-full relative transition-all duration-500 ease-out [transform-style:preserve-3d] ${
                            isFlipped ? '[transform:rotateY(180deg)]' : ''
                          }`}
                        >
                          {/* ================= FRONT SIDE (QUESTION) ================= */}
                          <div className={`absolute inset-0 w-full h-full [backface-visibility:hidden] rounded-3xl p-6 sm:p-8 flex flex-col justify-between border-2 shadow-2xl transition-all duration-300 ${
                            isDark 
                              ? 'bg-gradient-to-br from-slate-900 via-slate-850 to-indigo-950/40 border-indigo-500/40 shadow-indigo-950/40 hover:border-indigo-400' 
                              : 'bg-gradient-to-br from-white via-indigo-50/40 to-violet-50/50 border-indigo-200/90 shadow-xl shadow-indigo-500/5 hover:border-indigo-400 hover:shadow-2xl hover:shadow-indigo-500/10'
                          }`}>
                            {/* Decorative Radial Glow */}
                            <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -z-0" />

                            {/* Top Header */}
                            <div className="flex items-center justify-between text-xs relative z-10">
                              <div className="flex items-center gap-2">
                                <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-indigo-100 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 flex items-center gap-1.5 shadow-2xs">
                                  <HelpCircle className="w-3.5 h-3.5" />
                                  <span>Question</span>
                                </span>
                                {card.difficulty && (
                                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                                    card.difficulty === 'easy' 
                                      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                                      : card.difficulty === 'hard'
                                      ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                                      : 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800'
                                  }`}>
                                    {card.difficulty === 'easy' ? 'Basics' : card.difficulty === 'hard' ? 'Advanced' : 'Standard'}
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                <button
                                  type="button"
                                  onClick={() => handleSpeakCard(card.front_prompt)}
                                  className={`p-1.5 rounded-xl border transition-colors cursor-pointer ${
                                    isSpeaking 
                                      ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-600 border-indigo-300' 
                                      : 'bg-white/80 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:text-indigo-600'
                                  }`}
                                  title="Read Question Aloud"
                                >
                                  <Volume2 className={`w-3.5 h-3.5 ${isSpeaking ? 'animate-pulse' : ''}`} />
                                </button>
                              </div>
                            </div>

                            {/* Main Question Text */}
                            <div className="my-auto py-4 text-center px-2 sm:px-6 relative z-10">
                              <h3 className="text-lg sm:text-xl md:text-2xl font-black text-slate-900 dark:text-white leading-relaxed tracking-tight">
                                {renderFlashcardContent(card.front_prompt)}
                              </h3>
                            </div>

                            {/* Bottom Hint Pill */}
                            <div className="flex items-center justify-between text-xs pt-3 border-t border-indigo-100/60 dark:border-slate-800 relative z-10">
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 font-bold text-[11px] border border-indigo-200/60 dark:border-indigo-800 group-hover:scale-102 transition-transform shadow-2xs">
                                <RotateCcw className="w-3 h-3 group-hover:rotate-180 transition-transform duration-500" />
                                <span>Tap card or press Space to see answer</span>
                              </span>
                              <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                                Card {flashcardIdx + 1} of {totalCards}
                              </span>
                            </div>
                          </div>

                          {/* ================= BACK SIDE (ANSWER) ================= */}
                          <div className={`absolute inset-0 w-full h-full [backface-visibility:hidden] [transform:rotateY(180deg)] rounded-3xl p-6 sm:p-8 flex flex-col justify-between border-2 shadow-2xl transition-all duration-300 ${
                            isDark 
                              ? 'bg-gradient-to-br from-slate-900 via-slate-850 to-emerald-950/40 border-emerald-500/40 shadow-emerald-950/40' 
                              : 'bg-gradient-to-br from-white via-emerald-50/40 to-teal-50/50 border-emerald-300/90 shadow-xl shadow-emerald-500/5'
                          }`}>
                            {/* Decorative Radial Glow */}
                            <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -z-0" />

                            {/* Top Header */}
                            <div className="flex items-center justify-between text-xs relative z-10">
                              <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1.5 shadow-2xs">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                <span>Answer & Explanation</span>
                              </span>

                              <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                <button
                                  type="button"
                                  onClick={() => handleSpeakCard(card.back_answer)}
                                  className={`p-1.5 rounded-xl border transition-colors cursor-pointer ${
                                    isSpeaking 
                                      ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-600 border-emerald-300' 
                                      : 'bg-white/80 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:text-emerald-600'
                                  }`}
                                  title="Read Answer Aloud"
                                >
                                  <Volume2 className={`w-3.5 h-3.5 ${isSpeaking ? 'animate-pulse' : ''}`} />
                                </button>
                              </div>
                            </div>

                            {/* Main Answer Text */}
                            <div className="my-auto py-4 text-center px-2 sm:px-6 relative z-10 overflow-y-auto max-h-[190px] modal-scrollbar">
                              <p className="text-base sm:text-lg md:text-xl font-bold text-slate-900 dark:text-white leading-relaxed tracking-tight">
                                {renderFlashcardContent(card.back_answer)}
                              </p>
                            </div>

                            {/* Bottom Hint Pill */}
                            <div className="flex items-center justify-between text-xs pt-3 border-t border-emerald-100/60 dark:border-slate-800 relative z-10">
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 font-bold text-[11px] border border-emerald-200/60 dark:border-emerald-800 shadow-2xs">
                                <RotateCcw className="w-3 h-3" />
                                <span>Tap to flip back to question</span>
                              </span>
                              <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                                How did you do? Rate below ↓
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* ACTION & NAVIGATION BUTTONS */}
                      <div className="space-y-3">
                        {/* Primary Rating Buttons */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => handleFlashcardReview(1)}
                            className="group py-3.5 px-5 bg-gradient-to-r from-rose-50 to-orange-50 hover:from-rose-100 hover:to-orange-100 text-rose-700 dark:from-rose-950/50 dark:to-orange-950/40 dark:text-rose-300 rounded-2xl text-xs sm:text-sm font-black border border-rose-200 dark:border-rose-800/80 flex items-center justify-center gap-2.5 cursor-pointer shadow-xs hover:shadow-md transition-all active:scale-98"
                          >
                            <div className="w-6 h-6 rounded-lg bg-rose-100 dark:bg-rose-900/60 text-rose-600 dark:text-rose-300 flex items-center justify-center shrink-0 group-hover:rotate-180 transition-transform duration-500">
                              <RotateCcw className="w-3.5 h-3.5" />
                            </div>
                            <div className="text-left">
                              <span className="block leading-tight">Still Learning</span>
                              <span className="text-[10px] font-semibold text-rose-500 dark:text-rose-400 block opacity-90">Review again soon • [Key 1]</span>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleFlashcardReview(4)}
                            className="group py-3.5 px-5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-2xl text-xs sm:text-sm font-black shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2.5 cursor-pointer transition-all active:scale-98 hover:scale-[1.01]"
                          >
                            <div className="w-6 h-6 rounded-lg bg-white/20 text-white flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                              <Check className="w-4 h-4 stroke-[3]" />
                            </div>
                            <div className="text-left">
                              <span className="block leading-tight">I Know This!</span>
                              <span className="text-[10px] font-semibold text-emerald-100 block opacity-90">Mastered • [Key 2]</span>
                            </div>
                          </button>
                        </div>

                        {/* Secondary Nav & Shortcuts */}
                        <div className="flex items-center justify-between text-xs text-slate-500 px-1 pt-1">
                          <button
                            type="button"
                            disabled={flashcardIdx === 0}
                            onClick={handlePrevCard}
                            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-40 transition-all shadow-2xs"
                          >
                            <ChevronLeft className="w-4 h-4" />
                            <span>Previous Card</span>
                          </button>

                          <div className="hidden sm:flex items-center gap-2.5 text-[11px] text-slate-400">
                            <span>Press <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[10px] border border-slate-200 dark:border-slate-700">Space</kbd> to flip</span>
                            <span>•</span>
                            <span><kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[10px] border border-slate-200 dark:border-slate-700">←</kbd> <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[10px] border border-slate-200 dark:border-slate-700">→</kbd> navigate</span>
                          </div>

                          <button
                            type="button"
                            disabled={flashcardIdx + 1 >= totalCards}
                            onClick={handleNextCard}
                            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-40 transition-all shadow-2xs"
                          >
                            <span>Next Card</span>
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="p-16 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
                  <div className="w-16 h-16 rounded-3xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mx-auto">
                    <Layers className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">No flashcards created for this topic yet</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Generate high-yield active recall flashcards in seconds using AI.</p>
                  </div>
                  <button
                    onClick={handleGenerateFlashcards}
                    disabled={generatingCards}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer inline-flex items-center gap-2 transition-all"
                  >
                    {generatingCards ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    <span>{generatingCards ? "Generating..." : "Generate 5 Flashcards with AI"}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: PRACTICE QUIZ (MCQS) */}
          {workspaceTab === 'quiz' && (
            <div className="max-w-3xl mx-auto space-y-6">
              {!activeQuiz ? (
                /* QUIZ SETUP SCREEN */
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-hidden transition-all">
                  {/* Hero Header */}
                  <div className="p-8 pb-6 text-center border-b border-slate-100 dark:border-slate-800/80 bg-gradient-to-b from-indigo-50/70 via-slate-50/30 to-transparent dark:from-indigo-950/30 dark:via-slate-900 dark:to-slate-900">
                    <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-indigo-600 via-indigo-700 to-violet-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-indigo-500/25 mb-3.5 transform hover:scale-105 transition-transform">
                      <Trophy className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                      Take a Quick Practice Quiz
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-1.5 leading-relaxed">
                      Test your memory with multiple choice questions and instant explanations for <strong className="text-slate-800 dark:text-slate-200">{activeTopicDetail?.syllabus_topic?.name || 'this topic'}</strong>. Features an active countdown timer and step-by-step solutions.
                    </p>
                  </div>

                  <div className="p-8 pt-6 space-y-6">
                    {/* 1. Question Count Selection Cards */}
                    <div>
                      <div className="flex items-center justify-between mb-2.5">
                        <label className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                          <CheckSquare className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                          <span>1. Question Count</span>
                        </label>
                        <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500">
                          ~2 mins allocated per question
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {[
                          { count: 5, label: "5 Questions", badge: "⚡ Quick Check", time: "10 Mins", desc: "Fast retention checkup" },
                          { count: 10, label: "10 Questions", badge: "🎯 Recommended", time: "20 Mins", desc: "Standard exam readiness" },
                          { count: 15, label: "15 Questions", badge: "🏆 Deep Test", time: "30 Mins", desc: "Comprehensive review" }
                        ].map(item => {
                          const isSelected = quizQuestionCount === item.count;
                          return (
                            <button
                              type="button"
                              key={item.count}
                              onClick={() => setQuizQuestionCount(item.count)}
                              className={`p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                                isSelected
                                  ? 'bg-indigo-50/80 dark:bg-indigo-950/50 border-indigo-600 dark:border-indigo-500 ring-2 ring-indigo-500/20 shadow-xs'
                                  : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1.5">
                                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ${
                                  isSelected
                                    ? 'bg-indigo-600 text-white'
                                    : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                                }`}>
                                  {item.badge}
                                </span>
                                <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-indigo-500" />
                                  {item.time}
                                </span>
                              </div>
                              <div className="text-sm font-black text-slate-900 dark:text-white">
                                {item.label}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                {item.desc}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 2. Difficulty Selection Cards */}
                    <div>
                      <div className="flex items-center justify-between mb-2.5">
                        <label className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                          <Sliders className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                          <span>2. Difficulty Level</span>
                        </label>
                        <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500">
                          Tailors question complexity
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {[
                          { id: 'easy', label: "Easy (Basics)", badge: "🌱 Fundamentals", desc: "Core terms & fundamental concepts" },
                          { id: 'medium', label: "Medium (Standard)", badge: "⚡ Exam Ready", desc: "Typical university exam questions" },
                          { id: 'hard', label: "Hard (Challenging)", badge: "🔥 Deep Dive", desc: "Edge cases & tricky logic puzzles" }
                        ].map(item => {
                          const isSelected = quizDifficulty === item.id;
                          return (
                            <button
                              type="button"
                              key={item.id}
                              onClick={() => setQuizDifficulty(item.id)}
                              className={`p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                                isSelected
                                  ? 'bg-indigo-50/80 dark:bg-indigo-950/50 border-indigo-600 dark:border-indigo-500 ring-2 ring-indigo-500/20 shadow-xs'
                                  : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              <div className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                                {item.badge}
                              </div>
                              <div className="text-sm font-black text-slate-900 dark:text-white">
                                {item.label}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                {item.desc}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Features Strip */}
                    <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-700 dark:text-slate-300">
                      <div className="flex items-center gap-2 font-bold">
                        <Timer className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        <span>Working Timer: <strong className="text-indigo-600 dark:text-indigo-400">{quizQuestionCount * 2} minutes</strong></span>
                      </div>
                      <div className="flex items-center gap-2 font-bold">
                        <Sparkles className="w-4 h-4 text-amber-500" />
                        <span>Instant Explanations</span>
                      </div>
                      <div className="flex items-center gap-2 font-bold">
                        <Trophy className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span>Score & Accuracy Tracking</span>
                      </div>
                    </div>

                    {/* Start Button */}
                    <button
                      type="button"
                      onClick={handleGeneratePracticeQuiz}
                      disabled={generatingQuiz}
                      className="w-full py-4 bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-2xl text-xs font-black shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50 transition-all transform active:scale-[0.99]"
                    >
                      {generatingQuiz ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Generating {quizQuestionCount} Questions with AI...</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 fill-white" />
                          <span>Start Practice Quiz ({quizQuestionCount * 2} Min Timer)</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : quizResult ? (
                /* QUIZ RESULTS SCREEN */
                <div className="space-y-6">
                  {/* Results Hero Card */}
                  <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm text-center relative overflow-hidden">
                    <div className="w-20 h-20 rounded-3xl mx-auto flex items-center justify-center mb-3 shadow-lg shadow-indigo-500/10 bg-gradient-to-tr from-indigo-500/10 to-violet-500/10 border border-indigo-100 dark:border-indigo-900">
                      {quizResult.passed ? (
                        <Trophy className="w-10 h-10 text-amber-500" />
                      ) : (
                        <Target className="w-10 h-10 text-indigo-500" />
                      )}
                    </div>

                    <span className={`text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full ${
                      quizResult.passed
                        ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                        : 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                    }`}>
                      {quizResult.passed ? "Passed with Distinction! 🎉" : "Practice Completed — Review Weak Points 💡"}
                    </span>

                    <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-3">
                      {quizResult.passed ? "Outstanding Performance!" : "Good Effort!"}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-1">
                      {quizResult.passed
                        ? "You have demonstrated strong grasp over these concepts. Keep up the high retention streak!"
                        : "Take a few minutes to review the detailed answers below and ask our AI Tutor about any tricky questions."}
                    </p>

                    {/* Stats Metric Strip */}
                    <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
                      <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl">
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Score</div>
                        <div className="text-lg font-black text-indigo-600 dark:text-indigo-400 mt-0.5">
                          {quizResult.score} / {quizResult.total_questions}
                        </div>
                      </div>
                      <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl">
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Accuracy</div>
                        <div className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
                          {quizResult.percentage}%
                        </div>
                      </div>
                      <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl">
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Time Taken</div>
                        <div className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
                          {formatDurationText(quizTimeTaken)}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Question Review Section with Filter Pills */}
                  <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                      <div>
                        <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                          <CheckSquare className="w-4 h-4 text-indigo-600" />
                          <span>Question Review & Instant Solutions</span>
                        </h4>
                        <p className="text-[11px] text-slate-500">
                          Inspect your chosen answers and read why each answer is correct.
                        </p>
                      </div>

                      {/* Filter buttons: All, Correct, Incorrect */}
                      <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl self-start sm:self-auto">
                        <button
                          type="button"
                          onClick={() => setQuizResultFilter('all')}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            quizResultFilter === 'all'
                              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          All ({quizResult.breakdown.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setQuizResultFilter('correct')}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            quizResultFilter === 'correct'
                              ? 'bg-emerald-600 text-white shadow-2xs'
                              : 'text-slate-500 hover:text-emerald-600'
                          }`}
                        >
                          Correct ({quizResult.breakdown.filter(b => b.is_correct).length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setQuizResultFilter('incorrect')}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            quizResultFilter === 'incorrect'
                              ? 'bg-rose-600 text-white shadow-2xs'
                              : 'text-slate-500 hover:text-rose-600'
                          }`}
                        >
                          Needs Review ({quizResult.breakdown.filter(b => !b.is_correct).length})
                        </button>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {quizResult.breakdown
                        .filter(item => {
                          if (quizResultFilter === 'correct') return item.is_correct;
                          if (quizResultFilter === 'incorrect') return !item.is_correct;
                          return true;
                        })
                        .map((item, idx) => (
                          <div
                            key={item.question_id || idx}
                            className={`p-5 rounded-2xl border text-xs space-y-3 transition-all ${
                              item.is_correct
                                ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60'
                                : 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800/60'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <span className="font-bold text-slate-900 dark:text-white text-xs leading-relaxed">
                                {idx + 1}. {renderFlashcardContent(item.prompt)}
                              </span>
                              <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase shrink-0 flex items-center gap-1 ${
                                item.is_correct
                                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                                  : 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                              }`}>
                                {item.is_correct ? <Check className="w-3 h-3 stroke-[3]" /> : <X className="w-3 h-3 stroke-[3]" />}
                                <span>{item.is_correct ? "Correct (+1)" : "Incorrect"}</span>
                              </span>
                            </div>

                            {/* Comparison badge */}
                            <div className="flex flex-wrap items-center gap-3 text-[11px] pt-1">
                              <div className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 ${
                                item.is_correct
                                  ? 'bg-emerald-100/80 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300'
                                  : 'bg-rose-100/80 dark:bg-rose-900/40 text-rose-800 dark:text-rose-300'
                              }`}>
                                <span>Your Choice:</span>
                                <strong>Option {item.user_choice || 'None'}</strong>
                              </div>

                              <div className="px-2.5 py-1 rounded-lg bg-emerald-100/80 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300 font-bold flex items-center gap-1.5">
                                <span>Correct Answer:</span>
                                <strong>Option {item.correct_option}</strong>
                              </div>
                            </div>

                            {/* Step-by-step explanation */}
                            {item.explanation && (
                              <div className="p-3.5 bg-white/90 dark:bg-slate-900/90 rounded-xl text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed border border-slate-200/60 dark:border-slate-800">
                                <div className="font-black text-slate-900 dark:text-white flex items-center gap-1.5 mb-1 text-xs">
                                  <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                                  <span>Why this answer is correct:</span>
                                </div>
                                <div>{renderFlashcardContent(item.explanation)}</div>
                              </div>
                            )}

                            {/* Ask AI Tutor shortcut */}
                            <div className="pt-1 flex justify-end">
                              <button
                                type="button"
                                onClick={() => {
                                  setWorkspaceTab('tutor');
                                  handleSendTutorQuestion(
                                    null,
                                    `Regarding question #${idx + 1}: "${item.prompt}". Could you explain the underlying concept in detail and why Option ${item.correct_option} is the correct answer?`
                                  );
                                }}
                                className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 flex items-center gap-1.5 cursor-pointer py-1 px-2.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors"
                              >
                                <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                                <span>Ask AI Tutor to Explain Further &rarr;</span>
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveQuiz(null);
                          setQuizResult(null);
                          setQuizAnswers({});
                        }}
                        className="flex-1 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-black shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 cursor-pointer transition-all"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Take Another Quiz</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setWorkspaceTab('flashcards')}
                        className="py-3.5 px-5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-2xl text-xs font-bold cursor-pointer transition-all flex items-center gap-2"
                      >
                        <Layers className="w-4 h-4" />
                        <span>Practice Flashcards</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setWorkspaceTab('notes')}
                        className="py-3.5 px-5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-2xl text-xs font-bold cursor-pointer transition-all flex items-center gap-2"
                      >
                        <FileText className="w-4 h-4" />
                        <span>Study Notes</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                /* ACTIVE QUIZ SCREEN */
                <form onSubmit={handleSubmitQuiz} className="space-y-6">
                  {/* Sticky Live Header */}
                  <div className="sticky top-14 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-md transition-all">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                            {activeQuiz.difficulty || quizDifficulty}
                          </span>
                          <h3 className="text-sm font-black text-slate-900 dark:text-white">
                            {activeQuiz.title || 'Revision Practice Quiz'}
                          </h3>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          Answered <strong className="text-indigo-600 dark:text-indigo-400">{Object.keys(quizAnswers).length}</strong> of <strong>{activeQuiz.questions.length}</strong> questions
                        </p>
                      </div>

                      {/* Working Countdown Timer with Controls */}
                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <div className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border font-mono font-black text-sm transition-all ${
                          quizTimerSeconds <= 30
                            ? 'bg-rose-50 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400 border-rose-300 dark:border-rose-700 animate-pulse'
                            : quizTimerSeconds <= 120
                            ? 'bg-amber-50 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 border-amber-300 dark:border-amber-700'
                            : 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800'
                        }`}>
                          <Timer className={`w-4 h-4 ${quizTimerSeconds <= 30 ? 'animate-bounce text-rose-500' : 'text-indigo-500'}`} />
                          <span>{formatQuizTimer(quizTimerSeconds)}</span>
                        </div>

                        {/* Pause / Resume Button */}
                        <button
                          type="button"
                          onClick={() => {
                            setQuizTimerPaused(prev => !prev);
                            showNotification(quizTimerPaused ? "Quiz resumed! Timer running." : "Quiz paused! Take your time.");
                          }}
                          className={`p-2 rounded-xl border text-xs font-bold flex items-center gap-1 cursor-pointer transition-all ${
                            quizTimerPaused
                              ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700 shadow-xs'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
                          }`}
                          title={quizTimerPaused ? "Resume quiz timer" : "Pause quiz timer"}
                        >
                          {quizTimerPaused ? <Play className="w-3.5 h-3.5 fill-white" /> : <Pause className="w-3.5 h-3.5" />}
                          <span className="hidden sm:inline">{quizTimerPaused ? "Resume" : "Pause"}</span>
                        </button>

                        {/* Reset / Exit Button */}
                        <button
                          type="button"
                          onClick={handleResetQuiz}
                          className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:border-rose-200 dark:border-rose-800 text-xs font-bold cursor-pointer transition-all"
                          title="Exit quiz"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Progress Bar & Question Pills Navigator */}
                    <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                      <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-indigo-500 to-violet-600 h-full transition-all duration-300"
                          style={{
                            width: `${Math.min(100, (Object.keys(quizAnswers).length / (activeQuiz.questions.length || 1)) * 100)}%`
                          }}
                        />
                      </div>

                      {/* Question Jump Pills */}
                      <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none">
                        {activeQuiz.questions.map((q, idx) => {
                          const isAnswered = !!quizAnswers[q.id];
                          return (
                            <button
                              type="button"
                              key={q.id}
                              onClick={() => {
                                const el = document.getElementById(`quiz-question-${idx}`);
                                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                              }}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-black shrink-0 transition-all cursor-pointer flex items-center gap-1 ${
                                isAnswered
                                  ? 'bg-indigo-600 text-white shadow-2xs'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                              }`}
                            >
                              <span>Q{idx + 1}</span>
                              {isAnswered && <Check className="w-3 h-3 stroke-[3]" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Paused Alert Banner */}
                  {quizTimerPaused && (
                    <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 flex items-center justify-between text-xs font-bold text-amber-800 dark:text-amber-300">
                      <div className="flex items-center gap-2">
                        <Pause className="w-4 h-4 text-amber-600" />
                        <span>Quiz paused. The countdown timer has stopped. Resume whenever you are ready.</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setQuizTimerPaused(false)}
                        className="px-3 py-1 bg-amber-600 text-white rounded-lg text-xs font-bold hover:bg-amber-700 cursor-pointer"
                      >
                        Resume Now
                      </button>
                    </div>
                  )}

                  {/* Questions List */}
                  <div className={`space-y-5 transition-opacity ${quizTimerPaused ? 'opacity-50 pointer-events-none' : ''}`}>
                    {activeQuiz.questions.map((q, idx) => {
                      const selectedOpt = quizAnswers[q.id];
                      return (
                        <div
                          key={q.id}
                          id={`quiz-question-${idx}`}
                          className={`p-6 bg-white dark:bg-slate-900 rounded-3xl border transition-all ${
                            selectedOpt
                              ? 'border-indigo-200 dark:border-indigo-800/80 shadow-xs'
                              : 'border-slate-200/90 dark:border-slate-800'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3 mb-3">
                            <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                              Question {idx + 1} of {activeQuiz.questions.length}
                            </span>
                            {selectedOpt ? (
                              <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Answered: Option {selectedOpt}</span>
                              </span>
                            ) : (
                              <span className="text-[11px] font-medium text-slate-400">
                                Not answered
                              </span>
                            )}
                          </div>

                          <div className="text-sm font-bold text-slate-900 dark:text-white leading-relaxed mb-4">
                            {renderFlashcardContent(q.prompt)}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {['A', 'B', 'C', 'D'].map(opt => {
                              const optText = q[`option_${opt.toLowerCase()}`];
                              const isSelected = selectedOpt === opt;
                              return (
                                <button
                                  type="button"
                                  key={opt}
                                  onClick={() => setQuizAnswers(prev => ({ ...prev, [q.id]: opt }))}
                                  className={`p-3.5 rounded-2xl text-left text-xs transition-all flex items-start gap-3 cursor-pointer ${
                                    isSelected
                                      ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/20 ring-2 ring-indigo-600/40'
                                      : 'bg-slate-50/80 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/80 hover:bg-slate-100 dark:hover:bg-slate-800'
                                  }`}
                                >
                                  <span className={`w-6 h-6 rounded-xl text-[11px] font-black flex items-center justify-center shrink-0 ${
                                    isSelected
                                      ? 'bg-white text-indigo-600 shadow-2xs'
                                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                                  }`}>
                                    {opt}
                                  </span>
                                  <span className="flex-1 leading-snug pt-0.5">
                                    {renderFlashcardContent(optText)}
                                  </span>
                                  {isSelected && (
                                    <CheckCircle2 className="w-4 h-4 text-white shrink-0 mt-0.5" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Submission Bottom Bar */}
                  <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {Object.keys(quizAnswers).length === activeQuiz.questions.length ? (
                          <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" />
                            All {activeQuiz.questions.length} questions completed! Ready to submit.
                          </span>
                        ) : (
                          <span>
                            {Object.keys(quizAnswers).length} of {activeQuiz.questions.length} answered &bull; {activeQuiz.questions.length - Object.keys(quizAnswers).length} remaining
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Your quiz will also be automatically submitted if the live timer expires.
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={quizSubmitting}
                      className="w-full sm:w-auto px-7 py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-2xl text-xs font-black shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition-all active:scale-[0.99]"
                    >
                      {quizSubmitting ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Checking Answers...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Submit Quiz ({Object.keys(quizAnswers).length}/{activeQuiz.questions.length})</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* TAB 4: AI TOPIC TUTOR */}
          {workspaceTab === 'tutor' && (
            <div className="max-w-4xl mx-auto space-y-5">
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col transition-all">
                {/* Tutor Header Card */}
                <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-violet-50/50 via-slate-50/30 to-indigo-50/50 dark:from-violet-950/20 dark:via-slate-900 dark:to-indigo-950/20">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-violet-600 via-indigo-600 to-indigo-700 text-white flex items-center justify-center shadow-lg shadow-indigo-500/20 shrink-0">
                      <Sparkles className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-black text-slate-900 dark:text-white tracking-tight">
                          StudyAI Topic Tutor
                        </h3>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-black border border-emerald-200 dark:border-emerald-800">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          Online
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Ask questions or request code examples for <strong className="text-slate-800 dark:text-slate-200">{activeTopicDetail?.display_title || 'this topic'}</strong> in plain English.
                      </p>
                    </div>
                  </div>

                  {tutorHistory.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm("Clear this conversation history?")) {
                          setTutorHistory([]);
                          if (typeof window !== 'undefined' && window.speechSynthesis) {
                            window.speechSynthesis.cancel();
                            setTutorSpeakingIdx(null);
                          }
                        }
                      }}
                      className="self-end sm:self-auto px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-rose-300 dark:hover:border-rose-800 text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                      title="Clear tutor conversation"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Clear Chat</span>
                    </button>
                  )}
                </div>

                {/* Quick Friendly Prompt Suggestion Chips */}
                <div className="p-4 px-6 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/40">
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                    <button
                      type="button"
                      onClick={(e) => handleSendTutorQuestion(e, "Explain this topic in simple words with a memorable real-world analogy.")}
                      className="px-3.5 py-1.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold hover:bg-indigo-50 dark:hover:bg-indigo-950 hover:text-indigo-600 dark:hover:text-indigo-300 border border-slate-200 dark:border-slate-700 shrink-0 cursor-pointer shadow-2xs transition-all flex items-center gap-1.5"
                    >
                      <span>💡</span>
                      <span>Simple Analogy</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleSendTutorQuestion(e, "What are the common mistakes or tricky traps asked in university exams on this topic?")}
                      className="px-3.5 py-1.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold hover:bg-amber-50 dark:hover:bg-amber-950 hover:text-amber-700 dark:hover:text-amber-300 border border-slate-200 dark:border-slate-700 shrink-0 cursor-pointer shadow-2xs transition-all flex items-center gap-1.5"
                    >
                      <span>⚠️</span>
                      <span>Common Exam Mistakes</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleSendTutorQuestion(e, "Give a clean, step-by-step code example with comments explaining each line.")}
                      className="px-3.5 py-1.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold hover:bg-emerald-50 dark:hover:bg-emerald-950 hover:text-emerald-700 dark:hover:text-emerald-300 border border-slate-200 dark:border-slate-700 shrink-0 cursor-pointer shadow-2xs transition-all flex items-center gap-1.5"
                    >
                      <span>💻</span>
                      <span>Step-by-Step Code Example</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleSendTutorQuestion(e, "What are the critical edge cases to test and verify for this topic?")}
                      className="px-3.5 py-1.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold hover:bg-violet-50 dark:hover:bg-violet-950 hover:text-violet-700 dark:hover:text-violet-300 border border-slate-200 dark:border-slate-700 shrink-0 cursor-pointer shadow-2xs transition-all flex items-center gap-1.5"
                    >
                      <span>🔍</span>
                      <span>Edge Cases & Testing</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleSendTutorQuestion(e, "Give me a quick bullet summary in plain words of everything I must remember.")}
                      className="px-3.5 py-1.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 shrink-0 cursor-pointer shadow-2xs transition-all flex items-center gap-1.5"
                    >
                      <span>📝</span>
                      <span>Quick Summary</span>
                    </button>
                  </div>
                </div>

                {/* Conversation Body */}
                <div ref={tutorChatContainerRef} className="p-6 h-[520px] overflow-y-auto space-y-5 scroll-smooth">
                  {tutorHistory.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-4">
                      <div className="w-16 h-16 rounded-3xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-inner">
                        <Sparkles className="w-8 h-8" />
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-slate-900 dark:text-white">
                          Ready to discuss {activeTopicDetail?.display_title}
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mt-1 leading-relaxed">
                          Ask any question, clarify confusing concepts, or click one of the suggestion chips above to get clean explanations and code examples.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-md w-full pt-2 text-left">
                        <button
                          type="button"
                          onClick={(e) => handleSendTutorQuestion(e, "Could you explain the core concept of this topic in simple, conversational words?")}
                          className="p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 text-xs text-slate-700 dark:text-slate-300 hover:border-indigo-400 dark:hover:border-indigo-600 cursor-pointer transition-all"
                        >
                          <span className="font-bold block text-slate-900 dark:text-white">Core Concept</span>
                          <span className="text-[11px] text-slate-500">Explain simply in plain English</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleSendTutorQuestion(e, "Show me a practical code snippet for this topic with line-by-line comments.")}
                          className="p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 text-xs text-slate-700 dark:text-slate-300 hover:border-indigo-400 dark:hover:border-indigo-600 cursor-pointer transition-all"
                        >
                          <span className="font-bold block text-slate-900 dark:text-white">Practical Code</span>
                          <span className="text-[11px] text-slate-500">See real code in editor panel</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    tutorHistory.map((msg, i) => {
                      if (msg.role === 'user') {
                        return (
                          <div key={i} className="flex flex-col items-end gap-1.5 ml-auto max-w-[85%]">
                            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 px-1">
                              <span>You</span>
                              {msg.time && <span>&bull; {msg.time}</span>}
                            </div>
                            <div className="p-4 px-5 rounded-3xl rounded-tr-xs bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-600 text-white font-medium text-xs sm:text-[13px] leading-relaxed shadow-md shadow-indigo-600/15">
                              {msg.content}
                            </div>
                          </div>
                        );
                      }

                      // Assistant message
                      return (
                        <div key={i} className="flex flex-col items-start gap-1.5 mr-auto max-w-[96%] w-full">
                          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 px-1">
                            <span className="w-4 h-4 rounded-full bg-violet-600 text-white flex items-center justify-center text-[9px]">
                              ✦
                            </span>
                            <span className="text-slate-700 dark:text-slate-300 font-extrabold">StudyAI Tutor</span>
                            <span className="text-indigo-600 dark:text-indigo-400">&bull; AI Verified</span>
                            {msg.time && <span>&bull; {msg.time}</span>}
                          </div>

                          <div className="w-full p-5 sm:p-6 rounded-3xl rounded-tl-xs bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
                            {/* Formatted Content with Editor-like Code Panels */}
                            {renderTutorResponse(msg.content, i)}

                            {/* Message Bottom Action Utilities */}
                            <div className="pt-3 mt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs text-slate-500">
                              <span className="text-[11px] text-slate-400">
                                Clear plain-text explanation with interactive code panels
                              </span>

                              <div className="flex items-center gap-2">
                                {/* Speak Aloud Button */}
                                <button
                                  type="button"
                                  onClick={() => handleSpeakTutorResponse(msg.content, i)}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                                    tutorSpeakingIdx === i
                                      ? 'bg-indigo-600 text-white'
                                      : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400'
                                  }`}
                                  title={tutorSpeakingIdx === i ? "Stop speaking" : "Read explanation aloud"}
                                >
                                  {tutorSpeakingIdx === i ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                                  <span>{tutorSpeakingIdx === i ? "Stop" : "Read Aloud"}</span>
                                </button>

                                {/* Copy Entire Message Button */}
                                <button
                                  type="button"
                                  onClick={() => handleCopyTutorMessage(msg.content, i)}
                                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center gap-1 cursor-pointer transition-colors"
                                  title="Copy entire answer"
                                >
                                  {copiedMsgIdx === i ? (
                                    <>
                                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                                      <span className="text-emerald-500">Copied!</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3.5 h-3.5" />
                                      <span>Copy</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}

                  {tutorLoading && (
                    <div className="p-4 px-5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 flex items-center gap-3 max-w-[85%]">
                      <div className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-indigo-600 animate-bounce" />
                        <span className="w-2 h-2 rounded-full bg-indigo-600 animate-bounce [animation-delay:0.2s]" />
                        <span className="w-2 h-2 rounded-full bg-indigo-600 animate-bounce [animation-delay:0.4s]" />
                      </div>
                      <span className="font-bold">StudyAI Tutor is crafting your explanation and code snippet...</span>
                    </div>
                  )}
                </div>

                {/* Question Input Bar */}
                <div className="p-4 px-6 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
                  <form onSubmit={handleSendTutorQuestion} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={tutorQuestion}
                        onChange={e => setTutorQuestion(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendTutorQuestion(e);
                          }
                        }}
                        placeholder={`Ask anything about ${activeTopicDetail?.display_title || 'this topic'}... (Press Enter to send)`}
                        className="flex-1 p-3.5 px-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 shadow-inner"
                      />
                      <button
                        type="submit"
                        disabled={tutorLoading || !tutorQuestion.trim()}
                        className="p-3.5 px-5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-2xl cursor-pointer disabled:opacity-40 transition-all shadow-md shadow-indigo-600/20 flex items-center gap-1.5 font-bold text-xs shrink-0"
                      >
                        {tutorLoading ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            <span>Send</span>
                            <Send className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
                      <span>Press <strong>Enter ↵</strong> to send &bull; Ask for explanations, analogies, or code solutions</span>
                      <span>Code is rendered in interactive editor panels</span>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* BOTTOM COMPLETION & FRIENDLY REVISION RATING BAR */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border-2 border-indigo-100 dark:border-indigo-900/60 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-0.5">
              <span className="text-xs font-black text-slate-900 dark:text-white block">
                How well do you understand this topic now?
              </span>
              <p className="text-[11px] text-slate-500 font-medium">
                Choose an option below and we will automatically set the best date to remind you:
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setConfidenceChoice('low')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                  confidenceChoice === 'low'
                    ? 'bg-rose-500 text-white border-rose-600 shadow-md'
                    : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-900'
                }`}
              >
                Still Tricky (Review tomorrow)
              </button>

              <button
                type="button"
                onClick={() => setConfidenceChoice('medium')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                  confidenceChoice === 'medium'
                    ? 'bg-amber-500 text-white border-amber-600 shadow-md'
                    : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900'
                }`}
              >
                Got the Basics (Review in 3 days)
              </button>

              <button
                type="button"
                onClick={() => setConfidenceChoice('high')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                  confidenceChoice === 'high'
                    ? 'bg-emerald-600 text-white border-emerald-700 shadow-md'
                    : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900'
                }`}
              >
                Understood Well (Review in 1-2 weeks)
              </button>

              <button
                type="button"
                onClick={handleCompleteSession}
                className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-xl text-xs font-black shadow-md flex items-center gap-2 cursor-pointer transition-all active:scale-98"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Mark Revision Complete</span>
              </button>
            </div>
          </div>

        </div>
      )}

      {/* ============================================================== */}
      {/* 5. REVISION CALENDAR VIEW */}
      {/* ============================================================== */}
      {currentView === 'calendar' && calendarData && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-6">
            
            {/* Calendar Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-0.5">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-indigo-600" />
                  <span>Revision Calendar</span>
                </h3>
                <p className="text-xs text-slate-500">
                  View your planned study days and upcoming topics.
                </p>
              </div>

              {/* Month Switcher */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrevMonth}
                  className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold cursor-pointer"
                >
                  &larr; Prev
                </button>
                <span className="text-xs font-black text-slate-900 dark:text-white px-3 font-mono">
                  {new Date(calendarYear, calendarMonth - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}
                </span>
                <button
                  onClick={handleNextMonth}
                  className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Next &rarr;
                </button>
              </div>
            </div>

            {/* Upcoming & Overdue Columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Upcoming */}
              <div className="space-y-3">
                <h4 className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-wide flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-indigo-600" />
                  Upcoming Topics (Next 14 Days)
                </h4>
                {calendarData.upcoming_items && calendarData.upcoming_items.length > 0 ? (
                  <div className="space-y-2.5">
                    {calendarData.upcoming_items.map(item => (
                      <div 
                        key={item.id}
                        className="p-3.5 bg-slate-50/80 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between text-xs gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <span className="font-bold text-slate-900 dark:text-white block truncate">{item.display_title}</span>
                          <span className="text-[11px] text-slate-500">{item.subject_code} &bull; Due: {item.next_revision_date}</span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => {
                              setRescheduleTopic(item);
                              setNewRescheduleDate(item.next_revision_date || todayStr);
                            }}
                            className="px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 rounded-lg cursor-pointer"
                          >
                            Change Date
                          </button>
                          <button
                            onClick={() => openTopicWorkspace(item.id)}
                            className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-[11px] font-bold cursor-pointer"
                          >
                            Revise
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 py-4">No upcoming revisions scheduled in this window.</p>
                )}
              </div>

              {/* Overdue / Needs Review */}
              <div className="space-y-3">
                <h4 className="text-xs font-black text-rose-600 uppercase tracking-wide flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  Missed Topics (Needs Review)
                </h4>
                {calendarData.overdue_items && calendarData.overdue_items.length > 0 ? (
                  <div className="space-y-2.5">
                    {calendarData.overdue_items.map(item => (
                      <div 
                        key={item.id}
                        className="p-3.5 bg-rose-50/50 dark:bg-rose-950/20 rounded-2xl border border-rose-200 dark:border-rose-900/60 flex items-center justify-between text-xs gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <span className="font-bold text-rose-900 dark:text-rose-200 block truncate">{item.display_title}</span>
                          <span className="text-[11px] text-rose-600">Missed Date: {item.next_revision_date}</span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => {
                              setRescheduleTopic(item);
                              setNewRescheduleDate(todayStr);
                            }}
                            className="px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 rounded-lg cursor-pointer"
                          >
                            Change Date
                          </button>
                          <button
                            onClick={() => openTopicWorkspace(item.id)}
                            className="px-3 py-1 bg-rose-600 text-white rounded-lg text-[11px] font-bold cursor-pointer"
                          >
                            Catch Up
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 py-4">No missed revisions. Excellent consistency!</p>
                )}
              </div>

            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 6. REVISION ANALYTICS VIEW */}
      {/* ============================================================== */}
      {currentView === 'analytics' && analyticsData && (
        <div className="space-y-6">
          
          {/* Top 4 KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
              <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Total Sessions</span>
              <p className="text-3xl font-black text-slate-900 dark:text-white mt-1.5">{analyticsData.total_sessions}</p>
              <p className="text-[11px] text-slate-400 mt-1">study sessions finished</p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-indigo-100 dark:border-indigo-950 shadow-xs">
              <span className="text-[11px] font-extrabold text-indigo-600 uppercase tracking-wider">Revision Study Time</span>
              <p className="text-3xl font-black text-indigo-600 mt-1.5">{analyticsData.total_hours} hrs</p>
              <p className="text-[11px] text-indigo-500 mt-1">{analyticsData.total_minutes} total minutes</p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-emerald-100 dark:border-emerald-950 shadow-xs">
              <span className="text-[11px] font-extrabold text-emerald-600 uppercase tracking-wider">Average Quiz Score</span>
              <p className="text-3xl font-black text-emerald-600 mt-1.5">{analyticsData.average_quiz_score}%</p>
              <p className="text-[11px] text-emerald-500 mt-1">{analyticsData.quiz_attempts} quiz attempts</p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-violet-100 dark:border-violet-950 shadow-xs">
              <span className="text-[11px] font-extrabold text-violet-600 uppercase tracking-wider">Quiz Pass Rate</span>
              <p className="text-3xl font-black text-violet-600 mt-1.5">{analyticsData.quiz_pass_rate}%</p>
              <p className="text-[11px] text-violet-500 mt-1">passing score is &ge; 60%</p>
            </div>
          </div>

          {/* Weak vs Strong Split */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Weak Topics */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h4 className="text-xs font-black text-rose-600 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" /> Tricky Topics (Need More Practice)
                </h4>
                <span className="text-xs font-bold text-slate-400">{analyticsData.weak_topics?.length || 0} topics</span>
              </div>

              {analyticsData.weak_topics && analyticsData.weak_topics.length > 0 ? (
                <div className="space-y-2.5">
                  {analyticsData.weak_topics.map(t => (
                    <div 
                      key={t.id}
                      className="p-3.5 bg-rose-50/50 dark:bg-rose-950/20 rounded-2xl border border-rose-200/80 dark:border-rose-900/60 flex items-center justify-between text-xs gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="font-bold text-slate-900 dark:text-white block truncate">{t.title}</span>
                        <span className="text-[11px] text-slate-500">{t.subject_code} &bull; {t.revision_count} session(s) logged</span>
                      </div>
                      <button
                        onClick={() => openTopicWorkspace(t.id)}
                        className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold cursor-pointer shrink-0 transition-all"
                      >
                        Practice Now
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 py-6 text-center">No tricky topics found. Great understanding across all active topics!</p>
              )}
            </div>

            {/* Strong Topics */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h4 className="text-xs font-black text-emerald-600 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Mastered Topics (Well Understood)
                </h4>
                <span className="text-xs font-bold text-slate-400">{analyticsData.strong_topics?.length || 0} topics</span>
              </div>

              {analyticsData.strong_topics && analyticsData.strong_topics.length > 0 ? (
                <div className="space-y-2.5">
                  {analyticsData.strong_topics.map(t => (
                    <div 
                      key={t.id}
                      className="p-3.5 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-2xl border border-emerald-200/80 dark:border-emerald-900/60 flex items-center justify-between text-xs gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="font-bold text-slate-900 dark:text-white block truncate">{t.title}</span>
                        <span className="text-[11px] text-slate-500">{t.subject_code} &bull; Well understood</span>
                      </div>
                      <button
                        onClick={() => openTopicWorkspace(t.id)}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer shrink-0 transition-all"
                      >
                        Review
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 py-6 text-center">Complete more revision sessions to build up your mastered topics.</p>
              )}
            </div>

          </div>

          {/* Subject Study Hours Distribution */}
          {analyticsData.subject_analytics && analyticsData.subject_analytics.length > 0 && (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
              <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-indigo-600" />
                Time Spent Revising Each Subject
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {analyticsData.subject_analytics.map(s => (
                  <div key={s.id} className="p-4 bg-slate-50/80 dark:bg-slate-800/50 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900 dark:text-white">{s.code} - {s.name}</span>
                      <span className="font-extrabold text-indigo-600">{s.completion_percentage}% Done</span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all"
                        style={{ width: `${s.completion_percentage}%`, backgroundColor: s.color || '#4F46E5' }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {s.study_minutes} minutes revised across {s.completed_topics} of {s.total_topics} topics
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

      {/* ============================================================== */}
      {/* 7. MANUAL RESCHEDULE MODAL WITH SAFEGUARD */}
      {/* ============================================================== */}
      {rescheduleTopic && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-600" />
                Change Revision Date
              </h3>
              <button
                onClick={() => { setRescheduleTopic(null); setRescheduleError(''); }}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs">
              <span className="font-bold text-slate-900 dark:text-white block">{rescheduleTopic.display_title}</span>
              <span className="text-[11px] text-slate-500">{rescheduleTopic.subject_code} &bull; Current scheduled date: {rescheduleTopic.next_revision_date || 'Today'}</span>
            </div>

            {rescheduleError && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 rounded-2xl text-xs font-bold text-rose-700 dark:text-rose-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{rescheduleError}</span>
              </div>
            )}

            <form onSubmit={handleConfirmReschedule} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                  Select New Study Date (Today or Later)
                </label>
                <input
                  type="date"
                  min={todayStr}
                  required
                  value={newRescheduleDate}
                  onChange={e => {
                    setNewRescheduleDate(e.target.value);
                    setRescheduleError('');
                  }}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-bold text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                  Reason for Moving Date (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Busy with exams, personal task..."
                  value={rescheduleReason}
                  onChange={e => setRescheduleReason(e.target.value)}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => { setRescheduleTopic(null); setRescheduleError(''); }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer transition-all active:scale-98"
                >
                  Confirm New Date
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
