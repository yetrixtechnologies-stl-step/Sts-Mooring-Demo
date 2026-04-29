import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';

/**
 * Parametric ship hull built from a hand-crafted Catmull-Rom outline that
 * tapers fore and aft, with vertical sides over the parallel-body length.
 * Mapped to Three.js axes — X = along ship, Y = athwartships, Z = up.
 */
function buildHullGeometry(loa, beam, depth, parallelBody, draught) {
  const halfLoa  = loa / 2;
  const halfBeam = beam / 2;
  const halfPB   = parallelBody / 2;
  const noseLen  = halfLoa - halfPB;

  // sheer line — top of bulwark
  const top = depth;          // metres above keel
  const bottom = 0;           // keel

  // Cross-section vertices (outline in XY plane viewed from above), front to back
  const outline = [
    [+halfLoa, 0],                                    // FP nose tip
    [+halfPB + noseLen * 0.40, +halfBeam * 0.65],
    [+halfPB,                  +halfBeam],
    [-halfPB,                  +halfBeam],
    [-halfPB - noseLen * 0.20, +halfBeam * 0.85],
    [-halfLoa, +halfBeam * 0.30],                     // AP stern shoulder stbd
    [-halfLoa, -halfBeam * 0.30],
    [-halfPB - noseLen * 0.20, -halfBeam * 0.85],
    [-halfPB,                  -halfBeam],
    [+halfPB,                  -halfBeam],
    [+halfPB + noseLen * 0.40, -halfBeam * 0.65]
  ];

  const shape = new THREE.Shape();
  shape.moveTo(outline[0][0], outline[0][1]);
  for (let i = 1; i < outline.length; i++) shape.lineTo(outline[i][0], outline[i][1]);
  shape.lineTo(outline[0][0], outline[0][1]);

  const extrude = new THREE.ExtrudeGeometry(shape, {
    depth: top,
    bevelEnabled: true,
    bevelThickness: 0.6,
    bevelSize: 0.4,
    bevelSegments: 2,
    steps: 4
  });
  extrude.rotateX(-Math.PI / 2);    // make extrusion go upward in Z (=Y in three's local coords)
  return extrude;
}

function Superstructure({ ship }) {
  const w = ship.beam * 0.85;
  const l = ship.loa * 0.10;
  const h = 14;
  const x = -ship.loa * 0.32;       // aft third
  return (
    <group position={[x, h / 2 + ship.depth, 0]}>
      <mesh castShadow>
        <boxGeometry args={[l, h, w]} />
        <meshStandardMaterial color="#fafafa" />
      </mesh>
      {/* funnel */}
      <mesh position={[-l * 0.3, h * 0.7, 0]}>
        <cylinderGeometry args={[1.2, 1.5, 6]} />
        <meshStandardMaterial color="#dc2626" />
      </mesh>
      {/* bridge windows */}
      <mesh position={[l * 0.45, h * 0.25, 0]}>
        <boxGeometry args={[0.05, 2.5, w * 0.85]} />
        <meshStandardMaterial color="#1e293b" emissive="#0f172a" />
      </mesh>
    </group>
  );
}

export default function Ship({ placement, label, showLabel = true, opacity = 1 }) {
  const geom = useMemo(
    () => buildHullGeometry(placement.loa, placement.beam, placement.depth, placement.parallelBody, placement.draught),
    [placement.loa, placement.beam, placement.depth, placement.parallelBody, placement.draught]
  );
  const waterline = -placement.draught;        // Z origin = keel; lift hull so waterline = 0

  return (
    <group position={[placement.centerline.x, waterline, placement.centerline.y]}>
      <mesh geometry={geom} castShadow receiveShadow>
        <meshStandardMaterial
          color={placement.color}
          metalness={0.1}
          roughness={0.6}
          transparent={opacity < 1}
          opacity={opacity}
        />
      </mesh>
      <Superstructure ship={placement} />
      {/* manifold marker */}
      <mesh position={[(placement.manifoldFwd - placement.manifoldAft) / 2 - placement.lbp / 2 + placement.manifoldFwd, placement.depth + 1, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 1.5]} />
        <meshStandardMaterial color="#f97316" emissive="#fb923c" />
      </mesh>
      {showLabel && (
        <Html position={[0, placement.depth + 22, 0]} center distanceFactor={300} occlude={false}>
          <div className="ship-label" style={{ color: placement.color }}>{label}</div>
        </Html>
      )}
    </group>
  );
}
