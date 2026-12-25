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
      { label: 'At least 8 characters', met: password.length >= 8 },
      { label: 'Contains a letter', met: /[a-zA-Z]/.test(password) },
      {
        label: 'Contains a number or symbol',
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
      title="Create your account"
      subtitle="Set up your CubeDSA profile to save progress and personalize your lab."
      onSwitchMode={(next) => {
        if (next === 'signin') onSwitchToSignIn();
      }}
      onBackToVisualizer={onBackToVisualizer}
      onGoogleClick={() => setGoogleOpen(true)}
      googleDisabled={submitting}
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="signup-username"
            className="block text-xs font-medium text-slate-300 mb-1.5"
          >
            Username
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              id="signup-username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="alex_chen"
              className="w-full rounded-xl border border-white/12 bg-slate-950/75 py-2.5 pl-10 pr-3.5 text-sm text-white placeholder:text-slate-500 focus:border-[#A16EE8] focus:outline-none focus:ring-2 focus:ring-[#A16EE8]/30"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="signup-email"
            className="block text-xs font-medium text-slate-300 mb-1.5"
          >
            Email ID
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-white/12 bg-slate-950/75 py-2.5 pl-10 pr-3.5 text-sm text-white placeholder:text-slate-500 focus:border-[#A16EE8] focus:outline-none focus:ring-2 focus:ring-[#A16EE8]/30"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="signup-password"
            className="block text-xs font-medium text-slate-300 mb-1.5"
          >
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              className="w-full rounded-xl border border-white/12 bg-slate-950/75 py-2.5 pl-10 pr-10 text-sm text-white placeholder:text-slate-500 focus:border-[#A16EE8] focus:outline-none focus:ring-2 focus:ring-[#A16EE8]/30"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>

          <div className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-3">
            {passwordRules.map((rule) => (
              <div
                key={rule.label}
                className={`flex items-center gap-1.5 text-[11px] ${
                  rule.met ? 'text-emerald-300' : 'text-slate-500'
                }`}
              >
                <Check
                  className={`h-3 w-3 shrink-0 ${
                    rule.met ? 'opacity-100' : 'opacity-30'
                  }`}
                />
                <span className="truncate">{rule.label}</span>
              </div>
            ))}
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose-500/35 bg-rose-500/12 px-3.5 py-2.5 text-xs text-rose-200"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-[#A16EE8] py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-[#A16EE8]/20 hover:bg-[#b589f2] transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2BEBE]"
        >
          {submitting ? 'Creating account…' : 'Create Account'}
        </button>

        <p className="text-center text-xs text-slate-400 pt-1">
          Already have an account?{' '}
          <button
            type="button"
            onClick={onSwitchToSignIn}
            className="font-semibold text-[#C4B5FD] hover:text-[#F2BEBE] transition-colors cursor-pointer"
          >
            Sign in
          </button>
        </p>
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
