import { ReactNode } from 'react';
import { ArrowLeft, Box, Cpu, Layers, Sparkles } from 'lucide-react';
import { AuthBackdrop } from './AuthBackdrop';
import { GoogleIcon } from './GoogleAuthModal';

interface AuthLayoutProps {
  mode: 'signin' | 'signup';
  title: string;
  subtitle: string;
  onSwitchMode: (next: 'signin' | 'signup') => void;
  onBackToVisualizer: () => void;
  onGoogleClick: () => void;
  googleDisabled?: boolean;
  children: ReactNode;
}

const HIGHLIGHTS = [
  {
    icon: Box,
    title: '12 Interactive 3D Visualizers',
    desc: 'Orbit A*, BST, Minimax, Heaps, Linked Lists, Stacks, Queues & Array Searches.',
  },
  {
    icon: Layers,
    title: 'Deterministic Step Playback',
    desc: 'Scrub forward and backward through every algorithm state with synced pseudocode.',
  },
  {
    icon: Cpu,
    title: 'Live Complexity Telemetry',
    desc: 'Track visited counts, frontier size, pruned subtrees, and Big-O bounds in real time.',
  },
];

export function AuthLayout({
  mode,
  title,
  subtitle,
  onSwitchMode,
  onBackToVisualizer,
  onGoogleClick,
  googleDisabled,
  children,
}: AuthLayoutProps) {
  return (
    <div className="relative h-screen w-screen overflow-y-auto bg-[#07070F] text-slate-100">
      <AuthBackdrop />

      <div className="relative z-10 mx-auto flex min-h-full w-full max-w-6xl flex-col justify-between px-4 py-6 sm:px-8">
        {/* Top Bar */}
        <header className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToVisualizer}
            className="inline-flex items-center gap-2.5 text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A16EE8] rounded-xl pr-2"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#A16EE8]/20 text-[#C4B5FD] border border-[#A16EE8]/35 shadow-lg group-hover:bg-[#A16EE8]/30 transition-colors">
              <Box className="h-5 w-5" />
            </span>
            <div>
              <div className="text-base font-bold tracking-tight text-white">
                CubeDSA
              </div>
              <div className="text-[11px] text-slate-400">
                3D Data Structures & Algorithms
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onBackToVisualizer}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-slate-900/75 px-3.5 py-2 text-xs font-medium text-slate-200 backdrop-blur-md hover:border-white/25 hover:bg-slate-800/80 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to 3D Visualizer
          </button>
        </header>

        {/* Main Split Layout */}
        <div className="my-8 grid items-center gap-10 lg:grid-cols-12">
          {/* Left Hero Column */}
          <section className="hidden lg:col-span-6 lg:block space-y-6 pr-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#A16EE8]/30 bg-[#A16EE8]/12 px-3.5 py-1.5 text-xs font-medium text-[#C4B5FD]">
              <Sparkles className="h-3.5 w-3.5 text-[#F2BEBE]" />
              Interactive 3D Algorithm Lab
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-white leading-[1.15]">
              {mode === 'signup' ? (
                <>
                  Create your{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C4B5FD] via-[#F2BEBE] to-[#38BDF8]">
                    CubeDSA
                  </span>{' '}
                  workspace
                </>
              ) : (
                <>
                  Welcome back to{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C4B5FD] via-[#F2BEBE] to-[#38BDF8]">
                    CubeDSA
                  </span>
                </>
              )}
            </h1>

            <p className="max-w-lg text-sm leading-relaxed text-slate-300">
              Explore graphs, trees, heaps, linked lists, and search algorithms in an
              interactive WebGL space with synced pseudocode and live telemetry.
            </p>

            <div className="space-y-3.5 pt-2">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-3.5 rounded-2xl border border-white/8 bg-slate-900/55 p-3.5 backdrop-blur-md"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#A16EE8]/18 text-[#C4B5FD] border border-[#A16EE8]/25">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-sm font-semibold text-white">
                        {item.title}
                      </h2>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Right Auth Card */}
          <section className="lg:col-span-6 flex justify-center lg:justify-end">
            <div className="w-full max-w-[440px] rounded-2xl border border-white/12 bg-slate-900/80 p-6 sm:p-7 shadow-2xl backdrop-blur-xl">
              {/* Sign In / Sign Up Switcher Tabs */}
              <div
                className="grid grid-cols-2 gap-1 rounded-xl border border-white/8 bg-slate-950/70 p-1"
                role="tablist"
                aria-label="Authentication mode"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signin'}
                  onClick={() => onSwitchMode('signin')}
                  className={`rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
                    mode === 'signin'
                      ? 'bg-[#A16EE8] text-slate-950 shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signup'}
                  onClick={() => onSwitchMode('signup')}
                  className={`rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
                    mode === 'signup'
                      ? 'bg-[#A16EE8] text-slate-950 shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Sign Up
                </button>
              </div>

              <div className="mt-5">
                <h2 className="text-xl font-bold tracking-tight text-white">
                  {title}
                </h2>
                <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
              </div>

              {/* Continue with Google */}
              <button
                type="button"
                disabled={googleDisabled}
                onClick={onGoogleClick}
                className="mt-5 flex w-full items-center justify-center gap-2.5 rounded-xl border border-white/15 bg-white/95 px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-sm hover:bg-white transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A16EE8]"
              >
                <GoogleIcon className="h-4 w-4" />
                Continue with Google
              </button>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-white/10" />
                <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  or with credentials
                </span>
                <div className="h-px flex-1 bg-white/10" />
              </div>

              {children}
            </div>
          </section>
        </div>

        {/* Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/8 pt-4 text-xs text-slate-500">
          <span>CubeDSA — Interactive 3D DSA Visualizer</span>
          <button
            type="button"
            onClick={onBackToVisualizer}
            className="text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
          >
            Continue as guest in 3D Visualizer →
          </button>
        </footer>
      </div>
    </div>
  );
}
