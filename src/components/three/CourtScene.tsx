import { Suspense } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import PadelCourt from './PadelCourt';
import RallyBall from './RallyBall';

/** Gentle cinematic camera sway (and a fixed, well-framed pose when reduced). */
function Rig({ reduced }: { reduced: boolean }) {
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (reduced) {
      state.camera.position.set(1.2, 6.2, 15.5);
    } else {
      state.camera.position.x = Math.sin(t * 0.14) * 1.7;
      state.camera.position.y = 6.2 + Math.sin(t * 0.22) * 0.3;
      state.camera.position.z = 15.5;
    }
    state.camera.lookAt(0, 0.2, 0);
  });
  return null;
}

/** The WebGL padel-court scene used behind the hero. */
export default function CourtScene({ reduced }: { reduced: boolean }) {
  return (
    <Canvas
      frameloop={reduced ? 'demand' : 'always'}
      dpr={[1, 1.75]}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 5.7, 15.5], fov: 42, near: 0.1, far: 60 }}
      onCreated={({ scene }) => {
        scene.fog = new THREE.Fog('#07080d', 16, 34);
      }}
    >
      <color attach="background" args={['#07080d']} />
      <ambientLight intensity={0.45} color="#8ea6c8" />
      <directionalLight position={[6, 12, 8]} intensity={0.8} color="#ffffff" />
      <pointLight position={[-9, 6, 5]} intensity={40} distance={34} color="#22d3ee" />
      <pointLight position={[9, 6, -5]} intensity={40} distance={34} color="#a855f7" />
      <pointLight position={[0, 5, 3]} intensity={16} distance={22} color="#a3e635" />

      <Suspense fallback={null}>
        <PadelCourt />
        <RallyBall reduced={reduced} />
        <Sparkles count={44} scale={[20, 7, 11]} position={[0, 3, 0]} size={2.2} speed={reduced ? 0 : 0.3} color="#a3e635" opacity={0.5} />
      </Suspense>

      <Rig reduced={reduced} />

      <EffectComposer>
        <Bloom intensity={0.9} luminanceThreshold={0.22} luminanceSmoothing={0.9} mipmapBlur radius={0.7} />
        <Vignette eskil={false} offset={0.28} darkness={0.75} />
      </EffectComposer>
    </Canvas>
  );
}
