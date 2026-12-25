interface CubeDsaLogoProps {
  className?: string;
  fillColor?: string;
  strokeColor?: string;
}

const COS30 = 0.8660254;
const UNIT = 12.2;
const CENTER = 32;

function iso(x: number, y: number, z: number): string {
  const px = CENTER + (x - z) * COS30 * UNIT;
  const py = CENTER + (x + z) * 0.5 * UNIT - y * UNIT;
  return `${px.toFixed(2)},${py.toFixed(2)}`;
}

function boxFaces(
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number
): string[] {
  // Visible +Y (top), +Z (left), +X (right) faces for isometric camera (+1, +1, +1)
  const top = `${iso(x0, y1, z0)} ${iso(x1, y1, z0)} ${iso(x1, y1, z1)} ${iso(x0, y1, z1)}`;
  const left = `${iso(x0, y1, z1)} ${iso(x1, y1, z1)} ${iso(x1, y0, z1)} ${iso(x0, y0, z1)}`;
  const right = `${iso(x1, y1, z1)} ${iso(x1, y1, z0)} ${iso(x1, y0, z0)} ${iso(x1, y0, z1)}`;
  return [top, left, right];
}

// Precompute back-to-front isometric polygons matching the 3-axis Cross-Cube sculpture
const CROSS_CUBE_POLYGONS = [
  ...boxFaces(-0.5, 0.5, -1.5, -0.5, -0.5, 0.5), // -Y bottom arm
  ...boxFaces(-1.5, -0.5, -0.5, 0.5, -0.5, 0.5), // -X back-left arm
  ...boxFaces(-0.5, 0.5, -0.5, 0.5, -1.5, -0.5), // -Z back-right arm
  ...boxFaces(-0.5, 0.5, -0.5, 0.5, -0.5, 0.5), // Center core
  ...boxFaces(-0.5, 0.5, 0.5, 1.5, -0.5, 0.5), // +Y top arm
  ...boxFaces(-0.5, 0.5, -0.5, 0.5, 0.5, 1.5), // +Z front-left arm
  ...boxFaces(0.5, 1.5, -0.5, 0.5, -0.5, 0.5), // +X front-right arm
];

export function CubeDsaLogo({
  className = 'h-5 w-5',
  fillColor = '#1D0C10',
  strokeColor = 'currentColor',
}: CubeDsaLogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      {CROSS_CUBE_POLYGONS.map((points, idx) => (
        <polygon
          key={idx}
          points={points}
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}
