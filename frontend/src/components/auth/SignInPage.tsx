import { FormEvent, useState } from 'react';
import { Check, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { AuthSession, authService } from '../../services/authService';
import { AuthLayout } from './AuthLayout';
import { GoogleAuthModal } from './GoogleAuthModal';

interface SignInPageProps {
  onSuccess: (session: AuthSession) => void;
  onSwitchToSignUp: () => void;
  onBackToVisualizer: () => void;
}

export function SignInPage({
  onSuccess,
  onSwitchToSignUp,
  onBackToVisualizer,
}: SignInPageProps) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleOpen, setGoogleOpen] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setInfoMsg(null);
    const identifier = email.trim() || username.trim();

    if (!identifier) {
      setError('Please enter your username or email.');
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const session = await authService.signIn(
        { identifier, password },
        rememberMe
      );
      onSuccess(session);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to sign in. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleConfirm = async (googleEmail: string, googleUsername: string) => {
    setSubmitting(true);
    try {
      const session = await authService.continueWithGoogle(
        { email: googleEmail, username: googleUsername },
        rememberMe
      );
      setGoogleOpen(false);
      onSuccess(session);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      mode="signin"
      heading="Welcome"
      subtitle="Sign in to continue to your CubeDSA workspace"
      onSwitchMode={(next) => {
        if (next === 'signup') onSwitchToSignUp();
      }}
      onBackToVisualizer={onBackToVisualizer}
      onGoogleClick={() => setGoogleOpen(true)}
      googleDisabled={submitting}
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* Username Row */}
        <div className="border-b border-[#8C7D6D]/25 pb-2.5 focus-within:border-[#EAE0CE]/65 transition-colors">
          <label
            htmlFor="signin-username"
            className="block text-[11px] font-medium text-[#B5A798]"
          >
            Username
          </label>
          <div className="mt-1 flex items-center justify-between gap-2">
            <input
              id="signin-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="alex_chen"
              className="w-full bg-transparent text-sm text-[#F2EAE0] placeholder:text-[#7A6B63] focus:outline-none"
            />
            <User className="h-4 w-4 shrink-0 text-[#B5A798]" />
          </div>
        </div>

        {/* Email Row */}
        <div className="border-b border-[#8C7D6D]/25 pb-2.5 focus-within:border-[#EAE0CE]/65 transition-colors">
          <label
            htmlFor="signin-email"
            className="block text-[11px] font-medium text-[#B5A798]"
          >
            Email
          </label>
          <div className="mt-1 flex items-center justify-between gap-2">
            <input
              id="signin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="sophia.black@gmail.com"
              className="w-full bg-transparent text-sm text-[#F2EAE0] placeholder:text-[#7A6B63] focus:outline-none"
            />
            <Mail className="h-4 w-4 shrink-0 text-[#B5A798]" />
          </div>
        </div>

        {/* Password Row */}
        <div className="border-b border-[#8C7D6D]/25 pb-2.5 focus-within:border-[#EAE0CE]/65 transition-colors">
          <label
            htmlFor="signin-password"
            className="block text-[11px] font-medium text-[#B5A798]"
          >
            Password
          </label>
          <div className="mt-1 flex items-center justify-between gap-2">
            <input
              id="signin-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full bg-transparent text-sm text-[#F2EAE0] placeholder:text-[#7A6B63] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="rounded p-0.5 text-[#B5A798] hover:text-[#EAE0CE] transition-colors cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Remember Me + Forgot Password */}
        <div className="flex items-center justify-between pt-1 text-xs">
          <button
            type="button"
            role="checkbox"
            aria-checked={rememberMe}
            onClick={() => setRememberMe((r) => !r)}
            className="inline-flex items-center gap-2 text-[#B5A798] hover:text-[#F2EAE0] transition-colors cursor-pointer"
          >
            <span
              className={`flex h-4 w-4 items-center justify-center rounded-[5px] border transition-colors ${
                rememberMe
                  ? 'border-[#EAE0CE] bg-[#EAE0CE] text-[#2A1318]'
                  : 'border-[#8C7D6D]/50 bg-transparent text-transparent'
              }`}
            >
              <Check className="h-3 w-3 stroke-[3]" />
            </span>
            <span>Remember me</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setError(null);
              setInfoMsg(
                'Use your registered username or email, or continue with Google.'
              );
            }}
            className="font-medium text-[#D6C4AE] hover:text-[#EAE0CE] transition-colors cursor-pointer"
          >
            Forgot password?
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose-300/30 bg-rose-950/50 px-3.5 py-2.5 text-xs text-rose-100"
          >
            {error}
          </div>
        )}

        {infoMsg && (
          <div className="rounded-xl border border-[#8C7D6D]/35 bg-[#381B21]/80 px-3.5 py-2.5 text-xs text-[#EAE0CE]">
            {infoMsg}
          </div>
        )}

        {/* Cream-to-Taupe Pill CTA */}
        <button
          type="submit"
          disabled={submitting}
          className="mt-2 h-12 w-full rounded-full bg-gradient-to-r from-[#F4EDE1] via-[#E6DAC6] to-[#B7A693] text-sm font-semibold text-[#231014] shadow-[0_10px_28px_rgba(12,4,6,0.45)] hover:brightness-105 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAE0CE]"
        >
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <GoogleAuthModal
        open={googleOpen}
        mode="signin"
        loading={submitting}
        onClose={() => setGoogleOpen(false)}
        onConfirm={handleGoogleConfirm}
      />
    </AuthLayout>
  );
}
