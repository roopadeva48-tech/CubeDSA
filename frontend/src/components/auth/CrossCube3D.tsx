import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Edges } from '@react-three/drei';
import * as THREE from 'three';
import { isSoftwareWebGL } from '../scene/webglUtils';

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// Isometric baseline angle matching the reference animation
const ISO_X = Math.atan(1 / Math.SQRT2);
const ISO_Y = Math.PI / 4;

function CrossCubeMesh() {
  const rootRef = useRef<THREE.Group>(null);
  const armXRef = useRef<THREE.Mesh>(null);
  const armYRef = useRef<THREE.Mesh>(null);
  const armZRef = useRef<THREE.Mesh>(null);

  const prefersReducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    []
  );

  useFrame((state) => {
    const t = prefersReducedMotion ? 1.15 : state.clock.elapsedTime;
    const cycle = t % 8.4;

    let armLength = 1.0;
    let rotX = ISO_X;
    let rotY = ISO_Y;
    let rotZ = 0;

    if (cycle < 1.4) {
      const p = easeInOutCubic(cycle / 1.4);
      armLength = 1.0 + p * 1.85;
    } else if (cycle < 3.4) {
      const p = easeInOutCubic((cycle - 1.4) / 2.0);
      armLength = 2.85;
      rotY = ISO_Y + p * (Math.PI / 2);
      rotZ = Math.sin(p * Math.PI) * 0.14;
    } else if (cycle < 4.8) {
      const p = easeInOutCubic((cycle - 3.4) / 1.4);
      armLength = 2.85 - p * 1.85;
      rotY = ISO_Y + Math.PI / 2;
    } else if (cycle < 6.0) {
      const p = easeInOutCubic((cycle - 4.8) / 1.2);
      armLength = 1.0;
      rotY = ISO_Y + Math.PI / 2;
      rotX = ISO_X + p * (Math.PI / 2);
    } else if (cycle < 7.2) {
      const p = easeInOutCubic((cycle - 6.0) / 1.2);
      armLength = 1.0 + p * 1.65;
      rotY = ISO_Y + Math.PI / 2 + p * (Math.PI / 2);
      rotX = ISO_X + Math.PI / 2;
    } else {
      const p = easeInOutCubic((cycle - 7.2) / 1.2);
      armLength = 2.65 - p * 1.65;
      rotY = ISO_Y + Math.PI;
      rotX = ISO_X + (Math.PI / 2) * (1 - p);
    }

    if (armXRef.current) {
      armXRef.current.scale.set(armLength, 0.996, 0.996);
    }
    if (armYRef.current) {
      armYRef.current.scale.set(1.0, armLength, 1.0);
    }
    if (armZRef.current) {
      armZRef.current.scale.set(0.998, 0.998, armLength);
    }

    if (rootRef.current) {
      rootRef.current.rotation.set(rotX, rotY, rotZ);
    }
  });

  return (
    <group ref={rootRef}>
      <mesh ref={armYRef}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial
          color="#1D0C10"
          polygonOffset
          polygonOffsetFactor={1}
          polygonOffsetUnits={1}
        />
        <Edges threshold={15} color="#EAE0CE" lineWidth={2.2} />
      </mesh>

      <mesh ref={armXRef}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial
          color="#1D0C10"
          polygonOffset
          polygonOffsetFactor={2}
          polygonOffsetUnits={2}
        />
        <Edges threshold={15} color="#DFD1BC" lineWidth={2.2} />
      </mesh>

      <mesh ref={armZRef}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial
          color="#1D0C10"
          polygonOffset
          polygonOffsetFactor={3}
          polygonOffsetUnits={3}
        />
        <Edges threshold={15} color="#C7B6A0" lineWidth={2.2} />
      </mesh>
    </group>
  );
}

export function CrossCubeLogo({ className = 'h-28 w-28' }: { className?: string }) {
  const isSoftwareGl = useMemo(() => isSoftwareWebGL(), []);

  return (
    <div className={className} aria-hidden="true">
      <Canvas
        dpr={isSoftwareGl ? 1 : [1, 2]}
        camera={{ position: [0, 0, 7.6], fov: 38 }}
        gl={{ antialias: !isSoftwareGl, alpha: true }}
      >
        <CrossCubeMesh />
      </Canvas>
    </div>
  );
}
