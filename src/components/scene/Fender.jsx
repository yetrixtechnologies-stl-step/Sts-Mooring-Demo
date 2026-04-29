import React from 'react';
import { Html } from '@react-three/drei';

/** Pneumatic fender — cylinder oriented athwartships (across Y). */
export default function Fender({ x, y, z = 0, lengthM, diameterM, loadPct = 0, label }) {
  const colour = loadPct > 90 ? '#dc2626' : loadPct > 60 ? '#f59e0b' : loadPct > 30 ? '#facc15' : '#0ea5e9';
  return (
    <group position={[x, z + diameterM / 2, y]} rotation={[0, 0, Math.PI / 2]}>
      <mesh castShadow>
        <cylinderGeometry args={[diameterM / 2, diameterM / 2, lengthM, 24]} />
        <meshStandardMaterial color={colour} metalness={0.05} roughness={0.7} />
      </mesh>
      {/* end caps */}
      <mesh position={[0,  lengthM / 2 + 0.08, 0]}>
        <cylinderGeometry args={[diameterM / 2 * 0.8, diameterM / 2 * 0.8, 0.15, 16]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
      <mesh position={[0, -lengthM / 2 - 0.08, 0]}>
        <cylinderGeometry args={[diameterM / 2 * 0.8, diameterM / 2 * 0.8, 0.15, 16]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
      {label && (
        <Html position={[0, 0, 0]} center distanceFactor={350}>
          <div className="fender-label">{label}<br/><span style={{ fontSize: 9 }}>{loadPct.toFixed(0)} %</span></div>
        </Html>
      )}
    </group>
  );
}
