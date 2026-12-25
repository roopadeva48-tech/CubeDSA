import { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { AuthBackdrop } from './AuthBackdrop';
import { CrossCubeLogo } from './CrossCube3D';
import { CubeDsaLogo } from '../brand/CubeDsaLogo';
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

      <div className="relative z-10 mx-auto flex min-h-full w-full max-w-5xl flex-col justify-between px-4 py-5 sm:px-8">
        {/* Top Bar with Brand + Prominent Skip Button */}
        <header className="flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#8C7D6D]/30 bg-[#2C151A] text-[#EAE0CE]">
              <CubeDsaLogo className="h-5 w-5" fillColor="#2C151A" />
            </span>
            <span className="text-sm font-semibold tracking-tight text-[#F2EAE0]">
              CubeDSA
            </span>
          </div>

          <button
            type="button"
            onClick={onBackToVisualizer}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#8C7D6D]/35 bg-[#2C151A]/90 px-4 py-1.5 text-xs font-medium text-[#EAE0CE] hover:border-[#EAE0CE]/60 hover:bg-[#381B21] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAE0CE]/50"
          >
            <span>Skip</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </header>

        {/* Centered Logo + Auth Stack */}
        <main className="mx-auto my-4 flex w-full max-w-[400px] flex-col items-center">
          {/* Animated 3D Cross-Cube Logo */}
          <CrossCubeLogo className="h-24 w-24 sm:h-28 sm:w-28" />

          <h1 className="mt-1 text-center text-3xl sm:text-[34px] font-normal tracking-tight text-[#F2EAE0]">
            {heading}
          </h1>
          <p className="mt-1.5 text-center text-xs sm:text-[13px] text-[#B5A798]">
            {subtitle}
          </p>

          {/* Deep Plum Auth Card */}
          <div className="mt-5 w-full rounded-[26px] border border-[#8C7D6D]/25 bg-[#2A1318]/92 px-6 py-6 shadow-[0_24px_80px_rgba(10,3,5,0.65)] backdrop-blur-xl">
            {children}

            {/* Divider */}
            <div className="my-4 flex items-center justify-center">
              <span className="text-xs text-[#A89987]">or continue with</span>
            </div>

            {/* Continue with Google Plum-Taupe Tile */}
            <button
              type="button"
              disabled={googleDisabled}
              onClick={onGoogleClick}
              aria-label="Continue with Google"
              className="flex h-11 w-full items-center justify-center gap-2.5 rounded-2xl border border-[#8C7D6D]/25 bg-[#381B21] text-sm font-medium text-[#F2EAE0] hover:border-[#EAE0CE]/40 hover:bg-[#442229] transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAE0CE]/50"
            >
              <GoogleIcon className="h-4 w-4" />
              <span>Continue with Google</span>
            </button>
          </div>

          {/* Bottom Account Switch & Guest Skip */}
          <div className="mt-5 flex flex-col items-center gap-2 text-center text-xs text-[#A89987]">
            <p>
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

            <button
              type="button"
              onClick={onBackToVisualizer}
              className="inline-flex items-center gap-1 text-[11.5px] text-[#B5A798] hover:text-[#EAE0CE] transition-colors cursor-pointer"
            >
              <span>Skip authentication and explore 3D Visualizer</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </main>

        {/* Subtle Spacer Footer */}
        <footer className="text-center text-[11px] text-[#8C7D6D]">
          CubeDSA · 3D Data Structures & Algorithms
        </footer>
      </div>
    </div>
  );
}
