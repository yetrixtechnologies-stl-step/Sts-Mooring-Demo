import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/** Animated low-poly sea surface — gentle Gerstner-like vertical sway. */
export default function Water({ size = 1200, segments = 80, hs = 0.5, tp = 8, dirDeg = 90 }) {
  const meshRef = useRef();
  const original = useRef();

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const geo = mesh.geometry;
    if (!original.current) original.current = geo.attributes.position.array.slice();
    const t = clock.getElapsedTime();
    const k  = (2 * Math.PI) / Math.max(20, tp * 8);
    const w  = (2 * Math.PI) / Math.max(2, tp);
    const dx = Math.cos(dirDeg * Math.PI / 180);
    const dy = Math.sin(dirDeg * Math.PI / 180);
    const arr = geo.attributes.position.array;
    for (let i = 0; i < arr.length; i += 3) {
      const x = original.current[i];
      const z = original.current[i + 2];
      arr[i + 1] = (hs / 2) * Math.sin(k * (x * dx + z * dy) - w * t);
    }
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
  });

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[size, size, segments, segments]} />
      <meshStandardMaterial
        color="#0c4a6e"
        metalness={0.2}
        roughness={0.55}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
