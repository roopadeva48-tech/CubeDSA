import { FormEvent, useEffect, useState } from 'react';
import { X, ArrowRight } from 'lucide-react';

interface GoogleAuthModalProps {
  open: boolean;
  mode: 'signin' | 'signup';
  loading: boolean;
  onClose: () => void;
  onConfirm: (email: string, username: string) => Promise<void>;
}

const SUGGESTED_ACCOUNTS = [
  {
    name: 'Alex Chen',
    username: 'alex_chen',
    email: 'alex.chen@gmail.com',
    initials: 'AC',
  },
  {
    name: 'Priya Nair',
    username: 'priya_dsa',
    email: 'priya.nair@gmail.com',
    initials: 'PN',
  },
];

export function GoogleIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function GoogleAuthModal({
  open,
  mode,
  loading,
  onClose,
  onConfirm,
}: GoogleAuthModalProps) {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, loading, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Enter a valid Google email address.');
      return;
    }
    setError(null);
    try {
      await onConfirm(
        trimmedEmail,
        username.trim() || trimmedEmail.split('@')[0] || 'learner'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
    }
  };

  const handleQuickPick = async (acct: (typeof SUGGESTED_ACCOUNTS)[number]) => {
    setError(null);
    try {
      await onConfirm(acct.email, acct.username);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#120608]/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="google-auth-title"
    >
      <div className="w-full max-w-md rounded-3xl border border-[#8C7D6D]/30 bg-[#2A1318] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#8C7D6D]/25">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#381B21] border border-[#8C7D6D]/25">
              <GoogleIcon className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="google-auth-title"
                className="text-base font-semibold text-[#F2EAE0]"
              >
                {mode === 'signup'
                  ? 'Sign up with Google'
                  : 'Sign in with Google'}
              </h2>
              <p className="text-xs text-[#B5A798]">
                Choose a Google account to continue to CubeDSA
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            aria-label="Close Google sign-in dialog"
            className="rounded-lg p-1.5 text-[#B5A798] hover:bg-white/10 hover:text-[#F2EAE0] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-2">
          <p className="text-xs font-medium text-[#B5A798]">Quick accounts</p>
          {SUGGESTED_ACCOUNTS.map((acct) => (
            <button
              key={acct.email}
              type="button"
              disabled={loading}
              onClick={() => handleQuickPick(acct)}
              className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#8C7D6D]/25 bg-[#381B21] px-3.5 py-2.5 text-left hover:border-[#EAE0CE]/45 hover:bg-[#442229] transition-colors cursor-pointer disabled:opacity-50"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#8C7D6D]/30 text-xs font-bold text-[#F2EAE0]">
                  {acct.initials}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[#F2EAE0] truncate">
                    {acct.name}
                  </div>
                  <div className="text-xs text-[#B5A798] truncate">
                    {acct.email}
                  </div>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#B5A798]" />
            </button>
          ))}
        </div>

        <div className="my-4 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#8C7D6D]/25" />
          <span className="text-[11px] uppercase tracking-wider text-[#A89987]">
            or use another Google account
          </span>
          <div className="h-px flex-1 bg-[#8C7D6D]/25" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label
              htmlFor="google-email"
              className="block text-xs font-medium text-[#C5B7A7] mb-1"
            >
              Google Email ID
            </label>
            <input
              id="google-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@gmail.com"
              className="w-full rounded-xl border border-[#8C7D6D]/25 bg-[#381B21] px-3.5 py-2.5 text-sm text-[#F2EAE0] placeholder:text-[#7A6B63] focus:border-[#EAE0CE]/60 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="google-username"
              className="block text-xs font-medium text-[#C5B7A7] mb-1"
            >
              Display Username <span className="text-[#8C7D6D]">(optional)</span>
            </label>
            <input
              id="google-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="your_username"
              className="w-full rounded-xl border border-[#8C7D6D]/25 bg-[#381B21] px-3.5 py-2.5 text-sm text-[#F2EAE0] placeholder:text-[#7A6B63] focus:border-[#EAE0CE]/60 focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-rose-300/30 bg-rose-950/50 px-3 py-2 text-xs text-rose-100">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F4EDE1] via-[#E6DAC6] to-[#B7A693] px-4 text-sm font-semibold text-[#231014] hover:brightness-105 transition-all cursor-pointer disabled:opacity-50"
          >
            <GoogleIcon className="h-4 w-4" />
            {loading ? 'Connecting…' : 'Continue with this account'}
          </button>
        </form>
      </div>
    </div>
  );
}
