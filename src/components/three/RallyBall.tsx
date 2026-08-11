import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Trail } from '@react-three/drei';

/**
 * A padel ball that plays an endless rally: gravity pulls it down, it bounces
 * off the floor, and when it reaches a back wall it is "hit" back with an
 * upward impulse and a little sideways variation. A lime trail follows it —
 * the thematic "energy / value" motif.
 */
export default function RallyBall({ reduced }: { reduced: boolean }) {
  const ref = useRef<THREE.Mesh>(null!);
  const sim = useRef({
    pos: new THREE.Vector3(-7, 1.6, 0),
    vel: new THREE.Vector3(9, 2.4, 1.4),
  });

  useFrame((_, delta) => {
    if (reduced || !ref.current) return;
    const dt = Math.min(delta, 0.033);
    const g = 14;
    const r = 0.3;
    const endX = 8.6;
    const endZ = 4.3;
    const { pos, vel } = sim.current;

    vel.y -= g * dt;
    pos.addScaledVector(vel, dt);

    if (pos.y < r) {
      pos.y = r;
      vel.y = Math.max(Math.abs(vel.y) * 0.7, 3.0);
    }
    if (pos.x > endX && vel.x > 0) {
      pos.x = endX;
      vel.x = -Math.abs(vel.x);
      vel.y = 5.6;
      vel.z = (Math.random() - 0.5) * 3.2;
    }
    if (pos.x < -endX && vel.x < 0) {
      pos.x = -endX;
      vel.x = Math.abs(vel.x);
      vel.y = 5.6;
      vel.z = (Math.random() - 0.5) * 3.2;
    }
    if (pos.z > endZ) {
      pos.z = endZ;
      vel.z = -Math.abs(vel.z);
    }
    if (pos.z < -endZ) {
      pos.z = -endZ;
      vel.z = Math.abs(vel.z);
    }
    ref.current.position.copy(pos);
  });

  return (
    <Trail width={2.4} length={7} color={'#a3e635'} attenuation={(w) => w * w}>
      <mesh ref={ref} position={reduced ? [0, 1.7, 0] : [-7, 1.6, 0]}>
        <sphereGeometry args={[0.3, 24, 24]} />
        <meshStandardMaterial color="#d7ff6b" emissive="#a3e635" emissiveIntensity={2.6} roughness={0.35} toneMapped={false} />
      </mesh>
    </Trail>
  );
}
