export function AuthBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0B0B0D]"
      aria-hidden="true"
    >
      {/* Subtle warm radial vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(244,182,132,0.06),transparent_55%),radial-gradient(circle_at_50%_90%,rgba(236,230,220,0.03),transparent_50%)]" />

      {/* Delicate geometric curved hairlines matching the obsidian aesthetic */}
      <svg
        className="absolute inset-0 h-full w-full opacity-45"
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <circle
          cx="180"
          cy="760"
          r="520"
          stroke="rgba(244, 182, 132, 0.08)"
          strokeWidth="1"
        />
        <circle
          cx="1280"
          cy="140"
          r="460"
          stroke="rgba(236, 230, 220, 0.06)"
          strokeWidth="1"
        />
        <path
          d="M -60 220 Q 340 460 120 960"
          stroke="rgba(244, 182, 132, 0.07)"
          strokeWidth="1"
        />
        <path
          d="M 1500 540 Q 1080 680 1220 980"
          stroke="rgba(236, 230, 220, 0.06)"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}
