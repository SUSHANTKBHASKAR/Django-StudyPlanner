import React, { useState, useEffect, useRef } from 'react';
import { Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle, Loader2 } from 'lucide-react';
import api from '../../api';

export default function LoginForm({ onLoginSuccess, onSwitchToRegister, isTransitioning = false }) {
  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
  const googleBtnRef = useRef(null);

  // Initialize Google Identity Services (GIS)
  useEffect(() => {
    let isMounted = true;
    if (!googleClientId) return;

    function initGoogleIdentity() {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return false;
      try {
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: handleGoogleCredentialResponse,
          auto_select: false,
          cancel_on_tap_outside: true,
        });

        googleBtnRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          theme: 'outline',
          size: 'large',
          type: 'standard',
          shape: 'rectangular',
          text: 'signin_with',
          logo_alignment: 'left',
          width: googleBtnRef.current.offsetWidth || 340,
        });
        return true;
      } catch (err) {
        console.warn('Google Identity Services initialization warning:', err);
        return false;
      }
    }

    if (!initGoogleIdentity()) {
      const interval = setInterval(() => {
        if (initGoogleIdentity() || !isMounted) {
          clearInterval(interval);
        }
      }, 200);
      return () => {
        isMounted = false;
        clearInterval(interval);
      };
    }

    return () => {
      isMounted = false;
    };
  }, [googleClientId]);

  async function handleGoogleCredentialResponse(response) {
    if (isTransitioning || googleLoading) return;
    if (!response || !response.credential) {
      setErrorMsg('Failed to obtain Google authentication credential.');
      return;
    }

    setErrorMsg('');
    setGoogleLoading(true);

    try {
      const res = await api.post('/auth/google/', {
        id_token: response.credential,
      });

      if (res.data.success) {
        if (onLoginSuccess) {
          onLoginSuccess(res.data.user);
        } else {
          const params = new URLSearchParams(window.location.search);
          const nextTarget = params.get('next') || '/app';
          window.location.href = nextTarget;
        }
      } else {
        setErrorMsg(res.data.error || 'Google sign-in failed. Please try again.');
      }
    } catch (err) {
      console.error('Google Sign-In Error:', err);
      const serverErr = err.response?.data?.error || err.response?.data?.detail || err.message || 'Google authentication encountered an issue.';
      setErrorMsg(serverErr);
    } finally {
      setGoogleLoading(false);
    }
  }

  function handleGoogleClickFallback() {
    if (isTransitioning || googleLoading) return;
    if (!googleClientId) {
      setErrorMsg('Google Client ID is not configured. Please set VITE_GOOGLE_CLIENT_ID in your frontend .env file.');
      return;
    }
    if (!window.google?.accounts?.id) {
      setErrorMsg('Connecting to Google Identity Services... Please check your internet connection and try again.');
      return;
    }
    try {
      window.google.accounts.id.prompt((notification) => {
        if (notification.isNotDisplayed() || notification.isSkippedMomentum()) {
          setErrorMsg('Google Sign-In prompt could not be displayed. Please check pop-up settings or third-party cookies.');
        }
      });
    } catch (e) {
      setErrorMsg('Unable to open Google Sign-In prompt.');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (isTransitioning || loading) return;
    setErrorMsg('');

    if (!emailOrUsername.trim() || !password) {
      setErrorMsg('Please enter both your email/username and password.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/login/', {
        username: emailOrUsername.trim(),
        email: emailOrUsername.trim(),
        password: password,
        remember_me: rememberMe
      });

      if (res.data.success) {
        if (onLoginSuccess) {
          onLoginSuccess(res.data.user);
        } else {
          const params = new URLSearchParams(window.location.search);
          const nextTarget = params.get('next') || '/app';
          window.location.href = nextTarget;
        }
      } else {
        setErrorMsg(res.data.error || 'Invalid credentials. Please try again.');
      }
    } catch (err) {
      const serverErr = err.response?.data?.error || 'Invalid email/username or password.';
      setErrorMsg(serverErr);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-3 text-left">
        <h2 className="text-lg sm:text-xl font-black text-[#0F172A] tracking-tight">
          Welcome Back
        </h2>
        <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
          Sign in to continue your smarter learning journey.
        </p>
      </div>

      {/* Error Alert */}
      {errorMsg && (
        <div className="mb-2.5 p-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] flex items-start gap-1.5 animate-fadeIn transition-all">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span className="leading-tight font-medium">{errorMsg}</span>
        </div>
      )}

      {/* Form with 40px Inputs & Crisp Spacing */}
      <form onSubmit={handleSubmit} className="space-y-2.5">
        
        {/* Email or Username */}
        <div className="group">
          <label className="block text-[11px] font-semibold text-slate-700 mb-0.5 text-left tracking-tight">
            Email or Username
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#4F46E5] transition-colors">
              <Mail className="w-3.5 h-3.5" />
            </div>
            <input 
              type="text"
              required
              value={emailOrUsername}
              onChange={(e) => setEmailOrUsername(e.target.value)}
              placeholder="Enter your email or username"
              autoComplete="username"
              style={{ paddingLeft: '36px', backgroundColor: '#ffffff', color: '#0f172a', colorScheme: 'light' }}
              className="w-full h-[39px] pr-3 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-[#4F46E5] focus:ring-3 focus:ring-indigo-500/15 hover:border-slate-300 transition-all shadow-2xs"
            />
          </div>
        </div>

        {/* Password */}
        <div className="group">
          <label className="block text-[11px] font-semibold text-slate-700 mb-0.5 text-left tracking-tight">
            Password
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#4F46E5] transition-colors">
              <Lock className="w-3.5 h-3.5" />
            </div>
            <input 
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              style={{ paddingLeft: '36px', paddingRight: '36px', backgroundColor: '#ffffff', color: '#0f172a', colorScheme: 'light' }}
              className="w-full h-[39px] bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-[#4F46E5] focus:ring-3 focus:ring-indigo-500/15 hover:border-slate-300 transition-all shadow-2xs"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              title={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Remember Me & Forgot Password */}
        <div className="flex items-center justify-between text-[11px] pt-0.5">
          <label className="flex items-center gap-1.5 cursor-pointer select-none text-slate-600 hover:text-slate-900 transition-colors">
            <input 
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-3.5 h-3.5 rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5] cursor-pointer accent-[#4F46E5] transition-colors"
            />
            <span className="font-medium">Remember me</span>
          </label>
          <a 
            href="/forgot-password"
            className="font-bold text-[#4F46E5] hover:text-indigo-800 transition-colors"
          >
            Forgot password?
          </a>
        </div>

        {/* Sign In Primary Button */}
        <button
          type="submit"
          disabled={loading || googleLoading || isTransitioning}
          className="w-full h-[40px] bg-gradient-to-r from-[#4F46E5] via-indigo-600 to-[#7C3AED] hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md shadow-indigo-500/20 hover:shadow-lg hover:shadow-indigo-500/30 flex items-center justify-center gap-2 transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Signing in...</span>
            </>
          ) : (
            <>
              <span>Sign in to StudyAI</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </>
          )}
        </button>

      </form>

      {/* Divider */}
      <div className="relative my-2 flex items-center">
        <div className="flex-grow border-t border-slate-200/90"></div>
        <span className="mx-2.5 flex-shrink text-[9px] font-semibold text-slate-400 uppercase tracking-wider">or continue with</span>
        <div className="flex-grow border-t border-slate-200/90"></div>
      </div>

      {/* Google Authentication Button */}
      <div className="relative w-full">
        <button
          type="button"
          onClick={handleGoogleClickFallback}
          disabled={loading || googleLoading || isTransitioning}
          className="w-full h-[38px] bg-white hover:bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-semibold text-slate-700 shadow-2xs hover:shadow-xs hover:border-slate-300 flex items-center justify-center gap-2 transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
        >
          {googleLoading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-500" />
              <span>Verifying Google account...</span>
            </>
          ) : (
            <>
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>Sign in with Google</span>
            </>
          )}
        </button>

        {/* Transparent Google Identity Services Overlay */}
        {!googleLoading && googleClientId && (
          <div
            ref={googleBtnRef}
            className="absolute inset-0 opacity-[0.001] overflow-hidden cursor-pointer flex items-center justify-center pointer-events-auto"
            style={{ zIndex: 10 }}
            title="Sign in with Google"
          />
        )}
      </div>

      {/* Navigation Footer with Link to Sign Up */}
      <p className="mt-3 text-center text-xs text-slate-500">
        Don't have an account?{' '}
        <button 
          type="button"
          onClick={onSwitchToRegister}
          className="font-bold text-[#4F46E5] hover:text-indigo-800 transition-colors cursor-pointer"
        >
          Create Account
        </button>
      </p>
    </div>
  );
}
