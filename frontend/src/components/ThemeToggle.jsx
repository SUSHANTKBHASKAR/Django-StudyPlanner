import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle({ className = '', showLabel = false }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className={`inline-flex items-center gap-2 ${className}`}>
      {showLabel && (
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 select-none">
          {isDark ? 'Dark Mode' : 'Light Mode'}
        </span>
      )}
      <button
        type="button"
        onClick={toggleTheme}
        className={`group relative inline-flex items-center w-[56px] h-[30px] rounded-full p-[3px] cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50 select-none shrink-0 transition-colors duration-300 ${
          isDark 
            ? 'bg-indigo-600 border border-indigo-500/80 shadow-inner shadow-indigo-950/40' 
            : 'bg-slate-200 border border-slate-300 hover:bg-slate-300/80 shadow-inner'
        }`}
        style={{ width: '56px', height: '30px' }}
        aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      >
        {/* Ambient Track Icons */}
        <div className="absolute inset-0 flex items-center justify-between px-1.5 pointer-events-none">
          <Sun className={`w-3.5 h-3.5 transition-opacity duration-300 ${isDark ? 'opacity-30 text-white' : 'opacity-0 text-amber-500'}`} />
          <Moon className={`w-3.5 h-3.5 transition-opacity duration-300 ${isDark ? 'opacity-0 text-indigo-200' : 'opacity-40 text-slate-500'}`} />
        </div>

        {/* Sliding Circle Knob */}
        <div
          className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center shadow-md ${
            isDark
              ? 'bg-slate-900 text-amber-300 ring-1 ring-indigo-300/40 shadow-black/40'
              : 'bg-white text-amber-500 ring-1 ring-slate-200/80 shadow-amber-500/10'
          } group-hover:scale-105 active:scale-95`}
          style={{
            transform: isDark ? 'translateX(26px)' : 'translateX(0px)',
            transition: 'transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1), background-color 260ms ease, box-shadow 260ms ease'
          }}
        >
          {/* Animated Morphing Icons inside Knob */}
          <div className="relative w-3.5 h-3.5 flex items-center justify-center">
            <Sun
              className={`absolute w-3.5 h-3.5 transition-all duration-300 transform ${
                isDark ? 'rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100 text-amber-500'
              }`}
            />
            <Moon
              className={`absolute w-3.5 h-3.5 transition-all duration-300 transform ${
                isDark ? 'rotate-0 scale-100 opacity-100 text-amber-300' : '-rotate-90 scale-0 opacity-0'
              }`}
            />
          </div>
        </div>
      </button>
    </div>
  );
}
