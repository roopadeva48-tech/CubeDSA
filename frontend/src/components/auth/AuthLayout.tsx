import { ReactNode } from 'react';
import { ArrowLeft, Box } from 'lucide-react';
import { AuthBackdrop } from './AuthBackdrop';
import { GoogleIcon } from './GoogleAuthModal';

interface AuthLayoutProps {
  mode: 'signin' | 'signup';
  heading: string;
  subtitle: string;
  onSwitchMode: (next: 'signin' | 'signup') => void;
  onBackToVisualizer: () => void;
  onGoogleClick: () => void;
  googleDisabled?: boolean;
  children: ReactNode;
}

export function AuthLayout({
  mode,
  heading,
  subtitle,
  onSwitchMode,
  onBackToVisualizer,
  onGoogleClick,
  googleDisabled,
  children,
}: AuthLayoutProps) {
  return (
    <div className="relative h-screen w-screen overflow-y-auto bg-[#1D0C10] text-[#F2EAE0]">
      <AuthBackdrop />

      <div className="relative z-10 mx-auto flex min-h-full w-full max-w-5xl flex-col justify-between px-4 py-6 sm:px-8">
        {/* Minimal Top Navigation */}
        <header className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToVisualizer}
            className="inline-flex items-center gap-2 text-left group cursor-pointer rounded-xl pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAE0CE]/50"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#8C7D6D]/30 bg-[#2C151A] text-[#EAE0CE] group-hover:border-[#EAE0CE]/50 transition-colors">
              <Box className="h-4 w-4" />
            </span>
            <span className="text-sm font-semibold tracking-tight text-[#F2EAE0]">
              CubeDSA
            </span>
          </button>

          <button
            type="button"
            onClick={onBackToVisualizer}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#8C7D6D]/30 bg-[#2C151A]/90 px-3.5 py-1.5 text-xs font-medium text-[#C5B7A7] hover:border-[#EAE0CE]/45 hover:text-[#F2EAE0] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            3D Visualizer
          </button>
        </header>

        {/* Centered Single-Column Auth Stack */}
        <main className="mx-auto my-8 flex w-full max-w-[400px] flex-col items-center">
          <h1 className="text-center text-3xl sm:text-[34px] font-normal tracking-tight text-[#F2EAE0]">
            {heading}
          </h1>
          <p className="mt-2 text-center text-xs sm:text-[13px] text-[#B5A798]">
            {subtitle}
          </p>

          {/* Deep Plum Auth Card */}
          <div className="mt-7 w-full rounded-[26px] border border-[#8C7D6D]/25 bg-[#2A1318]/92 px-6 py-7 shadow-[0_24px_80px_rgba(10,3,5,0.65)] backdrop-blur-xl">
            {children}

            {/* Divider */}
            <div className="my-5 flex items-center justify-center">
              <span className="text-xs text-[#A89987]">or continue with</span>
            </div>

            {/* Continue with Google Plum-Taupe Tile */}
            <button
              type="button"
              disabled={googleDisabled}
              onClick={onGoogleClick}
              aria-label="Continue with Google"
              className="flex h-12 w-full items-center justify-center gap-2.5 rounded-2xl border border-[#8C7D6D]/25 bg-[#381B21] text-sm font-medium text-[#F2EAE0] hover:border-[#EAE0CE]/40 hover:bg-[#442229] transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAE0CE]/50"
            >
              <GoogleIcon className="h-4 w-4" />
              <span>Continue with Google</span>
            </button>
          </div>

          {/* Bottom Account Switch Link */}
          <p className="mt-6 text-center text-xs text-[#A89987]">
            {mode === 'signin' ? (
              <>
                New here?{' '}
                <button
                  type="button"
                  onClick={() => onSwitchMode('signup')}
                  className="font-medium text-[#EAE0CE] hover:text-white underline decoration-[#8C7D6D]/60 underline-offset-4 transition-colors cursor-pointer"
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => onSwitchMode('signin')}
                  className="font-medium text-[#EAE0CE] hover:text-white underline decoration-[#8C7D6D]/60 underline-offset-4 transition-colors cursor-pointer"
                >
                  Sign in
                </button>
              </>
            )}
          </p>
        </main>

        {/* Subtle Spacer Footer */}
        <footer className="text-center text-[11px] text-[#8C7D6D]">
          CubeDSA · 3D Data Structures & Algorithms
        </footer>
      </div>
    </div>
  );
}
