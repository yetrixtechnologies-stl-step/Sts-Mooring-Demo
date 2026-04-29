import React from 'react';
import { Html } from '@react-three/drei';

/**
 * Bitt / cleat — a stubby double-T post. Z-up world; we map (b.x, b.z, b.y)
 * because Three.js uses Y-up by default and we keep the rest of the scene
 * rotated to match maritime convention.
 */
export default function Bollard({ b, label, highlight }) {
  return (
    <group position={[b.x, b.z, b.y]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.55, 0.7, 1.2, 14]} />
        <meshStandardMaterial color={highlight ? '#fbbf24' : '#1f2937'} metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.65, 0]} castShadow>
        <cylinderGeometry args={[0.85, 0.55, 0.4, 14]} />
        <meshStandardMaterial color={highlight ? '#fbbf24' : '#111827'} metalness={0.5} roughness={0.4} />
      </mesh>
      {label && (
        <Html position={[0, 2.2, 0]} center distanceFactor={400}>
          <div className="bollard-label">{label}</div>
        </Html>
      )}
    </group>
  );
}
