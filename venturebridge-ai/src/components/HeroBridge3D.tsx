import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Line, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { ArrowRight, Lightbulb, Rocket, Users } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function BridgeScene({ isInView }: { isInView: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const pulseRef1 = useRef<THREE.Mesh>(null);
  const pulseRef2 = useRef<THREE.Mesh>(null);
  const ideaRef = useRef<THREE.Mesh>(null);
  const startupRef = useRef<THREE.Mesh>(null);
  const ideaStageRef = useRef<THREE.Group>(null);
  const bridgeStageRef = useRef<THREE.Group>(null);
  const mentorStageRef = useRef<THREE.Group>(null);
  const tokensStageRef = useRef<THREE.Group>(null);
  const revealElapsedRef = useRef(0);

  // Smooth quadratic bridge curve from Student Idea (-2.2, -0.35, 0) to Startup/Mentor Hub (2.1, 0.25, 0)
  const bridgeCurve = useMemo(() => {
    return new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-2.15, -0.35, 0),
      new THREE.Vector3(0, 1.15, 0.35),
      new THREE.Vector3(2.15, 0.25, 0),
    );
  }, []);

  const bridgePoints = useMemo(
    () => bridgeCurve.getPoints(48).map((p) => [p.x, p.y, p.z] as [number, number, number]),
    [bridgeCurve],
  );

  // Secondary mentor connection lines
  const mentorBranch1 = useMemo(
    () =>
      [
        [2.15, 0.25, 0],
        [1.45, -0.75, 0.65],
      ] as [number, number, number][],
    [],
  );
  const mentorBranch2 = useMemo(
    () =>
      [
        [2.15, 0.25, 0],
        [1.65, 1.15, -0.5],
      ] as [number, number, number][],
    [],
  );

  useFrame((state, delta) => {
    if (!isInView) return;
    const t = state.clock.getElapsedTime();
    revealElapsedRef.current = Math.min(revealElapsedRef.current + delta, 2.0);
    const r = revealElapsedRef.current;

    const easeScale = (start: number, duration = 0.45) => {
      const p = THREE.MathUtils.clamp((r - start) / duration, 0, 1);
      return 1 - Math.pow(1 - p, 3);
    };

    if (ideaStageRef.current) ideaStageRef.current.scale.setScalar(Math.max(0.001, easeScale(0)));
    if (bridgeStageRef.current) bridgeStageRef.current.scale.setScalar(Math.max(0.001, easeScale(0.22)));
    if (mentorStageRef.current) mentorStageRef.current.scale.setScalar(Math.max(0.001, easeScale(0.42)));
    if (tokensStageRef.current) tokensStageRef.current.scale.setScalar(Math.max(0.001, easeScale(0.62)));

    // Subtle pointer-based parallax tilt
    if (groupRef.current) {
      const targetRotY = state.pointer.x * 0.22;
      const targetRotX = -state.pointer.y * 0.14;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        0.05,
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        0.05,
      );
    }

    if (ideaRef.current) {
      ideaRef.current.rotation.y += delta * 0.35;
      ideaRef.current.rotation.x = Math.sin(t * 0.7) * 0.15;
    }

    if (startupRef.current) {
      startupRef.current.rotation.y -= delta * 0.28;
    }

    // Animate light pulses traveling across the bridge
    if (pulseRef1.current) {
      const pos1 = bridgeCurve.getPointAt((t * 0.22) % 1);
      pulseRef1.current.position.copy(pos1);
    }
    if (pulseRef2.current) {
      const pos2 = bridgeCurve.getPointAt(((t * 0.22) + 0.5) % 1);
      pulseRef2.current.position.copy(pos2);
    }
  });

  return (
    <>
      <ambientLight intensity={0.65} />
      <directionalLight position={[4, 6, 5]} intensity={1.3} color="#e0e7ff" />
      <pointLight position={[-2.4, 0.5, 2]} intensity={2.2} color="#818cf8" distance={6} />
      <pointLight position={[2.4, 0.6, 2]} intensity={2.2} color="#2dd4bf" distance={6} />

      <group ref={groupRef}>
        {/* Student Idea Node (Left) */}
        <group ref={ideaStageRef}>
        <Float speed={1.6} rotationIntensity={0.25} floatIntensity={0.45}>
          <mesh ref={ideaRef} position={[-2.15, -0.35, 0]}>
            <icosahedronGeometry args={[0.52, 0]} />
            <meshStandardMaterial
              color="#6366f1"
              emissive="#4338ca"
              emissiveIntensity={0.55}
              roughness={0.2}
              metalness={0.65}
            />
          </mesh>
          {/* Idea Orbital Ring */}
          <mesh position={[-2.15, -0.35, 0]} rotation={[Math.PI / 3, 0.4, 0]}>
            <torusGeometry args={[0.78, 0.022, 16, 48]} />
            <meshStandardMaterial
              color="#a5b4fc"
              emissive="#818cf8"
              emissiveIntensity={0.45}
            />
          </mesh>
        </Float>
        </group>

        {/* Glowing Bridge Arc & Pulses */}
        <group ref={bridgeStageRef}>
        <Line
          points={bridgePoints}
          color="#5eead4"
          lineWidth={3.5}
          transparent
          opacity={0.9}
        />

        {/* Secondary Mentor Branches */}
        <Line
          points={mentorBranch1}
          color="#818cf8"
          lineWidth={1.6}
          transparent
          opacity={0.55}
        />
        <Line
          points={mentorBranch2}
          color="#38bdf8"
          lineWidth={1.6}
          transparent
          opacity={0.55}
        />

        {/* Traveling Pulses along the Bridge */}
        <mesh ref={pulseRef1}>
          <sphereGeometry args={[0.09, 16, 16]} />
          <meshStandardMaterial
            color="#99f6e4"
            emissive="#14b8a6"
            emissiveIntensity={1.6}
          />
        </mesh>
        <mesh ref={pulseRef2}>
          <sphereGeometry args={[0.075, 16, 16]} />
          <meshStandardMaterial
            color="#c7d2fe"
            emissive="#6366f1"
            emissiveIntensity={1.5}
          />
        </mesh>
        </group>

        {/* Startup Launch & Mentor Nodes (Right) */}
        <group ref={mentorStageRef}>
        <Float speed={1.4} rotationIntensity={0.2} floatIntensity={0.4}>
          <mesh ref={startupRef} position={[2.15, 0.25, 0]}>
            <octahedronGeometry args={[0.54, 0]} />
            <meshStandardMaterial
              color="#14b8a6"
              emissive="#0d9488"
              emissiveIntensity={0.6}
              roughness={0.18}
              metalness={0.7}
            />
          </mesh>
        </Float>

        {/* Mentor Node 1 */}
        <Float speed={1.9} floatIntensity={0.35}>
          <mesh position={[1.45, -0.75, 0.65]}>
            <sphereGeometry args={[0.26, 24, 24]} />
            <meshStandardMaterial
              color="#7c3aed"
              emissive="#5b21b6"
              emissiveIntensity={0.5}
              roughness={0.25}
              metalness={0.5}
            />
          </mesh>
        </Float>

        {/* Mentor Node 2 */}
        <Float speed={1.5} floatIntensity={0.35}>
          <mesh position={[1.65, 1.15, -0.5]}>
            <sphereGeometry args={[0.24, 24, 24]} />
            <meshStandardMaterial
              color="#3b82f6"
              emissive="#1d4ed8"
              emissiveIntensity={0.5}
              roughness={0.25}
              metalness={0.5}
            />
          </mesh>
        </Float>
        </group>

        {/* Subtle Skill / Project Tokens near the Bridge */}
        <group ref={tokensStageRef}>
        <Float speed={2.1} floatIntensity={0.3}>
          <mesh position={[-0.75, 0.82, 0.55]} rotation={[0.4, 0.6, 0.2]}>
            <boxGeometry args={[0.2, 0.2, 0.2]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#0284c7"
              emissiveIntensity={0.45}
              metalness={0.5}
              roughness={0.2}
            />
          </mesh>
        </Float>
        <Float speed={1.8} floatIntensity={0.3}>
          <mesh position={[0.45, 0.96, -0.35]} rotation={[0.8, 0.2, 0.5]}>
            <boxGeometry args={[0.18, 0.18, 0.18]} />
            <meshStandardMaterial
              color="#a78bfa"
              emissive="#6d28d9"
              emissiveIntensity={0.45}
              metalness={0.5}
              roughness={0.2}
            />
          </mesh>
        </Float>

        <Sparkles
          count={28}
          scale={[5.8, 3.2, 2.5]}
          size={1.6}
          speed={0.25}
          opacity={0.45}
          color="#99f6e4"
        />
        </group>
      </group>
    </>
  );
}

const StaticBridgeFallback: React.FC = () => (
  <div className="hero-3d-fallback" aria-label="Idea to startup bridge illustration">
    <div className="fallback-nodes-row">
      <div className="fallback-node fallback-node-idea">
        <Lightbulb size={22} />
        <span>Student Idea</span>
      </div>
      <div className="fallback-bridge-line">
        <ArrowRight size={18} />
      </div>
      <div className="fallback-node fallback-node-mentor">
        <Users size={22} />
        <span>Matched Mentor</span>
      </div>
      <div className="fallback-bridge-line">
        <ArrowRight size={18} />
      </div>
      <div className="fallback-node fallback-node-launch">
        <Rocket size={22} />
        <span>Next Step</span>
      </div>
    </div>
  </div>
);

export const HeroBridge3D: React.FC = () => {
  const [useStaticFallback, setUseStaticFallback] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const check = () => {
      setUseStaticFallback(mqMotion.matches || window.innerWidth < 720);
    };
    check();
    mqMotion.addEventListener('change', check);
    window.addEventListener('resize', check);
    return () => {
      mqMotion.removeEventListener('change', check);
      window.removeEventListener('resize', check);
    };
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={stageRef} className="hero-3d-stage">
      {/* Subtle atmospheric glow */}
      <div className="hero-3d-glow" aria-hidden="true" />

      {useStaticFallback ? (
        <StaticBridgeFallback />
      ) : (
        <CanvasErrorBoundary fallback={<StaticBridgeFallback />}>
          <div className="hero-3d-canvas-wrap" aria-hidden="true">
            <Canvas
              frameloop={isInView ? 'always' : 'never'}
              dpr={[1, 1.75]}
              camera={{ position: [0, 0.25, 5.4], fov: 42 }}
              gl={{ antialias: true, alpha: true }}
            >
              <BridgeScene isInView={isInView} />
            </Canvas>
          </div>
        </CanvasErrorBoundary>
      )}

      {/* Normal HTML supporting story pills */}
      <div className="hero-3d-hud">
        <div className="hud-pill hud-pill-top">
          <span className="hud-dot hud-dot-indigo" />
          <span>
            <strong>Student Idea</strong> • Concept to Prototype
          </span>
        </div>
        <div className="hud-pill hud-pill-bottom">
          <span className="hud-dot hud-dot-teal" />
          <span>
            <strong>Mentor Bridge</strong> • Transparent INR Fees
          </span>
        </div>
      </div>
    </div>
  );
};
