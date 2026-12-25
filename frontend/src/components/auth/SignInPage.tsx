import { FormEvent, useState } from 'react';
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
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
  const [submitting, setSubmitting] = useState(false);
  const [googleOpen, setGoogleOpen] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const identifier = email.trim() || username.trim();
    if (!identifier) {
      setError('Please enter your username or email ID.');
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
      title="Sign in to your account"
      subtitle="Enter your username or email ID and password to continue."
      onSwitchMode={(next) => {
        if (next === 'signup') onSwitchToSignUp();
      }}
      onBackToVisualizer={onBackToVisualizer}
      onGoogleClick={() => setGoogleOpen(true)}
      googleDisabled={submitting}
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="signin-username"
            className="block text-xs font-medium text-slate-300 mb-1.5"
          >
            Username
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              id="signin-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="alex_chen"
              className="w-full rounded-xl border border-white/12 bg-slate-950/75 py-2.5 pl-10 pr-3.5 text-sm text-white placeholder:text-slate-500 focus:border-[#A16EE8] focus:outline-none focus:ring-2 focus:ring-[#A16EE8]/30"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="signin-email"
            className="block text-xs font-medium text-slate-300 mb-1.5"
          >
            Email ID
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              id="signin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-white/12 bg-slate-950/75 py-2.5 pl-10 pr-3.5 text-sm text-white placeholder:text-slate-500 focus:border-[#A16EE8] focus:outline-none focus:ring-2 focus:ring-[#A16EE8]/30"
            />
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            Sign in using either your username or email ID.
          </p>
        </div>

        <div>
          <label
            htmlFor="signin-password"
            className="block text-xs font-medium text-slate-300 mb-1.5"
          >
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              id="signin-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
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
        </div>

        <div className="flex items-center justify-between text-xs">
          <label className="inline-flex items-center gap-2 text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-white/20 bg-slate-950 text-[#A16EE8] focus:ring-[#A16EE8]"
            />
            Remember this device
          </label>
          <span className="text-slate-500">Min. 8 characters</span>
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
          {submitting ? 'Signing in…' : 'Sign In'}
        </button>

        <p className="text-center text-xs text-slate-400 pt-1">
          Don&apos;t have an account?{' '}
          <button
            type="button"
            onClick={onSwitchToSignUp}
            className="font-semibold text-[#C4B5FD] hover:text-[#F2BEBE] transition-colors cursor-pointer"
          >
            Create one
          </button>
        </p>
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
