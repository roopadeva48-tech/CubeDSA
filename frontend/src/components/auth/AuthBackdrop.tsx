export function AuthBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#1D0C10]"
      aria-hidden="true"
    >
      {/* Rich plum radial vignette with subtle taupe warmth */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(140,125,109,0.16),transparent_55%),radial-gradient(circle_at_50%_92%,rgba(74,34,42,0.45),transparent_55%)]" />

      {/* Delicate geometric curved hairlines in cream & taupe */}
      <svg
        className="absolute inset-0 h-full w-full opacity-55"
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <circle
          cx="180"
          cy="760"
          r="520"
          stroke="rgba(234, 224, 206, 0.08)"
          strokeWidth="1"
        />
        <circle
          cx="1280"
          cy="140"
          r="460"
          stroke="rgba(168, 153, 135, 0.1)"
          strokeWidth="1"
        />
        <path
          d="M -60 220 Q 340 460 120 960"
          stroke="rgba(234, 224, 206, 0.07)"
          strokeWidth="1"
        />
        <path
          d="M 1500 540 Q 1080 680 1220 980"
          stroke="rgba(168, 153, 135, 0.09)"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}
