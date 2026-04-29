import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, GizmoHelper, GizmoViewport } from '@react-three/drei';

import Ship from './Ship.jsx';
import Berth from './Berth.jsx';
import Bollard from './Bollard.jsx';
import Fender from './Fender.jsx';
import MooringLine from './MooringLine.jsx';
import Water from './Water.jsx';

/** Wave-direction compass arrow at scene origin. */
function WindArrow({ dirDeg, label = 'WAVES' }) {
  const r = 60, c = Math.cos(dirDeg * Math.PI / 180), s = Math.sin(dirDeg * Math.PI / 180);
  return (
    <group position={[0, 0.5, 0]}>
      <mesh rotation={[0, -dirDeg * Math.PI / 180, 0]}>
        <coneGeometry args={[2, 8]} />
        <meshStandardMaterial color="#22d3ee" />
      </mesh>
      <mesh position={[c * r * 0.5, 0, s * r * 0.5]}>
        <boxGeometry args={[r, 0.2, 0.6]} />
        <meshStandardMaterial color="#22d3ee" transparent opacity={0.4} />
      </mesh>
    </group>
  );
}

export default function Scene3D({
  mother, daughter, lines = [], lineLoads = {}, fenders = [], fenderLoads = {},
  bollardsMother = [], bollardsDaughter = [], env = {}, mode = 'sts'
}) {
  const camPos = [mother ? mother.loa * 0.6 : 200, 90, 220];
  return (
    <Canvas
      shadows
      camera={{ position: camPos, fov: 35, near: 0.5, far: 5000 }}
      style={{ width: '100%', height: '100%', background: 'linear-gradient(180deg,#0f172a 0%,#082f49 60%,#0c4a6e 100%)' }}
    >
      <ambientLight intensity={0.55} />
      <directionalLight
        position={[200, 220, 120]}
        intensity={1.0}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={1000}
        shadow-camera-left={-400}
        shadow-camera-right={400}
        shadow-camera-top={400}
        shadow-camera-bottom={-400}
      />

      <Water size={1500} hs={env.hs ?? 0.5} tp={env.tp ?? 8} dirDeg={env.waveDirDeg ?? 90} />

      {mother && <Ship placement={mother} label={mother.label + ' (Mother)'} />}
      {mode === 'sts' && daughter && <Ship placement={daughter} label={daughter.label + ' (Daughter)'} />}
      {mode === 'berth' && <Berth length={Math.max(300, (mother?.loa || 250) * 1.2)} />}

      {bollardsMother.map(b => (
        <Bollard key={b.id} b={b} label={null} highlight={false} />
      ))}
      {bollardsDaughter.map(b => (
        <Bollard key={b.id} b={b} label={null} highlight={false} />
      ))}

      {fenders.map(f => (
        <Fender key={f.id} x={f.x} y={f.y} z={f.z}
          lengthM={f.lengthM} diameterM={f.diameterM}
          loadPct={fenderLoads[f.id] || 0}
          label={f.id}
        />
      ))}

      {lines.map(L => (
        <MooringLine key={L.id} a={L.a} b={L.b} role={L.role}
          loadPct={lineLoads[L.id] || 0} />
      ))}

      <WindArrow dirDeg={env.waveDirDeg ?? 90} />

      <ContactShadows position={[0, -0.05, 0]} opacity={0.35} scale={400} blur={2.5} far={200} />
      <Environment preset="sunset" />
      <OrbitControls makeDefault enableDamping dampingFactor={0.08} target={[0, 5, 0]} />
      <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
        <GizmoViewport axisColors={['#ef4444', '#22c55e', '#3b82f6']} labelColor="white" />
      </GizmoHelper>
    </Canvas>
  );
}
