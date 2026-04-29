import React from 'react';

/** A simple jetty face — long concrete deck with piles. Used in
 *  Ship-to-Berth mode in place of the second ship. */
export default function Berth({ length = 350, width = 18, deckHeight = 4, color = '#cbd5e1' }) {
  // place along Y = -25 by default
  return (
    <group position={[0, deckHeight / 2, -25]}>
      <mesh receiveShadow castShadow>
        <boxGeometry args={[length, deckHeight, width]} />
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>
      {/* fascia stripe */}
      <mesh position={[0, 0, width / 2 + 0.02]}>
        <planeGeometry args={[length, deckHeight * 0.4]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      {/* piles */}
      {Array.from({ length: 9 }).map((_, i) => {
        const x = -length / 2 + (i + 0.5) * (length / 9);
        return (
          <mesh key={i} position={[x, -3, 0]}>
            <cylinderGeometry args={[0.6, 0.6, 8, 10]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
        );
      })}
    </group>
  );
}
