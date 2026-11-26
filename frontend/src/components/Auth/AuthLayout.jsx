import React, { useEffect } from 'react';
import { Brain, GraduationCap, BookOpen, Sparkles, Lightbulb } from 'lucide-react';
import academic3dImg from '../../assets/academic_3d_illustration.png';

export default function AuthLayout({ children, activePage = 'login' }) {
  // Ensure the authentication screen is always in clean, bright, crisp light mode
  useEffect(() => {
    const root = document.documentElement;
    const hadDark = root.classList.contains('dark');
    root.classList.remove('dark');
    root.style.colorScheme = 'light';

    return () => {
      try {
        const saved = localStorage.getItem('studyai_theme');
        if (saved === 'dark' || (!saved && hadDark)) {
          root.classList.add('dark');
          root.style.colorScheme = 'dark';
        }
      } catch {}
    };
  }, []);

  return (
    <div 
      data-auth-page="true"
      className="min-h-screen w-full bg-gradient-to-br from-[#ECE7FD] via-[#F1F4FD] to-[#DFEAFF] text-slate-800 flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans relative overflow-x-hidden"
    >
      
      {/* Background Radial Ambient Glows for Depth & Elegance */}
      <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-[#6C5CE7]/15 rounded-full blur-[140px] pointer-events-none animate-orb-drift" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-[#4F46E5]/15 rounded-full blur-[150px] pointer-events-none animate-orb-drift" />
      <div className="absolute top-[35%] right-[20%] w-[400px] h-[400px] bg-sky-400/[0.08] rounded-full blur-[120px] pointer-events-none animate-pulse-glow" />

      {/* Floating Animated Bubbles on the Background Page */}
      <div className="absolute top-[12%] left-[8%] w-14 h-14 rounded-full bg-gradient-to-tr from-indigo-300/30 via-violet-300/35 to-purple-200/20 backdrop-blur-xs border border-white/60 shadow-[0_8px_30px_rgba(108,92,231,0.12)] pointer-events-none select-none animate-bubble-1">
        <div className="w-2.5 h-2.5 rounded-full bg-white/70 absolute top-2 left-2 blur-2xs" />
      </div>
      <div className="absolute top-[20%] right-[10%] w-18 h-18 rounded-full bg-gradient-to-tr from-sky-300/25 via-indigo-300/30 to-purple-200/20 backdrop-blur-xs border border-white/60 shadow-[0_8px_30px_rgba(79,70,229,0.12)] pointer-events-none select-none animate-bubble-2">
        <div className="w-3 h-3 rounded-full bg-white/70 absolute top-2.5 left-2.5 blur-2xs" />
      </div>
      <div className="absolute bottom-[16%] left-[10%] w-12 h-12 rounded-full bg-gradient-to-tr from-purple-300/25 via-indigo-200/30 to-sky-200/20 backdrop-blur-xs border border-white/60 shadow-[0_8px_30px_rgba(108,92,231,0.10)] pointer-events-none select-none animate-bubble-3">
        <div className="w-2 h-2 rounded-full bg-white/70 absolute top-1.5 left-1.5 blur-2xs" />
      </div>
      <div className="absolute bottom-[14%] right-[12%] w-16 h-16 rounded-full bg-gradient-to-tr from-violet-300/25 via-sky-300/25 to-indigo-200/20 backdrop-blur-xs border border-white/60 shadow-[0_8px_30px_rgba(79,70,229,0.12)] pointer-events-none select-none animate-bubble-1">
        <div className="w-2.5 h-2.5 rounded-full bg-white/70 absolute top-2 left-2 blur-2xs" />
      </div>
      <div className="absolute top-[58%] left-[5%] w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-200/30 to-purple-300/20 backdrop-blur-xs border border-white/50 shadow-sm pointer-events-none select-none animate-bubble-2">
        <div className="w-1.5 h-1.5 rounded-full bg-white/60 absolute top-1.5 left-1.5" />
      </div>
      <div className="absolute top-[48%] right-[6%] w-11 h-11 rounded-full bg-gradient-to-tr from-sky-200/30 to-indigo-300/20 backdrop-blur-xs border border-white/50 shadow-sm pointer-events-none select-none animate-bubble-3">
        <div className="w-2 h-2 rounded-full bg-white/60 absolute top-1.5 left-1.5" />
      </div>

      {/* Floating Animated Study-Related Elements in the Background */}
      <div className="absolute top-[18%] left-[16%] z-0 pointer-events-none select-none animate-study-drift hidden md:flex">
        <div className="w-10 h-10 rounded-2xl bg-white/75 backdrop-blur-md border border-white/80 shadow-lg shadow-indigo-500/10 flex items-center justify-center text-[#6C5CE7]">
          <GraduationCap className="w-4.5 h-4.5" />
        </div>
      </div>
      <div className="absolute top-[15%] right-[18%] z-0 pointer-events-none select-none animate-study-drift-rev hidden md:flex">
        <div className="w-10 h-10 rounded-2xl bg-white/75 backdrop-blur-md border border-white/80 shadow-lg shadow-indigo-500/10 flex items-center justify-center text-[#4F46E5]">
          <BookOpen className="w-4.5 h-4.5" />
        </div>
      </div>
      <div className="absolute bottom-[22%] left-[16%] z-0 pointer-events-none select-none animate-study-drift hidden md:flex">
        <div className="w-9 h-9 rounded-2xl bg-white/75 backdrop-blur-md border border-white/80 shadow-lg shadow-indigo-500/10 flex items-center justify-center text-amber-500">
          <Sparkles className="w-4 h-4" />
        </div>
      </div>
      <div className="absolute bottom-[20%] right-[15%] z-0 pointer-events-none select-none animate-study-drift-rev hidden md:flex">
        <div className="w-9 h-9 rounded-2xl bg-white/75 backdrop-blur-md border border-white/80 shadow-lg shadow-indigo-500/10 flex items-center justify-center text-teal-600">
          <Lightbulb className="w-4 h-4" />
        </div>
      </div>

      {/* Main Split-Screen SaaS Container (Rock-Solid Grounded, Fixed Height 510px, Zero Jumping) */}
      <div 
        className="auth-card w-[90%] max-w-[820px] lg:h-[510px] bg-white rounded-[22px] shadow-[0_20px_55px_-12px_rgba(79,70,229,0.15),0_6px_20px_rgba(15,23,42,0.05)] border border-white/90 backdrop-blur-xs relative z-10 my-auto flex flex-col lg:flex-row overflow-hidden"
      >
        
        {/* LEFT PANEL: 43% Width, Elegant Soft Lavender-to-Light-Blue (#F5F2FF -> #EEF4FF) with Centered 3D Academic Art */}
        <div className="w-full lg:w-[43%] bg-gradient-to-br from-[#F5F2FF] via-[#F8F9FE] to-[#EEF4FF] text-[#172554] p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden shrink-0 border-b lg:border-b-0 lg:border-r border-indigo-100/80">
          
          {/* Subtle Ambient Radial Light Layers inside Left Panel */}
          <div className="absolute -top-12 -right-12 w-64 h-64 bg-[#6C5CE7]/[0.08] rounded-full blur-3xl pointer-events-none animate-pulse-glow" />
          <div className="absolute -bottom-10 -left-10 w-60 h-60 bg-[#4F46E5]/[0.07] rounded-full blur-3xl pointer-events-none animate-orb-drift" />

          {/* Top StudyAI Logo & Pro Badge */}
          <div className="relative z-10 flex items-center justify-between">
            <a 
              href="/" 
              className="inline-flex items-center gap-2 group cursor-pointer"
              title="Return to StudyAI Homepage"
            >
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#4F46E5] to-[#6C5CE7] flex items-center justify-center text-white shadow-md shadow-indigo-500/25 group-hover:scale-105 transition-transform duration-200">
                <Brain className="w-4 h-4 text-white" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-black tracking-tight text-[#172554]">
                  StudyAI
                </span>
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-indigo-100/70 text-[#4F46E5] border border-indigo-200/80 shadow-2xs">
                  Pro
                </span>
              </div>
            </a>
          </div>

          {/* Centered Hero 3D Academic Technology Illustration (Statically Stable, No Repainting) */}
          <div className="relative z-10 flex-1 flex items-center justify-center py-2 sm:py-3 my-auto w-full">
            <div className="relative w-full max-w-[280px] sm:max-w-[300px] flex items-center justify-center">
              
              {/* Soft Ambient Radial Glow Behind 3D Artwork */}
              <div className="absolute inset-0 bg-radial from-[#6C5CE7]/16 via-[#4F46E5]/08 to-transparent blur-2xl pointer-events-none" />

              {/* High-Resolution 3D Academic Technology Render */}
              <img 
                src={academic3dImg} 
                alt="StudyAI 3D Academic Technology Illustration" 
                className="w-full max-h-[220px] sm:max-h-[240px] object-contain mx-auto select-none pointer-events-none drop-shadow-[0_12px_28px_rgba(79,70,229,0.14)] relative z-10"
              />

            </div>
          </div>

        </div>

        {/* RIGHT PANEL: 57% Width, Crisp White Form Card (Always Crisp White, Zero Scrollbars, Fluid Cross-Fade) */}
        <div className="w-full lg:w-[57%] bg-white p-5 sm:p-6 lg:p-7 flex flex-col justify-center items-center relative overflow-hidden no-scrollbar">
          <div className="w-full max-w-[340px] sm:max-w-[350px] mx-auto my-auto">
            {children}
          </div>
        </div>

      </div>

    </div>
  );
}
