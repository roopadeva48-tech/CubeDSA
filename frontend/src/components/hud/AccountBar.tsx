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
        <span className="text-xs text-[#B5A798]">Guest mode</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onNavigateSignIn}
            className="inline-flex items-center gap-1 rounded-lg bg-[#381B21] border border-[#8C7D6D]/25 px-2.5 py-1.5 text-xs font-medium text-[#F2EAE0] hover:bg-[#49242C] transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogIn className="h-3.5 w-3.5" />
            Sign In
          </button>
          <button
            type="button"
            onClick={onNavigateSignUp}
            className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-[#F4EDE1] to-[#C9B8A3] px-2.5 py-1.5 text-xs font-semibold text-[#231014] hover:brightness-105 transition-all cursor-pointer whitespace-nowrap"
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
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#381B21] text-[11px] font-bold text-[#EAE0CE] border border-[#8C7D6D]/40">
          {initials}
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-xs font-semibold text-[#F2EAE0]">
              {session.user.username}
            </span>
            {session.user.provider === 'google' && (
              <span className="rounded bg-[#381B21] border border-[#8C7D6D]/30 px-1 py-0.5 text-[9px] font-medium text-[#EAE0CE]">
                Google
              </span>
            )}
          </div>
          <div className="truncate text-[10.5px] text-[#B5A798]">
            {session.user.email}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onSignOut}
        title="Sign Out"
        aria-label="Sign Out"
        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#381B21] px-2 py-1.5 text-xs font-medium text-[#C5B7A7] hover:bg-rose-950/60 hover:text-rose-200 transition-colors cursor-pointer"
      >
        <LogOut className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
