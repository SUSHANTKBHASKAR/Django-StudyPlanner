import React, { useState } from 'react';
import { 
  Brain, ArrowUp, Globe, CheckCircle2, ChevronRight, Mail, 
  Shield, Sparkles, ExternalLink, Lock, Zap, Award, Star 
} from 'lucide-react';

export default function Footer({ onNavigate, onOpenFlow }) {
  const [subscribed, setSubscribed] = useState(false);
  const [email, setEmail] = useState('');

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim() && email.includes('@')) {
      setSubscribed(true);
      setEmail('');
    }
  };

  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-950 border-t border-slate-800 text-slate-400 text-sm mt-auto relative overflow-hidden">
      {/* Subtle Ambient Gradient Lighting at the Top */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 max-w-5xl h-32 bg-indigo-500/5 blur-3xl pointer-events-none" />

      {/* 1. Pre-Footer Hero CTA Card */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-8 sm:pb-10">
        <div className="relative rounded-2xl sm:rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800/80 p-6 sm:p-8 lg:p-12 shadow-2xl overflow-hidden">
          {/* Background Decorative Rings */}
          <div className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-indigo-600/10 blur-2xl pointer-events-none" />
          <div className="absolute left-10 -top-20 w-60 h-60 rounded-full bg-violet-600/10 blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 sm:gap-8">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-950/80 border border-indigo-700/50 text-indigo-300 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>Next-Generation Academic Planner</span>
              </div>
              <h3 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight leading-snug">
                Elevate your study routine with intelligent planning.
              </h3>
              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                Join thousands of university students using StudyAI to organize course syllabi, 
                generate balanced study timetables, and conquer finals without burnout.
              </p>

              {/* Social Proof Stars */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs text-slate-300">
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-amber-400" />
                  ))}
                </div>
                <span className="font-semibold text-slate-200">4.9 / 5.0 Rating</span>
                <span className="text-slate-600">•</span>
                <span className="text-slate-400">Trusted by students at 150+ colleges</span>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (onNavigate) onNavigate('planner');
                  scrollToTop();
                }}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-indigo-900/40 hover:shadow-indigo-900/60 transition-all cursor-pointer text-center"
              >
                Open Smart Timetable
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onOpenFlow) onOpenFlow();
                }}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-slate-800/90 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-xs sm:text-sm transition-all hover:text-white cursor-pointer text-center"
              >
                View System Flow
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main Footer Directory Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 border-t border-slate-900">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8 sm:gap-y-10 sm:gap-x-8 lg:gap-8">
          
          {/* Brand & Newsletter Column: Spans full width on mobile/tablet, 2 cols on desktop */}
          <div className="col-span-2 md:col-span-4 lg:col-span-2 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-700 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-900/40">
                <Brain className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                StudyAI
              </span>
            </div>

            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed max-w-sm">
              The AI-powered academic self-regulation platform built for college & university students. 
              Plan your coursework, stay focused, and achieve higher grades with less stress.
            </p>

            {/* Newsletter Subscription */}
            <div className="space-y-2 pt-1">
              <span className="text-xs font-semibold text-slate-200 block">
                Stay updated with study tips & release notes
              </span>
              {subscribed ? (
                <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-950/50 border border-emerald-800/80 px-3.5 py-2.5 rounded-xl">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Thank you! You are now subscribed to StudyAI updates.</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full max-w-sm">
                  <div className="relative flex-1">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your university email"
                      required
                      className="w-full pl-9 pr-3 py-2 text-xs bg-slate-900/90 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-xs transition-colors cursor-pointer shrink-0"
                  >
                    Subscribe
                  </button>
                </form>
              )}
            </div>

            {/* Social Media Links */}
            <div className="flex items-center gap-2 pt-1">
              {/* GitHub */}
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors shadow-2xs"
                title="GitHub"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                </svg>
              </a>

              {/* Twitter / X */}
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors shadow-2xs"
                title="Twitter / X"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>

              {/* LinkedIn */}
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors shadow-2xs"
                title="LinkedIn"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.53 1.53 0 1 0 0-3.06 1.53 1.53 0 0 0 0 3.06m1.4 9.74V9.96H5.06v8.54z" />
                </svg>
              </a>

              {/* Discord */}
              <a
                href="https://discord.com"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors shadow-2xs"
                title="Discord Community"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.894.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                </svg>
              </a>

              {/* YouTube */}
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors shadow-2xs"
                title="YouTube"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
            </div>

            {/* Compliance Badges */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1 text-[11px] text-slate-500">
              <span className="flex items-center gap-1.5">
                <Lock className="w-3 h-3 text-slate-400" />
                <span>256-Bit SSL Encryption</span>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Shield className="w-3 h-3 text-slate-400" />
                <span>FERPA & GDPR Compliant</span>
              </span>
            </div>
          </div>

          {/* Column 2: Product */}
          <div className="col-span-1 space-y-3.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-100">
              Product
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => { if (onNavigate) onNavigate('dashboard'); scrollToTop(); }}
                  className="hover:text-white transition-colors cursor-pointer text-left block py-0.5"
                >
                  Overview & Dashboard
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => { if (onNavigate) onNavigate('curriculum'); scrollToTop(); }}
                  className="hover:text-white transition-colors cursor-pointer text-left block py-0.5"
                >
                  AI Syllabus Generator
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => { if (onNavigate) onNavigate('planner'); scrollToTop(); }}
                  className="hover:text-white transition-colors cursor-pointer text-left block py-0.5"
                >
                  Smart Timetable
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => { if (onNavigate) onNavigate('tasks'); scrollToTop(); }}
                  className="hover:text-white transition-colors cursor-pointer text-left block py-0.5"
                >
                  Tasks & Eisenhower
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => { if (onNavigate) onNavigate('focus'); scrollToTop(); }}
                  className="hover:text-white transition-colors cursor-pointer text-left block py-0.5"
                >
                  Focus Room & Pomodoro
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => { if (onNavigate) onNavigate('quizzes'); scrollToTop(); }}
                  className="hover:text-white transition-colors cursor-pointer text-left block py-0.5"
                >
                  Spaced Revision
                </button>
              </li>
              {/* Temporarily postponed: Academic Analytics
              <li>
                <button
                  type="button"
                  onClick={() => { if (onNavigate) onNavigate('analytics'); scrollToTop(); }}
                  className="hover:text-white transition-colors cursor-pointer text-left block py-0.5"
                >
                  Academic Analytics
                </button>
              </li>
              */}
              <li>
                <span className="inline-flex items-center gap-1.5 text-slate-500 py-0.5">
                  Mobile Apps
                  <span className="text-[10px] bg-slate-900 border border-slate-800 text-slate-400 px-1.5 py-0.2 rounded font-medium">Coming Soon</span>
                </span>
              </li>
            </ul>
          </div>

          {/* Column 3: Solutions by Academic Discipline */}
          <div className="col-span-1 space-y-3.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-100">
              Solutions
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => { if (onNavigate) onNavigate('curriculum'); scrollToTop(); }}
                  className="hover:text-white transition-colors cursor-pointer text-left block py-0.5"
                >
                  Engineering & Tech
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => { if (onNavigate) onNavigate('curriculum'); scrollToTop(); }}
                  className="hover:text-white transition-colors cursor-pointer text-left block py-0.5"
                >
                  Business & Finance
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => { if (onNavigate) onNavigate('curriculum'); scrollToTop(); }}
                  className="hover:text-white transition-colors cursor-pointer text-left block py-0.5"
                >
                  Natural Sciences
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => { if (onNavigate) onNavigate('curriculum'); scrollToTop(); }}
                  className="hover:text-white transition-colors cursor-pointer text-left block py-0.5"
                >
                  Law & Legal Studies
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => { if (onNavigate) onNavigate('curriculum'); scrollToTop(); }}
                  className="hover:text-white transition-colors cursor-pointer text-left block py-0.5"
                >
                  Medical & Healthcare
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => { if (onNavigate) onNavigate('curriculum'); scrollToTop(); }}
                  className="hover:text-white transition-colors cursor-pointer text-left block py-0.5"
                >
                  Aptitude & Placements
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Resources & Community */}
          <div className="col-span-1 space-y-3.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-100">
              Resources
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => { if (onOpenFlow) onOpenFlow(); }}
                  className="hover:text-white transition-colors cursor-pointer text-left inline-flex items-center gap-1.5 py-0.5"
                >
                  <span>System Architecture</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => { if (onNavigate) onNavigate('advisor'); scrollToTop(); }}
                  className="hover:text-white transition-colors cursor-pointer text-left block py-0.5"
                >
                  AI Academic Advisor
                </button>
              </li>
              <li>
                <a href="#guides" onClick={(e) => e.preventDefault()} className="hover:text-white transition-colors cursor-pointer block py-0.5">
                  Student Study Guides
                </a>
              </li>
              <li>
                <a href="#help" onClick={(e) => e.preventDefault()} className="hover:text-white transition-colors cursor-pointer block py-0.5">
                  Help Center & FAQs
                </a>
              </li>
              <li>
                <a href="/api/curriculum/subjects/" target="_blank" rel="noreferrer" className="hover:text-white transition-colors block py-0.5">
                  API & Developer Docs
                </a>
              </li>
              <li>
                <a href="#community" onClick={(e) => e.preventDefault()} className="hover:text-white transition-colors cursor-pointer block py-0.5">
                  Discord Community
                </a>
              </li>
            </ul>
          </div>

          {/* Column 5: Company */}
          <div className="col-span-1 space-y-3.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-100">
              Company
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <a href="#about" onClick={(e) => e.preventDefault()} className="hover:text-white transition-colors cursor-pointer block py-0.5">
                  About StudyAI
                </a>
              </li>
              <li>
                <a href="#careers" onClick={(e) => e.preventDefault()} className="hover:text-white transition-colors inline-flex items-center gap-1.5 cursor-pointer py-0.5">
                  <span>Careers</span>
                  <span className="text-[10px] bg-indigo-950 text-indigo-300 border border-indigo-700/60 px-1.5 py-0.2 rounded font-medium">
                    Hiring
                  </span>
                </a>
              </li>
              <li>
                <a href="#blog" onClick={(e) => e.preventDefault()} className="hover:text-white transition-colors cursor-pointer block py-0.5">
                  Blog & Insights
                </a>
              </li>
              <li>
                <a href="#partners" onClick={(e) => e.preventDefault()} className="hover:text-white transition-colors cursor-pointer block py-0.5">
                  University Partners
                </a>
              </li>
              <li>
                <a href="#contact" onClick={(e) => e.preventDefault()} className="hover:text-white transition-colors cursor-pointer block py-0.5">
                  Contact Support
                </a>
              </li>
              <li>
                <a href="/admin/" target="_blank" rel="noreferrer" className="hover:text-white transition-colors block py-0.5">
                  Administrator Portal
                </a>
              </li>
            </ul>
          </div>

        </div>
      </div>

      {/* 3. Trust & Legal Directory Strip */}
      <div className="border-t border-slate-900 bg-slate-950/90 py-4 sm:py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-3 sm:gap-4 text-xs text-slate-500 text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-5 sm:gap-x-6 gap-y-2">
              <a href="#privacy" onClick={(e) => e.preventDefault()} className="hover:text-slate-300 transition-colors">
                Privacy Policy
              </a>
              <a href="#terms" onClick={(e) => e.preventDefault()} className="hover:text-slate-300 transition-colors">
                Terms of Service
              </a>
              <a href="#cookies" onClick={(e) => e.preventDefault()} className="hover:text-slate-300 transition-colors">
                Cookie Preferences
              </a>
              <a href="#security" onClick={(e) => e.preventDefault()} className="hover:text-slate-300 transition-colors">
                Security Overview
              </a>
              <a href="#integrity" onClick={(e) => e.preventDefault()} className="hover:text-slate-300 transition-colors">
                Academic Integrity
              </a>
            </div>

            <div className="flex items-center justify-center gap-2 text-slate-400 shrink-0">
              <Shield className="w-3.5 h-3.5 text-emerald-500" />
              <span>All student data is encrypted & strictly confidential</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Sub-Footer / Bottom Bar */}
      <div className="border-t border-slate-900 bg-black py-4 sm:py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-3.5 sm:gap-4 text-xs text-slate-500">
            
            {/* Copyright */}
            <div className="order-2 lg:order-1 text-center lg:text-left">
              &copy; {currentYear} StudyAI Inc. Designed and engineered for academic excellence.
            </div>

            {/* System Status Pill */}
            <div className="order-1 lg:order-2 flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/90 border border-slate-800 text-slate-400 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>All Systems Operational • 99.98% SLA</span>
            </div>

            {/* Region & Back to Top */}
            <div className="order-3 flex items-center justify-center gap-3">
              <div className="flex items-center gap-1.5 text-slate-400">
                <Globe className="w-3.5 h-3.5 text-slate-500" />
                <span>English (US)</span>
              </div>
              <button
                type="button"
                onClick={scrollToTop}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-all cursor-pointer shadow-xs active:scale-95"
                title="Scroll smoothly to top of page"
              >
                <span>Back to top</span>
                <ArrowUp className="w-3.5 h-3.5 text-indigo-400" />
              </button>
            </div>

          </div>
        </div>
      </div>
    </footer>
  );
}
