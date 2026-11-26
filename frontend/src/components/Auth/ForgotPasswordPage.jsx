import React, { useState } from 'react';
import { Mail, ArrowRight, AlertCircle, CheckCircle2, Loader2, ArrowLeft, KeyRound } from 'lucide-react';
import AuthLayout from './AuthLayout';
import api from '../../api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successInfo, setSuccessInfo] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    setSuccessInfo(null);

    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid registered email address.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password/', {
        email: email.trim().toLowerCase()
      });

      if (res.data.success) {
        setSuccessInfo({
          message: res.data.message || 'Password reset link sent! Please check your email.',
          devResetUrl: res.data.dev_reset_url
        });
      } else {
        setErrorMsg(res.data.error || 'Unable to process password reset request.');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Something went wrong. Please check your email and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout activePage="forgot-password">
      {/* Header */}
      <div className="mb-4 text-left">
        <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 text-[#4F46E5] flex items-center justify-center mb-2.5 shadow-2xs">
          <KeyRound className="w-4.5 h-4.5" />
        </div>
        <h2 className="text-xl sm:text-[24px] font-black text-[#0F172A] tracking-tight">
          Reset Password
        </h2>
        <p className="text-xs sm:text-[13px] text-slate-500 mt-0.5">
          Enter your registered email and we'll send recovery instructions.
        </p>
      </div>

      {/* Success Notification */}
      {successInfo ? (
        <div className="space-y-3.5 animate-fadeIn text-left">
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs space-y-2">
            <div className="flex items-center gap-2 font-bold text-xs sm:text-sm text-emerald-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Recovery Link Dispatched</span>
            </div>
            <p className="leading-relaxed">
              {successInfo.message}
            </p>
            {successInfo.devResetUrl && (
              <div className="mt-2.5 pt-2.5 border-t border-emerald-200">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block mb-1">
                  Developer Direct Link:
                </span>
                <a 
                  href={successInfo.devResetUrl}
                  className="font-mono text-[11px] underline text-[#4F46E5] break-all font-bold"
                >
                  Click here to set your new password directly &rarr;
                </a>
              </div>
            )}
          </div>

          <a
            href="/login"
            className="w-full h-[46px] bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Sign In</span>
          </a>
        </div>
      ) : (
        /* Form */
        <form onSubmit={handleSubmit} className="space-y-3.5">
          
          {/* Error Alert */}
          {errorMsg && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2 animate-fadeIn">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="leading-tight font-medium">{errorMsg}</span>
            </div>
          )}

          {/* Email input */}
          <div className="group">
            <label className="block text-xs font-semibold text-slate-700 mb-1 text-left tracking-tight">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#4F46E5] transition-colors">
                <Mail className="w-4 h-4" />
              </div>
              <input 
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your registered email"
                autoComplete="email"
                style={{ paddingLeft: '44px' }}
                className="w-full h-[46px] pr-4 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-[#4F46E5] focus:ring-4 focus:ring-indigo-500/15 hover:border-slate-300 transition-all shadow-2xs"
              />
            </div>
          </div>

          {/* Primary Action Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-[46px] bg-gradient-to-r from-[#4F46E5] via-indigo-600 to-[#7C3AED] hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl text-sm font-bold shadow-md shadow-indigo-500/20 hover:shadow-lg hover:shadow-indigo-500/30 flex items-center justify-center gap-2 transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Sending Instructions...</span>
              </>
            ) : (
              <>
                <span>Send Reset Link</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {/* Back to Login */}
          <div className="text-center pt-1">
            <a 
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </a>
          </div>

        </form>
      )}
    </AuthLayout>
  );
}