import React, { useState, useEffect } from 'react';
import { HelpCircle, Brain, RotateCcw, CheckCircle2, Trophy, Clock, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import api from '../api';

export default function QuizzesModule({ onRefresh }) {
  const [activeTab, setActiveTab] = useState('flashcards'); // 'flashcards' or 'quizzes'
  const [flashcardsData, setFlashcardsData] = useState(null);
  const [currentCardIdx, setCurrentCardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Quiz taking state
  const [quizzes, setQuizzes] = useState([]);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);

  useEffect(() => {
    fetchFlashcards();
    fetchQuizzes();
  }, []);

  async function fetchFlashcards() {
    try {
      const res = await api.get('/quizzes/flashcards/');
      setFlashcardsData(res.data);
    } catch (err) {
      console.error(err);
    }
  }

  async function fetchQuizzes() {
    try {
      const res = await api.get('/quizzes/');
      setQuizzes(res.data.quizzes || []);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleReviewRating(rating) {
    const card = dueCards[currentCardIdx];
    if (!card) return;

    try {
      await api.post(`/quizzes/flashcards/${card.id}/review/`, { rating });
      setIsFlipped(false);
      if (currentCardIdx + 1 < dueCards.length) {
        setCurrentCardIdx(currentCardIdx + 1);
      } else {
        fetchFlashcards();
        setCurrentCardIdx(0);
      }
    } catch (err) {
      console.error(err);
    }
  }

  async function handleSubmitQuiz(e) {
    e.preventDefault();
    if (!activeQuiz) return;

    try {
      const res = await api.post(`/quizzes/${activeQuiz.id}/`, { answers: quizAnswers });
      setQuizResult(res.data);
      if (res.data.percentage >= 70) {
        confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
      }
    } catch (err) {
      alert("Error submitting quiz");
    }
  }

  const dueCards = flashcardsData?.due_cards || [];
  const currentCard = dueCards[currentCardIdx];

  return (
    <div className="space-y-6">
      {/* Header & Tab Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Smart Revision & Quizzes Hub</h1>
          <p className="text-xs text-slate-500 mt-1">
            SuperMemo SM-2 Spaced Repetition flashcards and auto-graded practice quizzes.
          </p>
        </div>

        <div className="bg-slate-100 p-1 rounded-2xl flex items-center gap-1 border border-slate-200">
          <button
            onClick={() => { setActiveTab('flashcards'); setQuizResult(null); setActiveQuiz(null); }}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'flashcards' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600'
            }`}
          >
            Spaced Flashcards ({dueCards.length} Due)
          </button>
          <button
            onClick={() => { setActiveTab('quizzes'); setIsFlipped(false); }}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'quizzes' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600'
            }`}
          >
            Practice Quizzes
          </button>
        </div>
      </div>

      {/* TAB 1: SPACED REPETITION FLASHCARDS (SUPERMEMO SM-2) */}
      {activeTab === 'flashcards' && (
        <div className="max-w-2xl mx-auto space-y-6">
          {currentCard ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-bold">Card {currentCardIdx + 1} of {dueCards.length}</span>
                <span className="font-mono text-teal-700 font-bold bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-100">
                  SuperMemo SM-2 Active
                </span>
              </div>

              {/* Flip Card */}
              <div 
                onClick={() => setIsFlipped(!isFlipped)}
                className="bg-white rounded-xl border-2 border-slate-200 hover:border-teal-400 p-5 sm:p-8 md:p-12 min-h-[260px] sm:min-h-[300px] flex flex-col justify-between shadow-lg cursor-pointer transition-all select-none group text-center"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono font-bold px-2 py-0.5 rounded text-white text-[10px]" style={{ backgroundColor: currentCard.subject_color || '#0d9488' }}>
                    {currentCard.subject_code}
                  </span>
                  <span className="font-bold text-teal-600 uppercase tracking-wider text-[10px]">
                    {isFlipped ? 'Answer Explanation' : 'Question (Click to Reveal Answer)'}
                  </span>
                </div>

                <div className="py-6">
                  {isFlipped ? (
                    <p className="text-base font-semibold text-slate-800 leading-relaxed whitespace-pre-line">
                      {currentCard.back_answer}
                    </p>
                  ) : (
                    <p className="text-xl font-bold text-slate-900 leading-relaxed">
                      {currentCard.front_prompt}
                    </p>
                  )}
                </div>

                <div className="text-[11px] text-slate-400">
                  {isFlipped ? 'Rate your recall ease below' : 'Click card to flip'}
                </div>
              </div>

              {/* SM-2 Recall Rating Buttons */}
              {isFlipped && (
                <div className="space-y-2">
                  <div className="text-center text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    How easily did you recall this concept?
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <button onClick={() => handleReviewRating(1)} className="p-3 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-2xl text-center transition-all">
                      <div className="text-xs font-bold text-rose-800">Again</div>
                      <div className="text-[10px] text-rose-600 mt-0.5">&lt; 1 day</div>
                    </button>
                    <button onClick={() => handleReviewRating(2)} className="p-3 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-2xl text-center transition-all">
                      <div className="text-xs font-bold text-amber-800">Hard</div>
                      <div className="text-[10px] text-amber-600 mt-0.5">~2 days</div>
                    </button>
                    <button onClick={() => handleReviewRating(3)} className="p-3 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-2xl text-center transition-all">
                      <div className="text-xs font-bold text-sky-800">Good</div>
                      <div className="text-[10px] text-sky-600 mt-0.5">~4 days</div>
                    </button>
                    <button onClick={() => handleReviewRating(4)} className="p-3 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-2xl text-center transition-all">
                      <div className="text-xs font-bold text-emerald-800">Easy</div>
                      <div className="text-[10px] text-emerald-600 mt-0.5">~7 days</div>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white p-12 rounded-xl border border-slate-200 text-center space-y-4 shadow-sm">
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center text-2xl mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">All Spaced Reviews Complete!</h2>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                No flashcards due for review right now. SuperMemo SM-2 has scheduled your future intervals to counteract memory decay.
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PRACTICE QUIZZES */}
      {activeTab === 'quizzes' && (
        <div className="max-w-3xl mx-auto space-y-6">
          {!activeQuiz ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {quizzes.map((quiz) => (
                <div key={quiz.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4 hover:border-indigo-300 transition-colors">
                  <div>
                    <span className="font-mono font-bold text-[10px] px-2 py-0.5 rounded text-white bg-indigo-600">
                      {quiz.subject_code}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 mt-2">{quiz.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">{quiz.description}</p>
                    <div className="flex items-center gap-3 text-xs text-slate-400 mt-3">
                      <span><Clock className="w-3.5 h-3.5 inline mr-1" />{quiz.time_limit_minutes} mins</span>
                      <span>{quiz.question_count} Questions</span>
                    </div>
                  </div>

                  <button
                    onClick={() => { setActiveQuiz(quiz); setQuizAnswers({}); setQuizResult(null); }}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
                  >
                    Take Quiz
                  </button>
                </div>
              ))}
            </div>
          ) : quizResult ? (
                        <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-8 shadow-sm text-center space-y-4">
              <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center bg-indigo-50 text-indigo-600">
                <Trophy className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-black text-slate-900">Quiz Completed!</h2>
              <div className="text-5xl font-black text-indigo-600">{quizResult.percentage}%</div>
              <p className="text-xs text-slate-600">
                You scored <strong className="text-slate-900">{quizResult.score}</strong> out of <strong className="text-slate-900">{quizResult.total}</strong> on {activeQuiz.title}.
              </p>

              {/* Detailed Answers */}
              <div className="space-y-3 text-left pt-4 border-t border-slate-100 max-h-[350px] overflow-y-auto">
                {quizResult.detailed?.map((d, i) => (
                  <div key={i} className={`p-4 rounded-2xl border text-xs ${d.is_correct ? 'bg-emerald-50/40 border-emerald-200' : 'bg-rose-50/40 border-rose-200'}`}>
                    <div className="font-bold text-slate-900">{d.prompt}</div>
                    <div className="mt-1">Your choice: <strong className={d.is_correct ? 'text-emerald-700' : 'text-rose-700'}>Option {d.user_choice}</strong></div>
                    {!d.is_correct && <div className="text-emerald-700">Correct Answer: <strong>Option {d.correct_option}</strong></div>}
                    {d.explanation && <div className="text-[11px] text-slate-500 mt-1.5 bg-white/70 p-2 rounded-lg border">{d.explanation}</div>}
                  </div>
                ))}
              </div>

              <div className="pt-3">
                <button 
                  onClick={() => { setActiveQuiz(null); setQuizResult(null); }}
                  className="px-5 py-2.5 bg-indigo-600 text-white font-bold rounded-xl text-xs"
                >
                  Return to Quizzes
                </button>
              </div>
            </div>
          ) : (
                        <form onSubmit={handleSubmitQuiz} className="space-y-4">
              <div className="flex items-center justify-between border-b pb-3">
                <h2 className="text-base font-bold text-slate-900">{activeQuiz.title}</h2>
                <button type="button" onClick={() => setActiveQuiz(null)} className="text-xs text-slate-400 hover:text-slate-600">Cancel</button>
              </div>

              {activeQuiz.questions?.map((q, idx) => (
                <div key={q.id} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
                  <div className="text-xs font-bold text-slate-900">
                    <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 inline-flex items-center justify-center mr-2">{idx + 1}</span>
                    {q.prompt}
                  </div>

                  <div className="space-y-2 pl-7 text-xs">
                    {['A', 'B', 'C', 'D'].map((opt) => {
                      const optText = q[`option_${opt.toLowerCase()}`];
                      return (
                        <label key={opt} className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                          <input 
                            type="radio" 
                            name={`q_${q.id}`} 
                            required 
                            value={opt}
                            checked={quizAnswers[q.id] === opt}
                            onChange={() => setQuizAnswers({...quizAnswers, [q.id]: opt})}
                          />
                          <span><strong>{opt}.</strong> {optText}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}

              <button 
                type="submit" 
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl text-xs shadow-md shadow-indigo-100"
              >
                Submit Practice Quiz
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
