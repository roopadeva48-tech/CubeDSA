import { FormEvent, useMemo, useState } from 'react';
import { Check, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { AuthSession, authService } from '../../services/authService';
import { AuthLayout } from './AuthLayout';
import { GoogleAuthModal } from './GoogleAuthModal';

interface SignUpPageProps {
  onSuccess: (session: AuthSession) => void;
  onSwitchToSignIn: () => void;
  onBackToVisualizer: () => void;
}

export function SignUpPage({
  onSuccess,
  onSwitchToSignIn,
  onBackToVisualizer,
}: SignUpPageProps) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleOpen, setGoogleOpen] = useState(false);

  const passwordRules = useMemo(
    () => [
      { label: '8+ chars', met: password.length >= 8 },
      { label: 'Letter', met: /[a-zA-Z]/.test(password) },
      {
        label: 'Number/symbol',
        met: /[\d!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password),
      },
    ],
    [password]
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanUser = username.trim();
    const cleanEmail = email.trim();

    if (!/^[a-zA-Z0-9_.-]{3,24}$/.test(cleanUser)) {
      setError(
        'Username must be 3–24 characters (letters, numbers, _, ., or -).'
      );
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const session = await authService.signUp(
        { username: cleanUser, email: cleanEmail, password },
        true
      );
      onSuccess(session);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to create account. Please try again.'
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
        true
      );
      setGoogleOpen(false);
      onSuccess(session);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      mode="signup"
      heading="Create account"
      subtitle="Join CubeDSA to explore algorithms in 3D"
      onSwitchMode={(next) => {
        if (next === 'signin') onSwitchToSignIn();
      }}
      onBackToVisualizer={onBackToVisualizer}
      onGoogleClick={() => setGoogleOpen(true)}
      googleDisabled={submitting}
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* Username Row */}
        <div className="border-b border-[#8C7D6D]/25 pb-2.5 focus-within:border-[#EAE0CE]/65 transition-colors">
          <label
            htmlFor="signup-username"
            className="block text-[11px] font-medium text-[#B5A798]"
          >
            Username
          </label>
          <div className="mt-1 flex items-center justify-between gap-2">
            <input
              id="signup-username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="sophia_black"
              className="w-full bg-transparent text-sm text-[#F2EAE0] placeholder:text-[#7A6B63] focus:outline-none"
            />
            <User className="h-4 w-4 shrink-0 text-[#B5A798]" />
          </div>
        </div>

        {/* Email Row */}
        <div className="border-b border-[#8C7D6D]/25 pb-2.5 focus-within:border-[#EAE0CE]/65 transition-colors">
          <label
            htmlFor="signup-email"
            className="block text-[11px] font-medium text-[#B5A798]"
          >
            Email
          </label>
          <div className="mt-1 flex items-center justify-between gap-2">
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              required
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
            htmlFor="signup-password"
            className="block text-[11px] font-medium text-[#B5A798]"
          >
            Password
          </label>
          <div className="mt-1 flex items-center justify-between gap-2">
            <input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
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

        {/* Subtle Password Rules */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5">
          {passwordRules.map((rule) => (
            <div
              key={rule.label}
              className={`flex items-center gap-1 text-[11px] transition-colors ${
                rule.met ? 'text-[#EAE0CE]' : 'text-[#8C7D6D]'
              }`}
            >
              <Check
                className={`h-3 w-3 shrink-0 ${
                  rule.met ? 'opacity-100' : 'opacity-35'
                }`}
              />
              <span>{rule.label}</span>
            </div>
          ))}
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose-300/30 bg-rose-950/50 px-3.5 py-2.5 text-xs text-rose-100"
          >
            {error}
          </div>
        )}

        {/* Cream-to-Taupe Pill CTA */}
        <button
          type="submit"
          disabled={submitting}
          className="mt-2 h-12 w-full rounded-full bg-gradient-to-r from-[#F4EDE1] via-[#E6DAC6] to-[#B7A693] text-sm font-semibold text-[#231014] shadow-[0_10px_28px_rgba(12,4,6,0.45)] hover:brightness-105 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAE0CE]"
        >
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <GoogleAuthModal
        open={googleOpen}
        mode="signup"
        loading={submitting}
        onClose={() => setGoogleOpen(false)}
        onConfirm={handleGoogleConfirm}
      />
    </AuthLayout>
  );
}
