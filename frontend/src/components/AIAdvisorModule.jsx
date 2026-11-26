import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, Brain, Bot, User, CheckCircle2, 
  ArrowRight, Clock, Target, Shield, BookOpen, 
  RotateCcw, Lightbulb, Compass, Award, MessageSquare,
  Key, X, Copy, Check, Trash2, Edit3, PanelLeft, 
  PanelLeftClose, Plus, Search, FolderKanban, 
  ChevronDown, ArrowUp, Send, ExternalLink, HelpCircle
} from 'lucide-react';
import api from '../api';
import { useTheme } from '../context/ThemeContext';

// Localized 12-hour AM/PM timestamp helper based on student's device clock
export function getCurrentFormattedTime() {
  const now = new Date();
  return now.toLocaleTimeString([], { 
    hour: 'numeric', 
    minute: '2-digit', 
    hour12: true 
  });
}

// Convert any ISO date or UTC timestamp string into consistent local 12-hour AM/PM format
export function formatMessageTimestamp(timestampOrIso) {
  if (!timestampOrIso) return getCurrentFormattedTime();
  if (typeof timestampOrIso === 'string' && (timestampOrIso.includes('T') || timestampOrIso.includes('-') || timestampOrIso.includes('Z'))) {
    const parsed = new Date(timestampOrIso);
    if (!isNaN(parsed.getTime())) {
      return parsed.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true });
    }
  }
  return timestampOrIso;
}

// Response text sanitizer: cleans leading divider artifacts while preserving valid markdown, LaTeX, and code
export function cleanRawText(text) {
  if (!text) return '';
  return text.replace(/^(?:[0\-=_*~]{3,}\s*\n+)+/, '').trim();
}

// Inline token formatter for `code`, **bold**, *italic*, and $math$
function formatInlineTokens(str, isDark = true) {
  if (!str) return null;
  const tokens = str.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\$(?:\\.|[^\$\n])+\$)/g);
  return tokens.map((tok, i) => {
    if (!tok) return null;
    if (tok.startsWith('`') && tok.endsWith('`') && tok.length >= 2) {
      return (
        <code 
          key={i} 
          className={`px-1.5 py-0.5 mx-0.5 rounded-md font-mono text-[12px] font-medium border ${
            isDark 
              ? 'bg-[#2f2f2f] text-neutral-200 border-neutral-700/80' 
              : 'bg-slate-100 text-indigo-700 border-slate-300'
          }`}
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    if (tok.startsWith('**') && tok.endsWith('**') && tok.length >= 4) {
      return (
        <strong key={i} className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith('*') && tok.endsWith('*') && tok.length >= 2) {
      return (
        <em key={i} className={`italic ${isDark ? 'text-neutral-300' : 'text-slate-600'}`}>
          {tok.slice(1, -1)}
        </em>
      );
    }
    if (tok.startsWith('$') && tok.endsWith('$') && tok.length >= 2) {
      return (
        <span key={i} className={`font-mono text-[13px] px-1 py-0.5 rounded font-medium ${isDark ? 'bg-neutral-800 text-amber-300' : 'bg-amber-50 text-amber-900'}`}>
          {tok.slice(1, -1)}
        </span>
      );
    }
    return tok;
  });
}

// Syntax Highlighter Tokenizer for VS Code Dark+ theme
function tokenizeCodeLine(line) {
  if (!line) return [];
  const tokenRegex = /(\/\/.*$|#.*$|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\b0x[0-9a-fA-F]+\b|\b\d+(?:\.\d+)?\b)|(\b(?:if|else|elif|while|for|return|break|continue|yield|try|except|finally|raise|throw|catch|switch|case|default|pass|in|is|not|and|or|match)\b)|(\b(?:def|class|function|fn|func|struct|enum|trait|impl|interface|type|public|private|protected|static|final|abstract|const|let|var|val|import|from|as|export|package|namespace|using|new|mut|pub)\b)|(\b(?:int|float|double|char|bool|boolean|void|string|str|list|dict|set|tuple|vector|map|auto|usize|u8|u16|u32|u64|i8|i16|i32|i64|f32|f64|String|Integer|Double|Boolean|List|Map|Set|ArrayList|HashMap|Object|Array)\b)|(\b(?:true|false|True|False|None|null|nil|undefined|self|this)\b)|(\b[a-zA-Z_]\w*(?=\s*\())|(\b[a-zA-Z_]\w*\b)|([+\-*/%=<>!&|^~?:]+)|(\s+)|([^a-zA-Z0-9_\s]+)/g;

  let match;
  const tokens = [];
  while ((match = tokenRegex.exec(line)) !== null) {
    const [full, comment, str, num, ctrl, decl, type, lit, fn, ident, op, space, punct] = match;
    let kind = 'plain';
    if (comment) kind = 'comment';
    else if (str) kind = 'string';
    else if (num) kind = 'number';
    else if (ctrl) kind = 'control';
    else if (decl) kind = 'keyword';
    else if (type) kind = 'type';
    else if (lit) kind = 'literal';
    else if (fn) kind = 'function';
    else if (ident) kind = 'variable';
    else if (op) kind = 'operator';
    else if (space) kind = 'space';
    else if (punct) kind = 'punctuation';
    tokens.push({ text: full, kind });
  }

  if (tokens.length === 0 && line.length > 0) {
    tokens.push({ text: line, kind: 'plain' });
  }

  return tokens;
}

const VSCODE_COLORS = {
  keyword: '#569cd6',   // VS Code Blue (def, class, public, fn, let)
  control: '#c586c0',   // VS Code Purple (if, else, while, for, return)
  type: '#4ec9b0',      // VS Code Teal (int, String, bool, List)
  function: '#dcdcaa',  // VS Code Yellow (function calls and declarations)
  variable: '#9cdcfe',  // VS Code Sky Blue (variables, parameters, fields)
  string: '#ce9178',    // VS Code Orange/Terracotta
  number: '#b5cea8',    // VS Code Light Green
  literal: '#569cd6',   // VS Code Constant Blue (true, false, null)
  comment: '#6a9955',   // VS Code Comment Green
  operator: '#d4d4d4',  // VS Code Operator Gray
  punctuation: '#808080', // VS Code Punctuation
  plain: '#d4d4d4',
  space: 'inherit'
};

// VS Code / Editor style Code Block with line numbers, colorful syntax tokens, copy button, and 1-click multi-language translation
function CodeEditorBlock({ code, language = 'code', onTranslate }) {
  const [copied, setCopied] = useState(false);
  const cleanCode = code ? code.replace(/\r\n/g, '\n').trim() : '';
  const lines = cleanCode ? cleanCode.split('\n') : [''];

  const handleCopy = () => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(cleanCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const supportedLanguages = [
    { label: 'Python', lang: 'python' },
    { label: 'Java', lang: 'java' },
    { label: 'C++', lang: 'cpp' },
    { label: 'JavaScript', lang: 'javascript' },
    { label: 'C#', lang: 'csharp' },
    { label: 'Rust', lang: 'rust' },
    { label: 'Go', lang: 'go' },
  ];

  const currentLangLower = (language || '').toLowerCase().trim();

  return (
    <div className="my-3.5 rounded-xl overflow-hidden border border-neutral-700/80 bg-[#1e1e1e] shadow-xl text-neutral-100 font-mono">
      {/* Editor Header Bar with macOS Window Controls */}
      <div className="flex items-center justify-between px-3.5 py-2 bg-[#2d2d2d] border-b border-neutral-700/80 text-xs select-none">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 mr-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56] inline-block shadow-2xs" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e] inline-block shadow-2xs" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f] inline-block shadow-2xs" />
          </div>
          <span className="text-[11px] font-semibold text-neutral-300 uppercase tracking-wider font-mono">
            {language || 'code'}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium text-neutral-300 hover:text-white hover:bg-neutral-700/70 transition-colors cursor-pointer"
          title="Copy code"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400 font-semibold">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy code</span>
            </>
          )}
        </button>
      </div>

      {/* Editor Body with Line Numbers & Colorful Syntax Highlighting */}
      <div className="p-3.5 overflow-x-auto modal-scrollbar text-[13px] leading-relaxed font-mono bg-[#1e1e1e]">
        <div className="table min-w-full">
          {lines.map((line, idx) => {
            const tokens = tokenizeCodeLine(line);
            return (
              <div key={idx} className="table-row hover:bg-[#282828]/50 transition-colors">
                <span className="table-cell select-none text-neutral-600 pr-4 text-right font-mono min-w-[32px] border-r border-neutral-800 text-[12px]">
                  {idx + 1}
                </span>
                <span className="table-cell pl-4 font-mono whitespace-pre text-[13px]">
                  {tokens.length === 0 ? (
                    '\u00A0'
                  ) : (
                    tokens.map((t, tIdx) => (
                      <span
                        key={tIdx}
                        style={{
                          color: VSCODE_COLORS[t.kind] || '#d4d4d4',
                          fontStyle: t.kind === 'comment' ? 'italic' : 'normal'
                        }}
                      >
                        {t.text}
                      </span>
                    ))
                  )}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 1-Click Multi-Language Switcher / Translator Footer */}
      {onTranslate && (
        <div className="flex flex-wrap items-center gap-1.5 px-3.5 py-2 bg-[#252526] border-t border-neutral-800 text-[11px] select-none">
          <span className="text-neutral-400 font-medium mr-1 flex items-center gap-1">
            <span>Translate to:</span>
          </span>
          {supportedLanguages
            .filter(l => l.lang !== currentLangLower && l.label.toLowerCase() !== currentLangLower)
            .slice(0, 6)
            .map(l => (
              <button
                key={l.lang}
                type="button"
                onClick={() => onTranslate(l.label)}
                className="px-2 py-0.5 rounded-md bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white border border-neutral-700 hover:border-neutral-500 transition-colors cursor-pointer"
                title={`Convert this code to ${l.label}`}
              >
                {l.label}
              </button>
            ))}
        </div>
      )}
    </div>
  );
}

// Full rich markdown renderer for ChatGPT-style clean responses
function renderFormattedContent(rawText, onTranslate, isDark = true) {
  if (!rawText) return null;
  const text = cleanRawText(rawText);
  
  const rawLines = text.split('\n');
  const elements = [];
  let inCodeBlock = false;
  let codeBuffer = [];
  let codeLanguage = '';

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];
    const trimmed = line.trim();

    // Code block open / close
    if (trimmed.startsWith('```')) {
      if (inCodeBlock) {
        elements.push(
          <CodeEditorBlock
            key={`code-${i}`}
            code={codeBuffer.join('\n')}
            language={codeLanguage}
            onTranslate={onTranslate}
          />
        );
        codeBuffer = [];
        codeLanguage = '';
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
        codeLanguage = trimmed.replace('```', '').trim() || 'code';
      }
      continue;
    }

    if (inCodeBlock) {
      codeBuffer.push(line);
      continue;
    }

    // Markdown Headings: #, ##, ###, ####, #####, ######
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2];
      const headingStyles = {
        1: `text-lg font-bold mt-4 mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`,
        2: `text-base font-bold mt-3 mb-1.5 ${isDark ? 'text-white' : 'text-slate-900'}`,
        3: `text-sm font-bold mt-2.5 mb-1 ${isDark ? 'text-indigo-400' : 'text-indigo-700'}`,
        4: `text-sm font-semibold mt-2 mb-1 ${isDark ? 'text-neutral-200' : 'text-slate-800'}`,
        5: `text-xs font-semibold mt-1.5 mb-0.5 ${isDark ? 'text-neutral-300' : 'text-slate-700'}`,
        6: `text-xs font-medium mt-1 mb-0.5 ${isDark ? 'text-neutral-400' : 'text-slate-600'}`,
      };
      elements.push(
        <div key={`heading-${i}`} className={headingStyles[level] || headingStyles[3]}>
          {formatInlineTokens(headingText, isDark)}
        </div>
      );
      continue;
    }

    // Numbered List: 1. Item or 1) Item
    const numMatch = trimmed.match(/^(\d+)[\.\)]\s+(.*)$/);
    if (numMatch) {
      elements.push(
        <div key={`num-${i}`} className="flex items-start gap-2.5 my-1.5 pl-0.5">
          <span className={`font-bold text-sm shrink-0 mt-0.5 min-w-[20px] ${isDark ? 'text-white' : 'text-slate-900'}`}>
            {numMatch[1]}.
          </span>
          <div className={`flex-1 text-sm leading-relaxed ${isDark ? 'text-neutral-200' : 'text-slate-800'}`}>
            {formatInlineTokens(numMatch[2], isDark)}
          </div>
        </div>
      );
      continue;
    }

    // Bullet List: - item, * item, • item
    if (/^[-*•]\s+/.test(trimmed)) {
      const bulletText = trimmed.replace(/^[-*•]\s+/, '');
      elements.push(
        <div key={`bullet-${i}`} className="flex items-start gap-2.5 my-1 pl-1">
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 mt-2 ${isDark ? 'bg-neutral-400' : 'bg-slate-400'}`} />
          <div className={`flex-1 text-sm leading-relaxed ${isDark ? 'text-neutral-200' : 'text-slate-800'}`}>
            {formatInlineTokens(bulletText, isDark)}
          </div>
        </div>
      );
      continue;
    }

    // Blockquote (> text)
    if (trimmed.startsWith('>')) {
      const quoteText = trimmed.replace(/^>\s*/, '');
      elements.push(
        <blockquote key={`quote-${i}`} className={`my-2 pl-3 py-1 border-l-2 border-indigo-500 rounded-r-lg text-xs italic ${
          isDark ? 'bg-[#2f2f2f]/60 text-neutral-300' : 'bg-slate-100 text-slate-700'
        }`}>
          {formatInlineTokens(quoteText, isDark)}
        </blockquote>
      );
      continue;
    }

    // Blank line (paragraph break)
    if (!trimmed) {
      elements.push(<div key={`blank-${i}`} className="h-2" />);
      continue;
    }

    // Normal paragraph line
    elements.push(
      <p key={`p-${i}`} className={`my-1 leading-relaxed text-sm ${isDark ? 'text-neutral-200' : 'text-slate-800'}`}>
        {formatInlineTokens(line, isDark)}
      </p>
    );
  }

  if (inCodeBlock && codeBuffer.length > 0) {
    elements.push(
      <CodeEditorBlock
        key="code-unclosed"
        code={codeBuffer.join('\n')}
        language={codeLanguage}
        onTranslate={onTranslate}
      />
    );
  }

  return elements;
}


export default function AIAdvisorModule() {
  // Theme context (synchronized with global study app theme)
  const { isDark, toggleTheme } = useTheme();

  // Chat History Threads / Sessions
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showTipsDrawer, setShowTipsDrawer] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  // Student Profile details
  const [studentInfo, setStudentInfo] = useState({
    name: 'Student Scholar',
    initials: 'SS',
    plan: 'Pro'
  });

  // Current session messages
  const defaultAiGreeting = {
    sender: 'ai',
    message: "Hi! I'm your StudyAI Assistant 👋\n\nI can help you explore and understand any concept across Computer Science, Math, Science, Humanities, and General Knowledge, as well as assist with your coursework and study planning.\n\nWhat would you like to explore or ask today?",
    timestamp: getCurrentFormattedTime()
  };

  const [messages, setMessages] = useState([defaultAiGreeting]);
  const [inputMsg, setInputMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [engineStatus, setEngineStatus] = useState(null);
  const [showQuickPrompts, setShowQuickPrompts] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [editingMsgId, setEditingMsgId] = useState(null);
  const [editText, setEditText] = useState('');
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [editingSessionId, setEditingSessionId] = useState(null);
  const [editSessionTitle, setEditSessionTitle] = useState('');

  // Study habit / ML recommendation data
  const [mlData, setMlData] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [activeTipTab, setActiveTipTab] = useState('cues'); // 'cues' | 'frameworks'

  // Dedicated refs
  const chatContainerRef = useRef(null);
  const messagesEndRef = useRef(null);
  const typingTimerRef = useRef(null);
  const isTypingRef = useRef(false);
  const inputRef = useRef(null);
  const userScrolledUpRef = useRef(false);

  // Ensure window stays locked at top without any page-level scrolling
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    if (document.documentElement) document.documentElement.scrollTop = 0;
    if (document.body) document.body.scrollTop = 0;
  }, []);

  // Clean up typing timer on unmount
  useEffect(() => {
    return () => {
      if (typingTimerRef.current) {
        clearInterval(typingTimerRef.current);
      }
    };
  }, []);

  // Initial load
  useEffect(() => {
    fetchStudentProfile();
    fetchSessions();
    fetchMlData();
    fetchRecommendations();
    fetchEngineStatus();
  }, []);

  async function fetchStudentProfile() {
    try {
      const res = await api.get('/auth/me/');
      if (res.data && res.data.user) {
        const u = res.data.user;
        const fullName = [u.first_name, u.last_name].filter(Boolean).join(' ') || u.username || 'Student';
        const parts = fullName.trim().split(/\s+/);
        let inits = 'S';
        if (parts.length >= 2) {
          inits = (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
        } else if (parts.length === 1 && parts[0].length > 0) {
          inits = parts[0].slice(0, 2).toUpperCase();
        }
        setStudentInfo({
          name: fullName,
          initials: inits,
          plan: 'Go'
        });
      }
    } catch (err) {
      // Keep default
    }
  }

  async function fetchSessions() {
    try {
      const res = await api.get('/ai/chat/sessions/');
      if (res.data && res.data.length > 0) {
        setSessions(res.data);
        const firstSessionId = res.data[0].session_id;
        setActiveSessionId(firstSessionId);
        loadSessionMessages(firstSessionId);
      } else {
        const freshId = `sess_${Date.now()}`;
        setSessions([]);
        setActiveSessionId(freshId);
        setMessages([]);
      }
    } catch (err) {
      console.warn("Could not load chat sessions:", err);
    }
  }

  async function loadSessionMessages(sId) {
    if (!sId) return;
    try {
      const res = await api.get(`/ai/chat/history/?session_id=${sId}`);
      if (res.data && res.data.length > 0) {
        const formatted = res.data.map(m => {
          const displayTime = m.created_at 
            ? formatMessageTimestamp(m.created_at) 
            : (m.timestamp || getCurrentFormattedTime());
          return {
            ...m,
            timestamp: displayTime,
            message: m.message
          };
        });
        setMessages(formatted);
      } else {
        setMessages([]);
      }
    } catch (err) {
      console.warn("Could not load session messages:", err);
      setMessages([]);
    }
  }

  async function fetchEngineStatus() {
    try {
      const res = await api.get('/ai/status/');
      setEngineStatus(res.data);
    } catch (err) {
      console.warn("Could not fetch AI engine status:", err);
    }
  }

  async function fetchMlData() {
    try {
      const res = await api.get('/ai/ml-analysis/');
      setMlData(res.data);
    } catch (err) {
      console.error("Error fetching study profile analysis:", err);
    }
  }

  async function fetchRecommendations() {
    try {
      const res = await api.get('/ai/recommendations/');
      setRecommendations(res.data || []);
    } catch (err) {
      console.error("Error fetching study recommendations:", err);
    }
  }

  // Scroll detection to show / hide floating downward button
  function handleChatScroll() {
    if (!chatContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
    // Don't cancel auto-scroll prematurely during active streaming unless user scrolled far up
    const threshold = isTypingRef.current ? 220 : 100;
    const isUp = distanceFromBottom > threshold;
    if (!isTypingRef.current) {
      userScrolledUpRef.current = isUp;
    }
    setShowScrollDown(isUp);
  }

  function scrollToBottom() {
    userScrolledUpRef.current = false;
    setShowScrollDown(false);
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }

  // Auto-scroll when messages change if not scrolled up
  useEffect(() => {
    if (chatContainerRef.current && !isTypingRef.current && !userScrolledUpRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, loading]);

  // Session switching
  function handleSelectSession(s) {
    if (activeSessionId === s.session_id) {
      if (window.innerWidth < 1024) setSidebarOpen(false);
      return;
    }
    if (isTypingRef.current && typingTimerRef.current) {
      clearInterval(typingTimerRef.current);
      isTypingRef.current = false;
    }
    setActiveSessionId(s.session_id);
    loadSessionMessages(s.session_id);
    userScrolledUpRef.current = false;
    setShowScrollDown(false);
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  }

  // New Chat handler
  function handleNewChat() {
    if (isTypingRef.current && typingTimerRef.current) {
      clearInterval(typingTimerRef.current);
      isTypingRef.current = false;
    }
    const newSessionId = `sess_${Date.now()}`;
    const newSession = {
      session_id: newSessionId,
      title: 'New chat',
      updated_at: new Date().toISOString(),
      message_count: 0
    };
    setActiveSessionId(newSessionId);
    setMessages([]);
    userScrolledUpRef.current = false;
    setShowScrollDown(false);
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
    if (inputRef.current) {
      inputRef.current.focus({ preventScroll: true });
    }
  }

  // Delete an entire session thread
  async function handleDeleteSession(sId, e) {
    if (e) e.stopPropagation();
    try {
      await api.delete(`/ai/chat/session/${sId}/delete/`);
    } catch (err) {
      console.warn("Delete session error:", err);
    }

    const remaining = sessions.filter(s => s.session_id !== sId);
    setSessions(remaining);

    if (activeSessionId === sId) {
      if (remaining.length > 0) {
        setActiveSessionId(remaining[0].session_id);
        loadSessionMessages(remaining[0].session_id);
      } else {
        handleNewChat();
      }
    }
  }

  // Rename session title
  async function handleSaveSessionRename(sId) {
    if (!editSessionTitle.trim()) {
      setEditingSessionId(null);
      return;
    }
    const trimmed = editSessionTitle.trim();
    setSessions(prev => prev.map(s => s.session_id === sId ? { ...s, title: trimmed } : s));
    setEditingSessionId(null);
    try {
      await api.patch(`/ai/chat/session/${sId}/rename/`, { title: trimmed });
    } catch (err) {
      console.error("Failed to rename session:", err);
    }
  }

  function handleCopyMessage(text, idx) {
    if (!text) return;
    navigator.clipboard.writeText(cleanRawText(text));
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  }

  async function handleDeleteMessage(msgId, idx) {
    if (isTypingRef.current) {
      finishTypingNow(messages[messages.length - 1].fullText || '', getCurrentFormattedTime());
    }
    setMessages(prev => prev.filter((_, i) => i !== idx));
    try {
      if (msgId && typeof msgId === 'number') {
        await api.delete(`/ai/chat/${msgId}/`);
      }
    } catch (err) {
      console.error("Error deleting chat message:", err);
    }
  }

  function handleStartEdit(m, idx) {
    setEditingMsgId(m.id || `idx-${idx}`);
    setEditText(m.message);
  }

  function handleCancelEdit() {
    setEditingMsgId(null);
    setEditText('');
  }

  async function handleSaveEdit(msgId, idx, regenerate = false) {
    if (!editText.trim()) return;
    const trimmed = editText.trim();
    setEditingMsgId(null);

    if (regenerate) {
      handleSend(trimmed);
      return;
    }

    setMessages(prev => prev.map((m, i) => (i === idx ? { ...m, message: trimmed } : m)));
    try {
      if (msgId && typeof msgId === 'number') {
        await api.patch(`/ai/chat/${msgId}/edit/`, { message: trimmed });
      }
    } catch (err) {
      console.error("Error saving edited message:", err);
    }
  }

  function finishTypingNow(fullText, timestamp, engine) {
    if (typingTimerRef.current) {
      clearInterval(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    isTypingRef.current = false;
    const cleanFullText = cleanRawText(fullText);
    setMessages(prev => {
      const copy = [...prev];
      if (copy.length > 0 && copy[copy.length - 1].sender === 'ai') {
        copy[copy.length - 1] = {
          ...copy[copy.length - 1],
          message: cleanFullText,
          isTyping: false
        };
      }
      return copy;
    });
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }

  function startSmoothWriting(fullText, timestamp, engine) {
    const cleanFullText = cleanRawText(fullText);
    const tokens = cleanFullText.match(/(\r\n|\n|[^\s\r\n]+|[ \t]+)/g) || [cleanFullText];
    
    const aiInitialMsg = {
      sender: 'ai',
      message: '',
      isTyping: true,
      engine: engine,
      timestamp: timestamp,
      fullText: cleanFullText
    };

    setMessages(prev => [...prev, aiInitialMsg]);
    setLoading(false);

    let currentTokenIdx = 0;
    let accumulatedText = '';
    isTypingRef.current = true;

    if (typingTimerRef.current) {
      clearInterval(typingTimerRef.current);
    }

    const total = tokens.length;
    const tickInterval = 25; // Snappy, calm streaming
    const batchSize = 2;

    typingTimerRef.current = setInterval(() => {
      if (!isTypingRef.current || currentTokenIdx >= total) {
        finishTypingNow(cleanFullText, timestamp, engine);
        return;
      }

      for (let b = 0; b < batchSize && currentTokenIdx < total; b++) {
        accumulatedText += tokens[currentTokenIdx];
        currentTokenIdx++;
      }

      setMessages(prev => {
        const copy = [...prev];
        if (copy.length > 0 && copy[copy.length - 1].sender === 'ai') {
          copy[copy.length - 1] = {
            ...copy[copy.length - 1],
            message: accumulatedText,
            isTyping: currentTokenIdx < total
          };
        }
        return copy;
      });

      if (chatContainerRef.current && !userScrolledUpRef.current) {
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
      }

      if (currentTokenIdx >= total) {
        finishTypingNow(cleanFullText, timestamp, engine);
      }
    }, tickInterval);
  }

  async function handleSend(promptText) {
    const textToSend = promptText || inputMsg;
    if (!textToSend.trim()) return;

    if (isTypingRef.current) {
      if (typingTimerRef.current) {
        clearInterval(typingTimerRef.current);
        typingTimerRef.current = null;
      }
      isTypingRef.current = false;
      setMessages(prev => {
        const copy = [...prev];
        if (copy.length > 0 && copy[copy.length - 1].sender === 'ai' && copy[copy.length - 1].fullText) {
          copy[copy.length - 1].message = copy[copy.length - 1].fullText;
          copy[copy.length - 1].isTyping = false;
        }
        return copy;
      });
    }

    if (loading) return;

    userScrolledUpRef.current = false;
    setShowScrollDown(false);

    const localTime = getCurrentFormattedTime();
    const userMessage = { 
      sender: 'user', 
      message: textToSend, 
      timestamp: localTime 
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInputMsg('');
    setShowQuickPrompts(false);
    setLoading(true);

    // Keep scroll pinned to bottom so the user's question and upcoming response are directly in view
    setTimeout(() => {
      if (chatContainerRef.current) {
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
      }
    }, 20);

    // Current active session or create new
    const currentSessionId = activeSessionId || `sess_${Date.now()}`;
    const activeSession = sessions.find(s => s.session_id === currentSessionId);
    let sessionTitle = activeSession ? activeSession.title : '';

    if (!sessionTitle || sessionTitle === 'New chat') {
      const words = textToSend.trim().split(/\s+/);
      sessionTitle = words.slice(0, 5).join(' ');
      if (sessionTitle.length > 34) {
        sessionTitle = sessionTitle.slice(0, 31) + '...';
      }
    }

    try {
      const res = await api.post('/ai/chat/', { 
        message: textToSend,
        session_id: currentSessionId,
        session_title: sessionTitle
      }, { timeout: 85000 });

      const fullReply = res.data.ai_reply || '';
      const replyTimestamp = res.data.created_at
        ? formatMessageTimestamp(res.data.created_at)
        : (res.data.timestamp || getCurrentFormattedTime());
      const engineName = res.data.engine;

      if (res.data.engine) {
        setEngineStatus(prev => ({ ...(prev || {}), engine: res.data.engine }));
      }

      // Update sessions list with title
      setSessions(prev => {
        const exists = prev.some(s => s.session_id === currentSessionId);
        if (exists) {
          return prev.map(s => s.session_id === currentSessionId ? {
            ...s,
            title: res.data.session_title || sessionTitle,
            last_message: textToSend.slice(0, 60),
            updated_at: new Date().toISOString()
          } : s);
        } else {
          return [
            {
              session_id: currentSessionId,
              title: res.data.session_title || sessionTitle,
              last_message: textToSend.slice(0, 60),
              updated_at: new Date().toISOString(),
              message_count: 2
            },
            ...prev
          ];
        }
      });

      setActiveSessionId(currentSessionId);
      startSmoothWriting(fullReply, replyTimestamp, engineName);
    } catch (err) {
      let errorMessage = "Failed to generate AI response. Please try again.";
      if (err.code === 'ECONNABORTED' || err.message?.toLowerCase().includes('timeout')) {
        errorMessage = "Request timed out after waiting for the AI response. Google Gemini might be experiencing high latency. Please retry your question.";
      } else if (err.response?.status === 429) {
        errorMessage = "AI service quota temporarily reached (HTTP 429). Please wait a moment before asking another question.";
      } else if (err.response?.status === 401 || err.response?.status === 403) {
        errorMessage = "AI service authentication error. Please verify the Gemini API key in configuration.";
      } else if (err.response?.status === 502 || err.response?.status === 503) {
        errorMessage = err.response?.data?.error || "The AI service is temporarily unavailable. Please try again in a moment.";
      } else if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      }

      setMessages(prev => [
        ...prev, 
        { 
          sender: 'ai', 
          message: `⚠️ **Notice**: ${errorMessage}`, 
          timestamp: getCurrentFormattedTime() 
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleClearCurrentChat() {
    if (typingTimerRef.current) {
      clearInterval(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    isTypingRef.current = false;
    setMessages([defaultAiGreeting]);
    if (activeSessionId) {
      handleDeleteSession(activeSessionId);
    }
  }

  const quickPrompts = [
    { label: "🧠 Psychology", text: "What is psychology and what are its major branches?" },
    { label: "⚙️ Deadlock in OS", text: "What is deadlock in operating systems and how is it prevented?" },
    { label: "💻 Binary Search", text: "Explain binary search in Python with a clean code example." },
    { label: "📝 Quiz Me", text: "Quiz me on Cloud Computing (CS101)." },
    { label: "💡 Stop Procrastinating", text: "How can I stop procrastinating and start working on my hardest assignment today?" },
    { label: "🎯 7-Day Study Plan", text: "Help me create a simple 7-day study plan to prepare for my upcoming exam." },
  ];

  // Filter sessions by search query if search open
  const filteredSessions = searchQuery.trim() 
    ? sessions.filter(s => s.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : sessions;

  const currentActiveSession = sessions.find(s => s.session_id === activeSessionId) || {
    title: 'Django Study Planner Features'
  };

  return (
    <div className={`relative flex h-full w-full rounded-none sm:rounded-2xl overflow-hidden border-0 sm:border shadow-2xl transition-colors select-none overscroll-none ${
      isDark 
        ? 'bg-[#212121] text-[#ececec] border-[#2d2d2d]' 
        : 'bg-white text-slate-800 border-slate-200/90'
    }`}>
      
      {/* Mobile Backdrop overlay (closes sidebar when clicking outside on mobile) */}
      {sidebarOpen && (
        <div 
          onClick={() => setSidebarOpen(false)} 
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-30 lg:hidden transition-opacity"
        />
      )}

      {/* =========================================================================
          LEFT SIDEBAR: ChatGPT-Style Conversations & History Sidebar
          ========================================================================= */}
      <aside className={`
        ${sidebarOpen ? 'translate-x-0 w-72 sm:w-80' : '-translate-x-full w-0 lg:w-0'} 
        fixed inset-y-0 left-0 z-40 lg:relative lg:translate-x-0 lg:z-10
        ${sidebarOpen ? 'lg:w-64 xl:w-72' : 'lg:w-0'}
        transition-all duration-300 ease-in-out shrink-0 
        ${isDark 
          ? 'bg-[#171717] text-neutral-300 border-r border-[#262626]' 
          : 'bg-slate-50 text-slate-700 border-r border-slate-200'
        }
        flex flex-col overflow-hidden select-none shadow-2xl lg:shadow-none
      `}>
        {/* Sidebar Header: App Brand + Icons */}
        <div className={`p-3.5 pb-2 flex items-center justify-between border-b shrink-0 ${isDark ? 'border-[#262626]' : 'border-slate-200'}`}>
          <div className="flex items-center gap-2 px-1">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-500 to-violet-500 text-white flex items-center justify-center shadow-xs">
              <Brain className="w-4 h-4" />
            </div>
            <span className={`font-bold text-sm tracking-tight flex items-center gap-1.5 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              <span>StudyAI</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-md font-semibold ${isDark ? 'bg-[#262626] text-neutral-400' : 'bg-slate-200 text-slate-600'}`}>Coach</span>
            </span>
          </div>

          <div className="flex items-center gap-0.5">
            <button
              onClick={() => setShowSearch(!showSearch)}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${isDark ? 'text-neutral-400 hover:text-white hover:bg-[#262626]' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200'}`}
              title="Search conversations"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              onClick={() => setSidebarOpen(false)}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${isDark ? 'text-neutral-400 hover:text-white hover:bg-[#262626]' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200'}`}
              title="Close sidebar"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search input (collapsible) */}
        {showSearch && (
          <div className={`px-3 py-2 border-b shrink-0 animate-in fade-in duration-150 ${isDark ? 'border-[#262626]' : 'border-slate-200'}`}>
            <input
              type="text"
              placeholder="Search chats..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full text-xs px-2.5 py-1.5 rounded-lg border focus:outline-hidden focus:ring-1 focus:ring-indigo-500 ${
                isDark 
                  ? 'bg-[#212121] text-neutral-200 placeholder-neutral-500 border-[#333]' 
                  : 'bg-white text-slate-900 placeholder-slate-400 border-slate-300'
              }`}
            />
          </div>
        )}

        {/* Primary Action: New Chat Button (Identical to ChatGPT) */}
        <div className="p-3 pb-2 shrink-0">
          <button
            onClick={handleNewChat}
            className={`w-full h-10 px-3 rounded-xl font-medium text-xs flex items-center justify-between border shadow-xs transition-all cursor-pointer active:scale-98 group ${
              isDark 
                ? 'bg-[#212121] hover:bg-[#262626] text-white border-[#333]' 
                : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-300'
            }`}
          >
            <span className="flex items-center gap-2">
              <Plus className={`w-4 h-4 ${isDark ? 'text-neutral-300 group-hover:text-white' : 'text-slate-500 group-hover:text-slate-900'}`} />
              <span>New chat</span>
            </span>
            <Edit3 className={`w-3.5 h-3.5 opacity-60 group-hover:opacity-100 ${isDark ? 'text-neutral-400' : 'text-slate-500'}`} />
          </button>
        </div>

        {/* Recents Section: List of Chat Threads */}
        <div className="flex-1 overflow-y-auto modal-scrollbar px-2 py-1 space-y-0.5 min-h-0">
          <div className="px-3 pt-2 pb-1 text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
            <span>Recents</span>
          </div>

          {filteredSessions.length === 0 ? (
            <div className="px-3 py-4 text-xs text-neutral-500 text-center">
              No conversations found.
            </div>
          ) : (
            filteredSessions.map((s) => {
              const isActive = activeSessionId === s.session_id;
              const isRenaming = editingSessionId === s.session_id;

              return (
                <div
                  key={s.session_id}
                  onClick={() => !isRenaming && handleSelectSession(s)}
                  className={`
                    group relative flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium cursor-pointer transition-colors
                    ${isActive 
                      ? isDark
                        ? 'bg-[#212121] text-white font-semibold shadow-xs' 
                        : 'bg-slate-200/90 text-slate-900 font-semibold shadow-xs'
                      : isDark
                        ? 'text-neutral-300 hover:text-white hover:bg-[#212121]/60'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                    }
                  `}
                >
                  <div className="flex items-center gap-2 truncate flex-1 min-w-0 pr-1">
                    <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-indigo-500' : isDark ? 'text-neutral-500' : 'text-slate-400'}`} />
                    
                    {isRenaming ? (
                      <input
                        type="text"
                        value={editSessionTitle}
                        onChange={(e) => setEditSessionTitle(e.target.value)}
                        onBlur={() => handleSaveSessionRename(s.session_id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveSessionRename(s.session_id);
                          if (e.key === 'Escape') setEditingSessionId(null);
                        }}
                        autoFocus
                        onClick={(e) => e.stopPropagation()}
                        className={`w-full text-xs px-1.5 py-0.5 rounded border focus:outline-hidden ${
                          isDark ? 'bg-neutral-900 text-white border-indigo-500' : 'bg-white text-slate-900 border-indigo-500'
                        }`}
                      />
                    ) : (
                      <span className="truncate block" title={s.title}>
                        {s.title}
                      </span>
                    )}
                  </div>

                  {/* Actions on hover */}
                  {!isRenaming && (
                    <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingSessionId(s.session_id);
                          setEditSessionTitle(s.title);
                        }}
                        className={`p-1 rounded transition-colors ${
                          isDark 
                            ? 'text-neutral-400 hover:text-white hover:bg-neutral-700/80' 
                            : 'text-slate-400 hover:text-slate-800 hover:bg-slate-200'
                        }`}
                        title="Rename conversation"
                      >
                        <Edit3 className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteSession(s.session_id, e)}
                        className={`p-1 rounded transition-colors ${
                          isDark 
                            ? 'text-neutral-400 hover:text-rose-400 hover:bg-neutral-700/80' 
                            : 'text-slate-400 hover:text-rose-600 hover:bg-slate-200'
                        }`}
                        title="Delete conversation"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* User Account Row at the Bottom (Matches Screenshot exactly) */}
        <div className={`p-3 border-t shrink-0 ${isDark ? 'border-[#262626] bg-[#171717]' : 'border-slate-200 bg-slate-50'}`}>
          <div className={`flex items-center justify-between p-1.5 rounded-xl transition-colors cursor-pointer group ${
            isDark ? 'hover:bg-[#212121]' : 'hover:bg-slate-200/60'
          }`}>
            <div className="flex items-center gap-2.5 truncate">
              {/* User Avatar Circle with Initials (SB) */}
              <div className={`w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center shrink-0 border ${
                isDark 
                  ? 'bg-[#2f2f2f] text-neutral-200 border-[#3f3f3f]' 
                  : 'bg-slate-200 text-slate-800 border-slate-300'
              }`}>
                {studentInfo.initials}
              </div>
              <div className="truncate">
                <div className={`text-xs font-semibold truncate ${isDark ? 'text-neutral-200' : 'text-slate-800'}`}>
                  {studentInfo.name}
                </div>
                <div className={`text-[10px] font-medium ${isDark ? 'text-neutral-500' : 'text-slate-500'}`}>
                  {studentInfo.plan}
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowTipsDrawer(true)}
              className={`p-1 rounded-md transition-colors ${
                isDark ? 'text-neutral-400 group-hover:text-white' : 'text-slate-400 group-hover:text-slate-800'
              }`}
              title="Student Study Profile & Tips"
            >
              <Compass className="w-4 h-4 text-indigo-400" />
            </button>
          </div>
        </div>

      </aside>

      {/* =========================================================================
          MAIN CHAT AREA: Sleek, Distraction-Free Conversation Window
          ========================================================================= */}
      <main className={`flex-1 flex flex-col h-full min-w-0 overflow-hidden transition-colors ${
        isDark ? 'bg-[#212121] text-[#ececec]' : 'bg-white text-slate-800'
      }`}>
        
        {/* Top Minimalist Header */}
        <header className={`h-14 px-3 sm:px-5 border-b flex items-center justify-between shrink-0 z-10 transition-colors ${
          isDark ? 'bg-[#212121] border-[#2d2d2d]' : 'bg-white border-slate-200/80'
        }`}>
          <div className="flex items-center gap-2 sm:gap-3 truncate">
            {/* Sidebar Toggle Button (visible on mobile or when desktop sidebar is collapsed) */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                isDark 
                  ? 'text-neutral-400 hover:text-white hover:bg-[#2f2f2f]' 
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
              } ${sidebarOpen ? 'lg:hidden' : 'flex'}`}
              title="Toggle conversation list"
            >
              <PanelLeft className="w-4 h-4" />
            </button>

            <div className="truncate">
              <h2 className={`text-xs sm:text-sm font-bold truncate flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                <span className="truncate max-w-[160px] sm:max-w-xs md:max-w-md">{currentActiveSession.title}</span>
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Study Tips Toggle */}
            <button
              onClick={() => setShowTipsDrawer(true)}
              className={`h-8 px-2 sm:px-2.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border ${
                isDark 
                  ? 'bg-[#2f2f2f] hover:bg-[#383838] text-neutral-200 border-[#3f3f3f]' 
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
              }`}
              title="Open your personalized study recommendations & habit analysis"
            >
              <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span className="hidden sm:inline">Tips</span>
              <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                isDark ? 'bg-neutral-800 text-indigo-300' : 'bg-indigo-100 text-indigo-700'
              }`}>
                {recommendations.length}
              </span>
            </button>

            {/* Clear Chat */}
            <button
              onClick={handleClearCurrentChat}
              className={`p-1.5 sm:p-2 rounded-lg transition-colors cursor-pointer ${
                isDark 
                  ? 'text-neutral-400 hover:text-rose-400 hover:bg-[#2f2f2f]' 
                  : 'text-slate-400 hover:text-rose-600 hover:bg-slate-100'
              }`}
              title="Clear current conversation"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Message Stream: Centered, Clean ChatGPT typography */}
        <div 
          ref={chatContainerRef}
          onScroll={handleChatScroll}
          className={`flex-1 overflow-y-auto modal-scrollbar px-3 py-4 sm:px-6 sm:py-6 lg:px-8 space-y-5 sm:space-y-6 overscroll-contain min-h-0 scroll-smooth transition-colors ${
            isDark ? 'bg-[#212121]' : 'bg-slate-50/50'
          }`}
          style={{ overscrollBehavior: 'contain' }}
        >
          <div className="max-w-3xl mx-auto space-y-5 sm:space-y-6">
            {messages.map((m, idx) => {
              const isUser = m.sender === 'user';
              return (
                <div 
                  key={idx} 
                  className={`flex gap-3 sm:gap-4 ${isUser ? 'justify-end' : 'justify-start'} group animate-in fade-in duration-200`}
                >
                  {/* AI Bot Avatar */}
                  {!isUser && (
                    <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                      <Sparkles className="w-4 h-4" />
                    </div>
                  )}

                  {/* Message Content */}
                  <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} max-w-[88%] sm:max-w-[82%]`}>
                    
                    {/* Bubble / Text Box */}
                    <div className={`
                      px-4 py-3 sm:px-5 sm:py-3.5 rounded-2xl text-sm leading-relaxed transition-all
                      ${isUser 
                        ? isDark 
                          ? 'bg-[#2f2f2f] text-[#ececec] rounded-tr-xs shadow-xs' 
                          : 'bg-indigo-600 text-white rounded-tr-xs shadow-xs' 
                        : isDark 
                          ? 'bg-transparent text-[#ececec] border-none' 
                          : 'bg-transparent text-slate-800 border-none'
                      }
                    `}>
                      {isUser ? (
                        editingMsgId === (m.id || `idx-${idx}`) ? (
                          <div className="space-y-2 min-w-[280px]">
                            <textarea
                              value={editText}
                              onChange={(e) => setEditText(e.target.value)}
                              className="w-full text-sm p-2.5 bg-neutral-800 text-white rounded-xl border border-neutral-600 focus:outline-hidden resize-none"
                              rows={3}
                            />
                            <div className="flex items-center justify-end gap-1.5 text-xs">
                              <button
                                type="button"
                                onClick={handleCancelEdit}
                                className="px-2.5 py-1 rounded-lg bg-neutral-700 hover:bg-neutral-600 text-neutral-300 cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSaveEdit(m.id, idx, false)}
                                className="px-2.5 py-1 rounded-lg bg-neutral-600 hover:bg-neutral-500 text-white font-semibold cursor-pointer"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSaveEdit(m.id, idx, true)}
                                className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold cursor-pointer flex items-center gap-1 shadow-xs"
                              >
                                <Sparkles className="w-3 h-3" />
                                <span>Save & Ask</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="whitespace-pre-line text-sm">{m.message}</p>
                        )
                      ) : (
                        <div className="space-y-1">
                          {renderFormattedContent(
                            m.message, 
                            (targetLang) => handleSend(`Please provide this same algorithm code in ${targetLang} without comments, properly formatted for a code editor.`),
                            isDark
                          )}
                          {m.isTyping && (
                            <span className="inline-block w-2 h-4 bg-indigo-400 ml-1 rounded-xs animate-pulse translate-y-0.5 shadow-xs shadow-indigo-500" />
                          )}
                        </div>
                      )}
                    </div>

                    {/* Message Actions Row (Copy, Edit, Delete, Timestamp) */}
                    {!m.isTyping && (
                      <div className={`flex items-center gap-2 mt-1 px-1 text-[11px] opacity-70 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity ${
                        isDark ? 'text-neutral-500' : 'text-slate-400'
                      }`}>
                        <span>{m.timestamp}</span>

                        <button
                          type="button"
                          onClick={() => handleCopyMessage(m.message, idx)}
                          className={`flex items-center gap-1 cursor-pointer transition-colors ${
                            isDark ? 'hover:text-white' : 'hover:text-slate-800'
                          }`}
                          title="Copy message"
                        >
                          {copiedIndex === idx ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span className="text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>

                        {isUser ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleStartEdit(m, idx)}
                              className={`flex items-center gap-1 cursor-pointer transition-colors ${
                                isDark ? 'hover:text-white' : 'hover:text-slate-800'
                              }`}
                              title="Edit message"
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteMessage(m.id, idx)}
                              className={`flex items-center gap-1 cursor-pointer transition-colors ${
                                isDark ? 'hover:text-rose-400' : 'hover:text-rose-600'
                              }`}
                              title="Delete message"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Delete</span>
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleDeleteMessage(m.id, idx)}
                            className={`flex items-center gap-1 cursor-pointer transition-colors ${
                              isDark ? 'hover:text-rose-400' : 'hover:text-rose-600'
                            }`}
                            title="Delete response"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    )}

                    {/* Live Streaming Indicator */}
                    {m.isTyping && (
                      <div className="flex items-center gap-2 mt-1 px-1 text-xs text-indigo-400 font-medium animate-pulse">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping" />
                        <span>Writing response live...</span>
                        <button
                          type="button"
                          onClick={() => finishTypingNow(m.fullText || m.message, m.timestamp, m.engine)}
                          className="ml-2 text-neutral-400 hover:text-indigo-400 underline cursor-pointer"
                        >
                          Show all
                        </button>
                      </div>
                    )}

                  </div>

                  {/* User Avatar */}
                  {isUser && (
                    <div className="w-8 h-8 rounded-full bg-[#2f2f2f] text-neutral-200 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 border border-[#3f3f3f]">
                      {studentInfo.initials}
                    </div>
                  )}

                </div>
              );
            })}

            {/* Thinking Spinner */}
            {loading && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className={`p-3 rounded-2xl text-xs flex items-center gap-2 border ${
                  isDark ? 'bg-[#2f2f2f] text-neutral-300 border-[#383838]' : 'bg-slate-100 text-slate-700 border-slate-200'
                }`}>
                  <Sparkles className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                  <span>StudyAI Coach is thinking...</span>
                </div>
              </div>
            )}

            {/* Scroll bottom anchor */}
            <div ref={messagesEndRef} className="h-4 shrink-0" />
          </div>
        </div>

        {/* Floating Downward Scroll Button (ChatGPT style) */}
        {showScrollDown && (
          <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-20 animate-in fade-in zoom-in duration-150">
            <button
              onClick={scrollToBottom}
              className={`w-8 h-8 rounded-full border shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all cursor-pointer ${
                isDark 
                  ? 'bg-[#2f2f2f] hover:bg-[#383838] text-white border-[#444]' 
                  : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-300 shadow-md'
              }`}
              title="Scroll to bottom"
            >
              <ChevronDown className={`w-4 h-4 ${isDark ? 'text-neutral-200' : 'text-slate-700'}`} />
            </button>
          </div>
        )}

        {/* Quick Prompts Popover Drawer */}
        {showQuickPrompts && (
          <div className="px-4 pb-2 max-w-3xl mx-auto w-full">
            <div className={`p-2.5 rounded-2xl border shadow-sm flex items-center gap-1.5 overflow-x-auto modal-scrollbar ${
              isDark ? 'bg-[#2a2a2a] border-[#383838]' : 'bg-white border-slate-200 shadow-md'
            }`}>
              <span className={`text-[11px] font-bold px-2 shrink-0 ${isDark ? 'text-neutral-400' : 'text-slate-500'}`}>
                Suggested Prompts:
              </span>
              {quickPrompts.map((chip, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSend(chip.text)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-colors border cursor-pointer shrink-0 ${
                    isDark 
                      ? 'bg-[#333] hover:bg-[#444] text-neutral-200 border-[#444]' 
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* =========================================================================
            BOTTOM INPUT BAR: Floating Pill Layout (ChatGPT Style from Screenshot)
            ========================================================================= */}
        <div className="px-3 pb-3 pt-1 sm:px-6 sm:pb-4 max-w-3xl mx-auto w-full shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className={`relative flex items-center gap-1.5 sm:gap-2 p-1.5 pl-2.5 sm:pl-3.5 pr-1.5 rounded-full border shadow-lg transition-colors ${
              isDark 
                ? 'bg-[#2f2f2f] border-[#383838] focus-within:border-[#555]' 
                : 'bg-white border-slate-300 shadow-md focus-within:border-indigo-400'
            }`}
          >
            {/* Left '+' Action Button */}
            <button
              type="button"
              onClick={() => setShowQuickPrompts(!showQuickPrompts)}
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shrink-0 shadow-2xs transition-colors cursor-pointer ${
                isDark 
                  ? 'bg-[#383838] hover:bg-[#484848] text-neutral-300 hover:text-white' 
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900'
              }`}
              title="Suggested study questions"
            >
              <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>

            {/* Input Text Field (Zero native border/outline) */}
            <input
              ref={inputRef}
              type="text"
              placeholder="Ask StudyAI..."
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              className={`chat-input flex-1 bg-transparent text-xs sm:text-sm px-2 sm:px-3 border-none outline-none focus:outline-none focus:ring-0 focus:border-none shadow-none ring-0 min-w-0 ${
                isDark ? 'text-[#ececec] placeholder-neutral-400' : 'text-slate-900 placeholder-slate-400'
              }`}
              style={{
                border: 'none',
                outline: 'none',
                boxShadow: 'none',
                background: 'transparent',
                backgroundColor: 'transparent',
                WebkitAppearance: 'none',
                MozAppearance: 'none'
              }}
            />

            {/* Right Side Action Buttons: Think + Mic + Send Arrow */}
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 pr-0.5 sm:pr-1">
              <button
                type="button"
                onClick={() => handleSend("Think deeply through this problem step-by-step.")}
                className={`flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  isDark 
                    ? 'text-neutral-300 hover:text-white hover:bg-[#383838]' 
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
                title="Deep academic reasoning"
              >
                <Brain className="w-3.5 h-3.5 text-indigo-400" />
                <span className="hidden sm:inline">Think</span>
              </button>

              {/* Send Button: Circular button with upward arrow (ChatGPT signature) */}
              <button
                type="submit"
                disabled={loading || !inputMsg.trim()}
                className={`
                  w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-95 shadow-xs shrink-0
                  ${inputMsg.trim()
                    ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                    : isDark 
                      ? 'bg-[#383838] text-neutral-500 opacity-60 cursor-not-allowed'
                      : 'bg-slate-200 text-slate-400 opacity-60 cursor-not-allowed'
                  }
                `}
                title="Send message"
              >
                <ArrowUp className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>
          </form>

          {/* Bottom Disclaimer (ChatGPT signature) */}
          <div className={`text-center text-[10px] sm:text-[11px] mt-1.5 font-normal ${
            isDark ? 'text-[#8e8e8e]' : 'text-slate-500'
          }`}>
            StudyAI can make mistakes. Check important academic references.
          </div>
        </div>

      </main>

      {/* =========================================================================
          SLIDING DRAWER: Personalized Study Style & Active Recommendations
          ========================================================================= */}
      {showTipsDrawer && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white dark:bg-neutral-900 h-full border-l border-slate-200 dark:border-neutral-800 shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-200">
            
            {/* Drawer Header */}
            <div className="p-4 border-b border-slate-100 dark:border-neutral-800 flex items-center justify-between shrink-0 bg-slate-50 dark:bg-neutral-800/80">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                  <Lightbulb className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Personalized Study Guide
                  </h3>
                  <span className="text-[11px] text-slate-500 dark:text-neutral-400">
                    Based on your active study sessions
                  </span>
                </div>
              </div>

              <button
                onClick={() => setShowTipsDrawer(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tab Selector inside Drawer */}
            <div className="p-3 bg-slate-100 dark:bg-neutral-800/60 border-b border-slate-200 dark:border-neutral-800 flex items-center gap-1 shrink-0">
              <button
                onClick={() => setActiveTipTab('cues')}
                className={`flex-1 py-1 px-2.5 rounded-lg text-xs font-bold transition-all ${
                  activeTipTab === 'cues'
                    ? 'bg-white dark:bg-neutral-900 text-indigo-600 dark:text-indigo-400 shadow-2xs'
                    : 'text-slate-600 dark:text-neutral-400 hover:text-white'
                }`}
              >
                Active Tips ({recommendations.length})
              </button>
              <button
                onClick={() => setActiveTipTab('frameworks')}
                className={`flex-1 py-1 px-2.5 rounded-lg text-xs font-bold transition-all ${
                  activeTipTab === 'frameworks'
                    ? 'bg-white dark:bg-neutral-900 text-indigo-600 dark:text-indigo-400 shadow-2xs'
                    : 'text-slate-600 dark:text-neutral-400 hover:text-white'
                }`}
              >
                Top Study Methods
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto modal-scrollbar p-4 space-y-4">
              
              {/* Study Habit Archetype Tile */}
              {mlData && (
                <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-950 to-neutral-900 text-white border border-indigo-900/60 space-y-2">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold text-white">{mlData.archetype_title}</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    {mlData.description}
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-1 text-[10px]">
                    <div className="p-2 bg-white/5 rounded-lg border border-white/10">
                      <span className="text-indigo-300 font-bold block">Best Study Timer</span>
                      <span className="text-white font-medium">{mlData.recommended_pomodoro_interval}</span>
                    </div>
                    <div className="p-2 bg-white/5 rounded-lg border border-white/10">
                      <span className="text-violet-300 font-bold block">Focus Method</span>
                      <span className="text-white font-medium">{mlData.strategy}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 1: Recommendations List */}
              {activeTipTab === 'cues' && (
                <div className="space-y-3">
                  {recommendations.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-500 dark:text-neutral-400">
                      You are all caught up! No critical alerts right now.
                    </div>
                  ) : (
                    recommendations.map(rec => (
                      <div
                        key={rec.id}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-neutral-800/70 border border-slate-200/80 dark:border-neutral-700 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 uppercase">
                            {rec.category}
                          </span>
                          <button
                            type="button"
                            onClick={async (e) => {
                              e.stopPropagation();
                              try {
                                await api.post(`/ai/recommendations/${rec.id}/dismiss/`);
                                setRecommendations(prev => prev.filter(r => r.id !== rec.id));
                              } catch (err) {
                                console.error("Error dismissing recommendation:", err);
                              }
                            }}
                            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded transition-colors cursor-pointer"
                            title="Dismiss recommendation"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                          {rec.title}
                        </h4>
                        <p className="text-[11px] text-slate-600 dark:text-neutral-300 leading-relaxed">
                          {rec.content}
                        </p>
                        <button
                          onClick={() => {
                            setShowTipsDrawer(false);
                            handleSend(`Can you guide me on: ${rec.title}?`);
                          }}
                          className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer pt-1"
                        >
                          <span>Ask Coach About This</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Tab 2: Study Methods */}
              {activeTipTab === 'frameworks' && (
                <div className="space-y-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-neutral-800/70 border border-slate-200 dark:border-neutral-700 space-y-1">
                    <span className="font-bold text-indigo-600 dark:text-indigo-400 block">1. The Teach-Back Method (Feynman)</span>
                    <p className="text-[11px] text-slate-600 dark:text-neutral-300 leading-relaxed">
                      Explain the topic in simple words as if teaching a peer. Clarify gaps before reading notes.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-neutral-800/70 border border-slate-200 dark:border-neutral-700 space-y-1">
                    <span className="font-bold text-violet-600 dark:text-violet-400 block">2. Spaced Review</span>
                    <p className="text-[11px] text-slate-600 dark:text-neutral-300 leading-relaxed">
                      Review key flashcards on Day 1, Day 3, and Day 7 to cement long-term memory.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-neutral-800/70 border border-slate-200 dark:border-neutral-700 space-y-1">
                    <span className="font-bold text-amber-600 dark:text-amber-400 block">3. Interleaved Subject Switching</span>
                    <p className="text-[11px] text-slate-600 dark:text-neutral-300 leading-relaxed">
                      Alternate between problem solving (Math / Code) and theory to keep mental focus fresh.
                    </p>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
