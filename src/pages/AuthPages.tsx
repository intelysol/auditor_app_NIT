import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/mockData';
import { authService } from '../services/api';
import { BrandMark, SafeImage } from '../components/ui';

export const SplashScreen: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useApp();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (user) {
        navigate(user.role === 'auditor' ? '/auditor' : '/institute', { replace: true });
      } else {
        navigate('/login', { replace: true });
      }
    }, 1500);
    return () => clearTimeout(timer);
  }, [navigate, user]);

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center bg-[#071930] text-white overflow-hidden px-6">
      <div className="absolute inset-0">
        <SafeImage src={ASSETS.heroBridge} alt="Maritime bridge simulator" className="w-full h-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#071930]/80 via-[#0B2545]/85 to-[#071930]" />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center max-w-sm animate-fade-in">
        <BrandMark inverted size="lg" />
        <p className="mt-4 text-sm text-slate-200 leading-relaxed">
          Marine Training Institute Audit &amp; Accreditation System
        </p>
        <div className="mt-8 w-44 h-1 rounded-full bg-white/15 overflow-hidden">
          <div className="h-full w-2/3 rounded-full bg-[#22D3EE]" />
        </div>
        <button
          type="button"
          onClick={() => navigate(user ? (user.role === 'auditor' ? '/auditor' : '/institute') : '/login', { replace: true })}
          className="mt-6 min-h-[44px] px-5 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-semibold text-white transition-colors"
        >
          Continue
        </button>
      </div>
    </div>
  );
};

export const LoginPage: React.FC = () => {
  const { login, switchRole } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('auditor@mtiaas.demo');
  const [password, setPassword] = useState('Demo@123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Enter both email and password.');
      return;
    }
    setLoading(true);
    try {
      const authed = await login(email, password);
      navigate(authed.role === 'auditor' ? '/auditor' : '/institute', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const quickDemo = async (role: 'auditor' | 'institute') => {
    setError(null);
    setLoading(true);
    try {
      await switchRole(role);
      navigate(role === 'auditor' ? '/auditor' : '/institute', { replace: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] grid lg:grid-cols-12 items-stretch">
      {/* Atmospheric maritime visual panel */}
      <div className="relative lg:col-span-6 xl:col-span-7 min-h-[220px] lg:min-h-screen bg-[#0B2545] overflow-hidden flex flex-col justify-between p-6 lg:p-12">
        <div className="absolute inset-0">
          <SafeImage
            src={ASSETS.heroBridge}
            alt="Marine bridge simulator overlooking harbor"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071930]/95 via-[#0B2545]/75 to-[#0B2545]/50" />
        </div>

        <div className="relative z-10">
          <BrandMark inverted />
        </div>

        <div className="relative z-10 max-w-lg mt-8 lg:mt-0">
          <h1 className="text-2xl lg:text-4xl font-bold text-white tracking-tight leading-tight">
            Marine Training Institute Audit &amp; Accreditation
          </h1>
          <p className="text-sm lg:text-base text-slate-200 mt-3 leading-relaxed">
            Conduct field checklist inspections, capture verified evidence, manage institute submissions, and track corrective action closure from one mobile workspace.
          </p>
          <p className="hidden lg:block mt-6 text-xs text-slate-300">
            Interactive UI prototype · Local mock data · Designed for future MTIAAS Laravel API integration
          </p>
        </div>
      </div>

      {/* Form Panel */}
      <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-center px-5 py-8 lg:px-12">
        <div className="w-full max-w-md mx-auto">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-[#0B2545]">Sign in to MTIAAS</h2>
            <p className="text-sm text-slate-500 mt-1">
              Use one of the prototype demo accounts below or enter credentials.
            </p>
          </div>

          {/* Demo Role Selection */}
          <div className="grid sm:grid-cols-2 gap-3 mb-6">
            <button
              type="button"
              disabled={loading}
              onClick={() => quickDemo('auditor')}
              className="min-h-[82px] text-left p-3.5 rounded-2xl bg-white border border-[#DCE2EA] hover:border-[#0E7490] active:scale-[0.99] transition-all flex flex-col justify-between"
            >
              <div className="flex items-center justify-between w-full">
                <ShieldCheck size={19} className="text-[#0E7490]" />
                <ArrowRight size={15} className="text-slate-400" />
              </div>
              <div className="mt-2">
                <p className="text-sm font-bold text-[#0B2545]">Auditor Demo</p>
                <p className="text-[11px] font-mono text-slate-500 truncate">auditor@mtiaas.demo</p>
              </div>
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => quickDemo('institute')}
              className="min-h-[82px] text-left p-3.5 rounded-2xl bg-white border border-[#DCE2EA] hover:border-[#0E7490] active:scale-[0.99] transition-all flex flex-col justify-between"
            >
              <div className="flex items-center justify-between w-full">
                <Building2 size={19} className="text-[#0B2545]" />
                <ArrowRight size={15} className="text-slate-400" />
              </div>
              <div className="mt-2">
                <p className="text-sm font-bold text-[#0B2545]">Institute Demo</p>
                <p className="text-[11px] font-mono text-slate-500 truncate">institute@mtiaas.demo</p>
              </div>
            </button>
          </div>

          <div className="bg-white border border-[#DCE2EA] rounded-2xl p-5">
            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block">
                <span className="text-xs font-semibold text-[#0B2545]">Email address</span>
                <div className="relative mt-1.5">
                  <Mail size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="auditor@mtiaas.demo"
                    className="w-full min-h-[46px] pl-10 pr-3.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] focus:border-[#0E7490]"
                  />
                </div>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[#0B2545]">Password</span>
                <div className="relative mt-1.5">
                  <Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Demo@123"
                    className="w-full min-h-[46px] pl-10 pr-11 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] focus:border-[#0E7490]"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-slate-500 hover:text-[#0B2545]"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </label>

              {error && (
                <div role="alert" className="rounded-xl bg-red-50 border border-red-200 px-3 py-2.5 text-xs text-red-800">
                  {error}
                </div>
              )}

              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">
                  Demo password: <span className="font-mono text-[#0B2545]">Demo@123</span>
                </span>
                <Link to="/forgot-password" className="font-semibold text-[#0E7490] hover:underline whitespace-nowrap">
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] rounded-xl bg-[#0B2545] hover:bg-[#13315C] text-white text-sm font-semibold transition-colors disabled:opacity-60"
              >
                {loading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>
          </div>

          <p className="mt-4 text-xs text-slate-500 text-center leading-relaxed">
            Prototype-only demo credentials. Not connected to live production accounts or Laravel backend.
          </p>
        </div>
      </div>
    </div>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('auditor@mtiaas.demo');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const res = await authService.requestPasswordReset(email);
      setMessage(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send reset request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col justify-center px-5 py-10">
      <div className="w-full max-w-md mx-auto">
        <Link to="/login" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E7490] mb-6 min-h-[40px]">
          <ArrowLeft size={17} />
          Back to sign in
        </Link>

        <div className="bg-white border border-[#DCE2EA] rounded-2xl p-6">
          <BrandMark size="sm" />
          <h1 className="text-xl font-bold text-[#0B2545] mt-4">Forgot password</h1>
          <p className="text-sm text-slate-500 mt-1">
            Enter your registered email address to simulate sending a password reset link.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <label className="block">
              <span className="text-xs font-semibold text-[#0B2545]">Email address</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1.5 w-full min-h-[46px] px-3.5 rounded-xl border border-[#CBD5E1] text-sm"
              />
            </label>

            {error && <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-800">{error}</div>}
            {message && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-3 text-xs text-emerald-900 space-y-2">
                <p>{message}</p>
                <Link to="/reset-password" className="inline-flex items-center gap-1 font-semibold underline">
                  Open Password Reset Screen
                  <ArrowRight size={13} />
                </Link>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] rounded-xl bg-[#0B2545] text-white text-sm font-semibold hover:bg-[#13315C] disabled:opacity-60"
            >
              {loading ? 'Sending…' : 'Send Reset Link'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export const ResetPasswordPage: React.FC = () => {
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (newPass.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (newPass !== confirmPass) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await authService.resetPassword(newPass);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col justify-center px-5 py-10">
      <div className="w-full max-w-md mx-auto">
        <div className="bg-white border border-[#DCE2EA] rounded-2xl p-6">
          <BrandMark size="sm" />
          <h1 className="text-xl font-bold text-[#0B2545] mt-4">Reset password</h1>
          <p className="text-sm text-slate-500 mt-1">
            Prototype simulation — no live account password is modified.
          </p>

          {success ? (
            <div className="mt-6 text-center space-y-4">
              <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-700 mx-auto flex items-center justify-center">
                <CheckCircle2 size={24} />
              </div>
              <p className="text-sm font-medium text-[#0B2545]">
                Password reset simulated successfully.
              </p>
              <Link
                to="/login"
                className="w-full min-h-[48px] rounded-xl bg-[#0B2545] text-white text-sm font-semibold flex items-center justify-center"
              >
                Return to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <label className="block">
                <span className="text-xs font-semibold text-[#0B2545]">New password</span>
                <input
                  type="password"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="mt-1.5 w-full min-h-[46px] px-3.5 rounded-xl border border-[#CBD5E1] text-sm"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-[#0B2545]">Confirm new password</span>
                <input
                  type="password"
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  placeholder="Re-enter password"
                  className="mt-1.5 w-full min-h-[46px] px-3.5 rounded-xl border border-[#CBD5E1] text-sm"
                />
              </label>
              {error && <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-800">{error}</div>}
              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] rounded-xl bg-[#0B2545] text-white text-sm font-semibold hover:bg-[#13315C] disabled:opacity-60"
              >
                {loading ? 'Updating…' : 'Update Password'}
              </button>
              <Link to="/login" className="block text-center text-xs font-semibold text-slate-500 hover:text-[#0B2545]">
                Cancel and return to sign in
              </Link>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
