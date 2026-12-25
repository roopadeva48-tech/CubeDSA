import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Starfield } from '../scene/Starfield';
import { isSoftwareWebGL } from '../scene/webglUtils';

function FloatingAuthCrystal() {
  const groupRef = useRef<THREE.Group>(null);
  const innerRef = useRef<THREE.Mesh>(null);

  const edgesGeo = useMemo(
    () => new THREE.EdgesGeometry(new THREE.BoxGeometry(2.8, 2.8, 2.8)),
    []
  );

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 0.16;
      groupRef.current.rotation.x = Math.sin(t * 0.35) * 0.18 + 0.32;
      groupRef.current.position.y = Math.sin(t * 0.7) * 0.18;
    }
    if (innerRef.current) {
      innerRef.current.rotation.y -= dt * 0.28;
      innerRef.current.rotation.z += dt * 0.14;
    }
  });

  return (
    <group ref={groupRef} position={[-3.4, 0, -2]}>
      <lineSegments geometry={edgesGeo}>
        <lineBasicMaterial color="#A16EE8" transparent opacity={0.35} />
      </lineSegments>
      <mesh>
        <boxGeometry args={[2.76, 2.76, 2.76]} />
        <meshStandardMaterial
          color="#1E1B4B"
          emissive="#4C1D95"
          emissiveIntensity={0.22}
          roughness={0.25}
          metalness={0.65}
          transparent
          opacity={0.18}
        />
      </mesh>
      <mesh ref={innerRef}>
        <octahedronGeometry args={[1.05, 0]} />
        <meshStandardMaterial
          color="#38BDF8"
          emissive="#A16EE8"
          emissiveIntensity={0.7}
          roughness={0.18}
          metalness={0.8}
          wireframe
        />
      </mesh>
    </group>
  );
}

export function AuthBackdrop() {
  const isSoftwareGl = useMemo(() => isSoftwareWebGL(), []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 bg-[#07070F]"
      aria-hidden="true"
    >
      {/* Ambient radial lighting fallback & depth glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_22%_30%,rgba(161,110,232,0.16),transparent_48%),radial-gradient(circle_at_80%_75%,rgba(56,189,248,0.12),transparent_45%)]" />

      <Canvas
        dpr={isSoftwareGl ? 1 : [1, 1.75]}
        camera={{ position: [0, 0, 10], fov: 45 }}
        gl={{ antialias: !isSoftwareGl, alpha: true }}
      >
        <ambientLight intensity={0.5} color="#CBD5E1" />
        <pointLight position={[8, 8, 8]} intensity={60} color="#C4B5FD" />
        <pointLight position={[-8, -6, 6]} intensity={45} color="#38BDF8" />
        <Starfield count={850} />
        <FloatingAuthCrystal />
      </Canvas>
    </div>
  );
}
