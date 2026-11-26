import React, { useState, useEffect, useRef } from 'react';
import { User, Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import TermsModal from './TermsModal';
import api from '../../api';

export default function RegisterForm({ onRegisterSuccess, onSwitchToLogin, isTransitioning = false }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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
          text: 'signup_with',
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
        if (onRegisterSuccess) {
          onRegisterSuccess(res.data.user);
        } else {
          window.location.href = res.data.redirect_url || '/app';
        }
      } else {
        setErrorMsg(res.data.error || 'Google sign-up failed. Please try again.');
      }
    } catch (err) {
      const serverErr = err.response?.data?.error || 'Google authentication encountered an issue.';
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

  // Terms Modal State
  const [termsModalOpen, setTermsModalOpen] = useState(false);
  const [termsModalTab, setTermsModalTab] = useState('terms');

  // Password strength calculation
  function calculateStrength(pwd) {
    if (!pwd) return { score: 0, label: '', color: 'bg-slate-200' };
    let score = 0;
    if (pwd.length >= 8) score += 1;
    if (/[A-Z]/.test(pwd) || /[a-z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

    if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-rose-500' };
    if (score <= 3) return { score: 2, label: 'Medium', color: 'bg-amber-500' };
    return { score: 3, label: 'Strong', color: 'bg-emerald-500' };
  }

  const strength = calculateStrength(password);
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;

  async function handleSubmit(e) {
    e.preventDefault();
    if (isTransitioning || loading) return;
    setErrorMsg('');

    if (!fullName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid university or personal email address.');
      return;
    }
    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please re-enter your confirm password.');
      return;
    }
    if (!agreeTerms) {
      setErrorMsg('Please accept the Terms of Service and Privacy Policy to continue.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/register/', {
        name: fullName.trim(),
        email: email.trim().toLowerCase(),
        password: password,
        confirm_password: confirmPassword
      });

      if (res.data.success) {
        if (onRegisterSuccess) {
          onRegisterSuccess(res.data.user);
        } else {
          window.location.href = res.data.redirect_url || '/app';
        }
      } else {
        setErrorMsg(res.data.error || 'Registration failed. Please check your details.');
      }
    } catch (err) {
      const serverErr = err.response?.data?.error || 'Registration failed. Please try again.';
      setErrorMsg(serverErr);
    } finally {
      setLoading(false);
    }
  }

  function openTerms(tab) {
    setTermsModalTab(tab);
    setTermsModalOpen(true);
  }

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-2.5 text-left">
        <h2 className="text-lg sm:text-xl font-black text-[#0F172A] tracking-tight">
          Create Your Account
        </h2>
        <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
          Start your smarter learning journey with StudyAI.
        </p>
      </div>

      {/* Error Alert with Smooth Fade In */}
      {errorMsg && (
        <div className="mb-2 p-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] flex items-start gap-1.5 animate-fadeIn transition-all">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span className="leading-tight font-medium">{errorMsg}</span>
        </div>
      )}

      {/* Form with 40px Inputs & Tight, Crisp Spacing */}
      <form onSubmit={handleSubmit} className="space-y-2">
        
        {/* Full Name */}
        <div className="group">
          <label className="block text-[11px] font-semibold text-slate-700 mb-0.5 text-left tracking-tight">
            Full Name
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#4F46E5] transition-colors">
              <User className="w-3.5 h-3.5" />
            </div>
            <input 
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your full name"
              autoComplete="name"
              style={{ paddingLeft: '36px', backgroundColor: '#ffffff', color: '#0f172a', colorScheme: 'light' }}
              className="w-full h-[39px] pr-3 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-[#4F46E5] focus:ring-3 focus:ring-indigo-500/15 hover:border-slate-300 transition-all shadow-2xs"
            />
          </div>
        </div>

        {/* Email Address */}
        <div className="group">
          <label className="block text-[11px] font-semibold text-slate-700 mb-0.5 text-left tracking-tight">
            Email Address
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#4F46E5] transition-colors">
              <Mail className="w-3.5 h-3.5" />
            </div>
            <input 
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              autoComplete="email"
              style={{ paddingLeft: '36px', backgroundColor: '#ffffff', color: '#0f172a', colorScheme: 'light' }}
              className="w-full h-[39px] pr-3 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-[#4F46E5] focus:ring-3 focus:ring-indigo-500/15 hover:border-slate-300 transition-all shadow-2xs"
            />
          </div>
        </div>

        {/* Password with Strength Indicator */}
        <div className="group">
          <div className="flex items-center justify-between mb-0.5">
            <label className="text-[11px] font-semibold text-slate-700 tracking-tight">
              Password
            </label>
            {password ? (
              <span className={`text-[10px] font-bold transition-colors ${
                strength.label === 'Strong' ? 'text-emerald-600' :
                strength.label === 'Medium' ? 'text-amber-600' : 'text-rose-600'
              }`}>
                Strength: {strength.label}
              </span>
            ) : (
              <span className="text-[10px] text-slate-400 font-medium">
                Min. 8 characters
              </span>
            )}
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#4F46E5] transition-colors">
              <Lock className="w-3.5 h-3.5" />
            </div>
            <input 
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              autoComplete="new-password"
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

          {/* Micro Animated Strength Bar */}
          {password && (
            <div className="mt-1 flex gap-1 h-0.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div className={`h-full transition-all duration-300 ${strength.score >= 1 ? strength.color : 'bg-transparent'} w-1/3`} />
              <div className={`h-full transition-all duration-300 ${strength.score >= 2 ? strength.color : 'bg-transparent'} w-1/3`} />
              <div className={`h-full transition-all duration-300 ${strength.score >= 3 ? strength.color : 'bg-transparent'} w-1/3`} />
            </div>
          )}
        </div>

        {/* Confirm Password */}
        <div className="group">
          <label className="block text-[11px] font-semibold text-slate-700 mb-0.5 text-left tracking-tight">
            Confirm Password
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#4F46E5] transition-colors">
              <Lock className="w-3.5 h-3.5" />
            </div>
            <input 
              type={showConfirmPassword ? 'text' : 'password'}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm your password"
              autoComplete="new-password"
              style={{ paddingLeft: '36px', paddingRight: '36px', backgroundColor: '#ffffff', color: '#0f172a', colorScheme: 'light' }}
              className={`w-full h-[39px] bg-white border rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-3 transition-all shadow-2xs ${
                confirmPassword.length > 0 
                  ? (passwordsMatch 
                      ? 'border-emerald-300 focus:border-emerald-500 focus:ring-emerald-500/15' 
                      : 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/15')
                  : 'border-slate-200 focus:border-[#4F46E5] focus:ring-indigo-500/15 hover:border-slate-300'
              }`}
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center gap-1.5">
              {confirmPassword.length > 0 && (
                passwordsMatch ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" title="Passwords match" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 text-rose-500" title="Passwords do not match" />
                )
              )}
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                title={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Terms and Privacy Policy Acceptance */}
        <div className="pt-0.5">
          <label className="flex items-start gap-2 cursor-pointer select-none text-[11px] text-slate-600 leading-snug">
            <input 
              type="checkbox"
              required
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              className="w-3.5 h-3.5 mt-0.5 rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5] cursor-pointer accent-[#4F46E5] transition-colors shrink-0"
            />
            <span>
              I agree to StudyAI's{' '}
              <button 
                type="button"
                onClick={() => openTerms('terms')}
                className="font-bold text-[#4F46E5] hover:underline cursor-pointer inline transition-colors"
              >
                Terms of Service
              </button>{' '}
              and{' '}
              <button 
                type="button"
                onClick={() => openTerms('privacy')}
                className="font-bold text-[#4F46E5] hover:underline cursor-pointer inline transition-colors"
              >
                Privacy Policy
              </button>.
            </span>
          </label>
        </div>

        {/* Primary Submit Button */}
        <button
          type="submit"
          disabled={loading || googleLoading || isTransitioning}
          className="w-full h-[40px] bg-gradient-to-r from-[#4F46E5] via-indigo-600 to-[#7C3AED] hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md shadow-indigo-500/20 hover:shadow-lg hover:shadow-indigo-500/30 flex items-center justify-center gap-2 transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Creating your account...</span>
            </>
          ) : (
            <>
              <span>Create Account</span>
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
              <span>Continue with Google</span>
            </>
          )}
        </button>

        {/* Transparent Google Identity Services Overlay */}
        {!googleLoading && googleClientId && (
          <div
            ref={googleBtnRef}
            className="absolute inset-0 opacity-[0.001] overflow-hidden cursor-pointer flex items-center justify-center pointer-events-auto"
            style={{ zIndex: 10 }}
            title="Continue with Google"
          />
        )}
      </div>

      {/* Navigation Footer with 3D Turn-Around Card Flip Link to Sign In */}
      <p className="mt-2 text-center text-xs text-slate-500">
        Already have an account?{' '}
        <button 
          type="button"
          onClick={onSwitchToLogin}
          className="font-bold text-[#4F46E5] hover:text-indigo-800 transition-colors cursor-pointer"
        >
          Sign In
        </button>
      </p>

      {/* Terms and Privacy Modal */}
      <TermsModal 
        isOpen={termsModalOpen} 
        onClose={() => setTermsModalOpen(false)} 
        initialTab={termsModalTab} 
      />
    </div>
  );
}
