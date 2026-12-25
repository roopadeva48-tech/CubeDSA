import { LogIn, LogOut, UserPlus } from 'lucide-react';
import { AuthSession } from '../../services/authService';

interface AccountBarProps {
  glassClass: string;
  session: AuthSession | null;
  onNavigateSignIn: () => void;
  onNavigateSignUp: () => void;
  onSignOut: () => void;
}

export function AccountBar({
  glassClass,
  session,
  onNavigateSignIn,
  onNavigateSignUp,
  onSignOut,
}: AccountBarProps) {
  if (!session) {
    return (
      <div
        className={`pointer-events-auto flex w-[288px] items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 shadow-xl ${glassClass}`}
      >
        <span className="text-xs text-slate-400">Guest mode</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onNavigateSignIn}
            className="inline-flex items-center gap-1 rounded-lg bg-white/8 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/15 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogIn className="h-3.5 w-3.5" />
            Sign In
          </button>
          <button
            type="button"
            onClick={onNavigateSignUp}
            className="inline-flex items-center gap-1 rounded-lg bg-[#A16EE8] px-2.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-[#b589f2] transition-colors cursor-pointer whitespace-nowrap"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Sign Up
          </button>
        </div>
      </div>
    );
  }

  const initials = session.user.username.slice(0, 2).toUpperCase();

  return (
    <div
      className={`pointer-events-auto flex w-[288px] items-center justify-between gap-2 rounded-2xl px-3.5 py-2 shadow-xl ${glassClass}`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#A16EE8]/25 text-[11px] font-bold text-[#C4B5FD] border border-[#A16EE8]/40">
          {initials}
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-xs font-semibold text-white">
              {session.user.username}
            </span>
            {session.user.provider === 'google' && (
              <span className="rounded bg-white/10 px-1 py-0.5 text-[9px] font-medium text-slate-300">
                Google
              </span>
            )}
          </div>
          <div className="truncate text-[10.5px] text-slate-400">
            {session.user.email}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onSignOut}
        title="Sign Out"
        aria-label="Sign Out"
        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/6 px-2 py-1.5 text-xs font-medium text-slate-300 hover:bg-rose-500/20 hover:text-rose-200 transition-colors cursor-pointer"
      >
        <LogOut className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
