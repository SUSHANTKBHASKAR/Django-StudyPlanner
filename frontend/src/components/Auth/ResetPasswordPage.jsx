import React, { useState } from 'react';
import { Lock, Eye, EyeOff, ArrowRight, AlertCircle, CheckCircle2, Loader2, KeyRound } from 'lucide-react';
import AuthLayout from './AuthLayout';
import api from '../../api';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [success, setSuccess] = useState(false);

  // Parse uid and token from query parameters
  const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();
  const uid = params.get('uid') || '';
  const token = params.get('token') || '';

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
    setErrorMsg('');

    if (!uid || !token) {
      setErrorMsg('Invalid or missing password reset link. Please request a new link from the forgot password page.');
      return;
    }
    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please re-enter.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/reset-password/', {
        uid: uid,
        token: token,
        password: password,
        confirm_password: confirmPassword
      });

      if (res.data.success) {
        setSuccess(true);
      } else {
        setErrorMsg(res.data.error || 'Failed to reset password. The link may have expired.');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Password reset link is invalid or expired. Please request a new one.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout activePage="reset-password">
      {/* Header */}
      <div className="mb-4 text-left">
        <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 text-[#4F46E5] flex items-center justify-center mb-2.5 shadow-2xs">
          <KeyRound className="w-4.5 h-4.5" />
        </div>
        <h2 className="text-xl sm:text-[24px] font-black text-[#0F172A] tracking-tight">
          Set New Password
        </h2>
        <p className="text-xs sm:text-[13px] text-slate-500 mt-0.5">
          Create a secure, memorable password for your account.
        </p>
      </div>

      {success ? (
        <div className="space-y-3.5 animate-fadeIn text-left">
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs space-y-2">
            <div className="flex items-center gap-2 font-bold text-xs sm:text-sm text-emerald-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Password Reset Complete!</span>
            </div>
            <p className="leading-relaxed">
              Your password has been successfully updated. You can now sign in with your new credentials.
            </p>
          </div>

          <a
            href="/login"
            className="w-full h-[46px] bg-gradient-to-r from-[#4F46E5] via-indigo-600 to-[#7C3AED] hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl text-sm font-bold shadow-md shadow-indigo-500/20 hover:shadow-lg hover:shadow-indigo-500/30 flex items-center justify-center gap-2 transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] cursor-pointer"
          >
            <span>Proceed to Sign In</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          
          {/* Missing Token Warning */}
          {(!uid || !token) && (
            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>No reset token detected in URL. Please click the full link sent to your email.</span>
            </div>
          )}

          {/* Error Alert */}
          {errorMsg && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2 animate-fadeIn">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="leading-tight font-medium">{errorMsg}</span>
            </div>
          )}

          {/* New Password */}
          <div className="group">
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-slate-700 tracking-tight">
                New Password
              </label>
              {password && (
                <span className={`text-[10px] font-bold ${
                  strength.label === 'Strong' ? 'text-emerald-600' :
                  strength.label === 'Medium' ? 'text-amber-600' : 'text-rose-600'
                }`}>
                  Strength: {strength.label}
                </span>
              )}
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#4F46E5] transition-colors">
                <Lock className="w-4 h-4" />
              </div>
              <input 
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter new password"
                autoComplete="new-password"
                style={{ paddingLeft: '44px', paddingRight: '44px' }}
                className="w-full h-[46px] bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-[#4F46E5] focus:ring-4 focus:ring-indigo-500/15 hover:border-slate-300 transition-all shadow-2xs"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Micro Strength Bar */}
            {password && (
              <div className="mt-1.5 flex gap-1 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className={`h-full transition-all duration-300 ${strength.score >= 1 ? strength.color : 'bg-transparent'} w-1/3`} />
                <div className={`h-full transition-all duration-300 ${strength.score >= 2 ? strength.color : 'bg-transparent'} w-1/3`} />
                <div className={`h-full transition-all duration-300 ${strength.score >= 3 ? strength.color : 'bg-transparent'} w-1/3`} />
              </div>
            )}
          </div>

          {/* Confirm New Password */}
          <div className="group">
            <label className="block text-xs font-semibold text-slate-700 mb-1 text-left tracking-tight">
              Confirm New Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#4F46E5] transition-colors">
                <Lock className="w-4 h-4" />
              </div>
              <input 
                type={showConfirmPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your new password"
                autoComplete="new-password"
                style={{ paddingLeft: '44px', paddingRight: '44px' }}
                className="w-full h-[46px] bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-[#4F46E5] focus:ring-4 focus:ring-indigo-500/15 hover:border-slate-300 transition-all shadow-2xs"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                title={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {confirmPassword && (
              <p className={`text-[11px] mt-1 flex items-center gap-1 font-semibold transition-colors ${passwordsMatch ? 'text-emerald-600' : 'text-rose-500'}`}>
                {passwordsMatch ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Passwords match</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Passwords do not match</span>
                  </>
                )}
              </p>
            )}
          </div>

          {/* Reset Action Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-[46px] bg-gradient-to-r from-[#4F46E5] via-indigo-600 to-[#7C3AED] hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl text-sm font-bold shadow-md shadow-indigo-500/20 hover:shadow-lg hover:shadow-indigo-500/30 flex items-center justify-center gap-2 transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Updating Password...</span>
              </>
            ) : (
              <>
                <span>Save New Password</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {/* Back to Login */}
          <div className="text-center pt-1">
            <a 
              href="/login"
              className="text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
            >
              Cancel and Return to Sign In
            </a>
          </div>

        </form>
      )}
    </AuthLayout>
  );
}