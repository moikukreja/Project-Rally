import * as THREE from 'three';
import { MeshReflectorMaterial } from '@react-three/drei';

/** A painted court line (thin emissive box lying on the floor). */
function Line({ position, size, color = '#eaf2ff' }: { position: [number, number, number]; size: [number, number, number]; color?: string }) {
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.45} toneMapped={false} />
    </mesh>
  );
}

/** An emissive frame member for the glass cage. */
function Frame({ position, size, color, intensity = 1.6 }: { position: [number, number, number]; size: [number, number, number]; color: string; intensity?: number }) {
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={intensity} toneMapped={false} />
    </mesh>
  );
}

/** A transparent glass panel. */
function Glass({ position, args, rotation = [0, 0, 0] }: { position: [number, number, number]; args: [number, number]; rotation?: [number, number, number] }) {
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={args} />
      <meshPhysicalMaterial color="#bfe9ff" transparent opacity={0.07} roughness={0} metalness={0} side={THREE.DoubleSide} />
    </mesh>
  );
}

/**
 * A stylised padel court: reflective blue surface, painted lines, a glowing
 * glass cage (cyan ends, violet sides) and a centre net. Dimensions echo a
 * real 20m × 10m court, scaled 1 unit = 1 metre.
 */
export default function PadelCourt() {
  const cyan = '#22d3ee';
  const violet = '#a855f7';

  return (
    <group>
      {/* Reflective court floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 10]} />
        <MeshReflectorMaterial
          mirror={0.45}
          resolution={512}
          mixBlur={1}
          mixStrength={2.4}
          blur={[300, 90]}
          roughness={0.85}
          depthScale={1.1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.3}
          color="#0b2c42"
          metalness={0.55}
        />
      </mesh>

      {/* Court lines */}
      <group position={[0, 0.02, 0]}>
        <Line position={[0, 0, 5]} size={[20, 0.03, 0.09]} />
        <Line position={[0, 0, -5]} size={[20, 0.03, 0.09]} />
        <Line position={[-10, 0, 0]} size={[0.09, 0.03, 10]} />
        <Line position={[10, 0, 0]} size={[0.09, 0.03, 10]} />
        {/* service lines 3m from each back wall */}
        <Line position={[7, 0, 0]} size={[0.08, 0.03, 10]} />
        <Line position={[-7, 0, 0]} size={[0.08, 0.03, 10]} />
        {/* centre service lines */}
        <Line position={[3.5, 0, 0]} size={[7, 0.03, 0.08]} />
        <Line position={[-3.5, 0, 0]} size={[7, 0.03, 0.08]} />
      </group>

      {/* Glass panels */}
      <Glass position={[10, 2, 0]} args={[10, 4]} rotation={[0, Math.PI / 2, 0]} />
      <Glass position={[-10, 2, 0]} args={[10, 4]} rotation={[0, Math.PI / 2, 0]} />
      <Glass position={[0, 1.5, 5]} args={[20, 3]} />
      <Glass position={[0, 1.5, -5]} args={[20, 3]} />

      {/* Glowing cage frames */}
      {/* end top rails + posts (cyan) */}
      <Frame position={[10, 4, 0]} size={[0.14, 0.14, 10]} color={cyan} />
      <Frame position={[-10, 4, 0]} size={[0.14, 0.14, 10]} color={cyan} />
      {([[10, 5], [10, -5], [-10, 5], [-10, -5]] as const).map(([x, z], i) => (
        <Frame key={i} position={[x, 2, z]} size={[0.14, 4, 0.14]} color={cyan} />
      ))}
      {/* side top rails (violet) */}
      <Frame position={[0, 3, 5]} size={[20, 0.12, 0.12]} color={violet} intensity={1.15} />
      <Frame position={[0, 3, -5]} size={[20, 0.12, 0.12]} color={violet} intensity={1.15} />

      {/* Net */}
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[0.05, 0.9, 10]} />
        <meshStandardMaterial color="#0a0f16" transparent opacity={0.75} />
      </mesh>
      <Frame position={[0, 0.9, 0]} size={[0.09, 0.05, 10]} color="#eaf2ff" />
      <Frame position={[0, 0.5, 5]} size={[0.13, 1, 0.13]} color="#dfe8f5" />
      <Frame position={[0, 0.5, -5]} size={[0.13, 1, 0.13]} color="#dfe8f5" />
    </group>
  );
}
