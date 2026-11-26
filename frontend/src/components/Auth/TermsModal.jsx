import React, { useState } from 'react';
import { X, ShieldCheck, FileText, CheckCircle2 } from 'lucide-react';

export default function TermsModal({ isOpen, onClose, initialTab = 'terms' }) {
  const [activeTab, setActiveTab] = useState(initialTab);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div 
        className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[85vh] animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              {activeTab === 'terms' ? <FileText className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                {activeTab === 'terms' ? 'StudyAI Terms of Service' : 'StudyAI Privacy Policy'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Effective Academic Year 2026–2027 &bull; Last updated November 2026
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
            title="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 px-6 pt-4 border-b border-slate-100 dark:border-slate-800">
          <button
            onClick={() => setActiveTab('terms')}
            className={`pb-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === 'terms'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            Terms of Service
          </button>
          <button
            onClick={() => setActiveTab('privacy')}
            className={`pb-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === 'privacy'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            Privacy Policy
          </button>
        </div>

        {/* Modal Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-left text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {activeTab === 'terms' ? (
            <>
              <section className="space-y-1.5">
                <h4 className="font-extrabold text-slate-900 dark:text-white text-sm">
                  1. Academic Integrity & Appropriate Use
                </h4>
                <p>
                  StudyAI is an intelligent productivity and revision assistant designed to augment and strengthen student learning. You agree to use StudyAI tools (timetables, flashcards, quizzes, and AI tutor) in compliance with your university’s academic integrity policies. StudyAI is not intended for exam compromise or fraudulent academic submissions.
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-extrabold text-slate-900 dark:text-white text-sm">
                  2. Student Account & Security
                </h4>
                <p>
                  You are responsible for maintaining the confidentiality of your student credentials. Accounts are personal and non-transferable. You agree to notify StudyAI support immediately of any unauthorized access to your account.
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-extrabold text-slate-900 dark:text-white text-sm">
                  3. AI Generated Content
                </h4>
                <p>
                  StudyAI utilizes generative language models and algorithmic optimization to create personalized study schedules, summaries, and practice questions. While our models are calibrated for high academic accuracy, students should cross-reference key formulas and critical syllabus requirements with official textbook sources.
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-extrabold text-slate-900 dark:text-white text-sm">
                  4. Fair Use & Platform Availability
                </h4>
                <p>
                  StudyAI provides a student tier that grants access to automated scheduling, task management, revision quizzes, and topic tutoring. Automated scraping, rate-limit bypassing, or unauthorized reverse-engineering is strictly prohibited.
                </p>
              </section>
            </>
          ) : (
            <>
              <section className="space-y-1.5">
                <h4 className="font-extrabold text-slate-900 dark:text-white text-sm">
                  1. Student Data Protection & Privacy
                </h4>
                <p>
                  Your academic records, syllabi, study notes, quiz responses, and personal timetable belong exclusively to you. StudyAI never sells student data to third parties, advertising brokers, or external marketers.
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-extrabold text-slate-900 dark:text-white text-sm">
                  2. What We Collect & Why
                </h4>
                <p>
                  We collect your name, university email address, and enrolled subjects solely to configure your automated study timetable, track topic mastery, and schedule revision intervals based on spaced repetition principles.
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-extrabold text-slate-900 dark:text-white text-sm">
                  3. AI Safety & Privacy Guarantee
                </h4>
                <p>
                  Your personal study sessions and question prompts to the AI Tutor are kept confidential. We do not use your private study answers or personal academic queries to train public foundation models.
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-extrabold text-slate-900 dark:text-white text-sm">
                  4. Data Encryption & Student Control
                </h4>
                <p>
                  All credentials and academic analytics are encrypted in transit via modern TLS protocols. Students may export their study history or request account deletion at any time directly through their academic profile.
                </p>
              </section>
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-bold">
            <CheckCircle2 className="w-4 h-4" />
            <span>FERPA & Student Privacy Aligned</span>
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
          >
            I Understand &amp; Close
          </button>
        </div>
      </div>
    </div>
  );
}
