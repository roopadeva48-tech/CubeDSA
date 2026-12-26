import { useEffect, useState } from 'react';
import { X, LogIn, UserPlus, LogOut, Shield, KeyRound } from 'lucide-react';
import { useAuth } from '../../stores/useAuth';
import {
  AuthApiError,
  authClient,
  type OAuthProvidersOut,
  type SessionOut,
} from '../../services/authClient';

type AuthTab = 'login' | 'register' | 'forgot';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { user, accessToken, login, register, logout, startOAuth } = useAuth();
  const [tab, setTab] = useState<AuthTab>('login');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [providers, setProviders] = useState<OAuthProvidersOut>({
    google: false,
    github: false,
  });
  const [sessions, setSessions] = useState<SessionOut[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setInfo(null);
    authClient
      .getOAuthProviders()
      .then(setProviders)
      .catch(() => setProviders({ google: false, github: false }));
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !user || !accessToken) return;
    authClient
      .listSessions(accessToken)
      .then(setSessions)
      .catch(() => setSessions([]));
  }, [isOpen, user, accessToken]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSubmitting(true);
    try {
      if (tab === 'login') {
        await login(email, password);
        onClose();
      } else if (tab === 'register') {
        await register(email, username, password);
        onClose();
      } else {
        const res = await authClient.forgotPassword(email);
        setInfo(res.message);
      }
    } catch (err) {
      if (err instanceof AuthApiError) {
        setError(err.message);
      } else {
        setError('Unable to reach authentication server.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    if (!accessToken) return;
    await authClient.revokeSession(accessToken, sessionId);
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md rounded-2xl border border-white/15 bg-slate-950/95 p-6 text-slate-100 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          aria-label="Close authentication modal"
        >
          <X className="h-4 w-4" />
        </button>

        {user ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300 font-semibold">
                {user.username.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h2 className="text-lg font-semibold">{user.username}</h2>
                <p className="text-xs text-slate-400">{user.email}</p>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                <Shield className="h-3.5 w-3.5 text-cyan-400" />
                Active Sessions ({sessions.length})
              </div>
              <div className="max-h-40 space-y-1.5 overflow-y-auto">
                {sessions.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between rounded-lg bg-black/30 px-2.5 py-1.5 text-xs"
                  >
                    <div className="truncate pr-2">
                      <span className="text-slate-200">
                        {s.is_current ? 'Current session' : s.ip_address || 'Session'}
                      </span>
                      <span className="block truncate text-[10px] text-slate-400">
                        {s.user_agent || 'Unknown client'}
                      </span>
                    </div>
                    {!s.is_current && (
                      <button
                        type="button"
                        onClick={() => handleRevokeSession(s.id)}
                        className="text-rose-400 hover:text-rose-300 shrink-0"
                      >
                        Revoke
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={async () => {
                await logout();
                onClose();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-500/20 px-4 py-2.5 text-sm font-medium text-rose-300 hover:bg-rose-500/30"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex gap-2 border-b border-white/10 pb-3">
              <button
                type="button"
                onClick={() => {
                  setTab('login');
                  setError(null);
                  setInfo(null);
                }}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
                  tab === 'login'
                    ? 'bg-cyan-500/20 text-cyan-300'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('register');
                  setError(null);
                  setInfo(null);
                }}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
                  tab === 'register'
                    ? 'bg-cyan-500/20 text-cyan-300'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <UserPlus className="h-3.5 w-3.5" />
                Register
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('forgot');
                  setError(null);
                  setInfo(null);
                }}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
                  tab === 'forgot'
                    ? 'bg-cyan-500/20 text-cyan-300'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <KeyRound className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            {error && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {error}
              </div>
            )}
            {info && (
              <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                {info}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs text-slate-400">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                  placeholder="you@example.com"
                />
              </div>

              {tab === 'register' && (
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Username</label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    maxLength={30}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                    placeholder="cubedsa_dev"
                  />
                </div>
              )}

              {tab !== 'forgot' && (
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Password</label>
                  <input
                    type="password"
                    required
                    minLength={tab === 'register' ? 10 : 1}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                    placeholder={tab === 'register' ? 'Min 10 chars, mixed classes' : '••••••••••'}
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
              >
                {submitting
                  ? 'Please wait...'
                  : tab === 'login'
                    ? 'Sign In'
                    : tab === 'register'
                      ? 'Create Account'
                      : 'Send Reset Link'}
              </button>
            </form>

            {(providers.google || providers.github) && tab !== 'forgot' && (
              <div className="space-y-2 pt-2 border-t border-white/10">
                <p className="text-center text-[11px] text-slate-400">Or continue with</p>
                <div className="flex gap-2">
                  {providers.google && (
                    <button
                      type="button"
                      onClick={() => startOAuth('google')}
                      className="flex-1 rounded-xl border border-white/15 bg-white/5 py-2 text-xs font-medium hover:bg-white/10"
                    >
                      Google
                    </button>
                  )}
                  {providers.github && (
                    <button
                      type="button"
                      onClick={() => startOAuth('github')}
                      className="flex-1 rounded-xl border border-white/15 bg-white/5 py-2 text-xs font-medium hover:bg-white/10"
                    >
                      GitHub
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
