import React, { useMemo } from 'react';
import * as THREE from 'three';

/**
 * Catenary-shaped mooring line between bollard A and B. The catenary depth
 * (sag) scales with line length so longer lines hang more.
 *
 * `loadPct` colours the line: green ≤30 %, yellow 30–60, orange 60–90, red >90.
 */
export default function MooringLine({ a, b, loadPct = 0, role }) {
  const points = useMemo(() => {
    const start = new THREE.Vector3(a.x, a.z, a.y);
    const end   = new THREE.Vector3(b.x, b.z, b.y);
    const len   = start.distanceTo(end);
    const sag   = -Math.min(0.6, len / 80);   // m sag at midpoint
    const mid   = start.clone().lerp(end, 0.5).add(new THREE.Vector3(0, sag, 0));
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    return curve.getPoints(20);
  }, [a.x, a.y, a.z, b.x, b.y, b.z]);

  const colour =
    loadPct > 90 ? '#dc2626' :
    loadPct > 60 ? '#f97316' :
    loadPct > 30 ? '#facc15' : '#22c55e';
  const radius = role && (role.includes('Spring') || role === 'spring') ? 0.06 : 0.08;

  // Build a TubeGeometry along the curve so the line looks like rope
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points);
    return new THREE.TubeGeometry(curve, 24, radius, 8, false);
  }, [points, radius]);

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial color={colour} roughness={0.8} />
    </mesh>
  );
}
