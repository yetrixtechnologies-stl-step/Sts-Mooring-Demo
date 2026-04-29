import React, { useMemo, useState } from 'react';

import { useStore } from './store.js';
import { SHIP_LIBRARY } from './data/ships.js';
import { FENDER_LIBRARY, QUAY_FENDER_LIBRARY } from './data/fenders.js';
import { ROPE_TYPES } from './data/ropes.js';

import { placeShip, defaultBollards, defaultLines } from './lib/geometry.js';
import { environmentalForce, distributeLoad, limitingLine } from './lib/analytics.js';
import { computeThresholds } from './lib/lookup.js';

import Scene3D from './components/scene/Scene3D.jsx';
import ShipForm from './components/forms/ShipForm.jsx';
import RopeForm from './components/forms/RopeForm.jsx';
import FenderForm from './components/forms/FenderForm.jsx';
import BollardForm from './components/forms/BollardForm.jsx';
import EnvironmentForm from './components/forms/EnvironmentForm.jsx';
import PolarPlot from './components/output/PolarPlot.jsx';
import ThresholdTable from './components/output/ThresholdTable.jsx';
import SummaryPanel from './components/output/SummaryPanel.jsx';

const TABS = [
  { id: 'ships',   label: 'Ship particulars' },
  { id: 'ropes',   label: 'Ropes & arrangement' },
  { id: 'fenders', label: 'Fenders' },
  { id: 'bollards',label: 'Bollards' },
  { id: 'env',     label: 'Environment' }
];

export default function App() {
  const s = useStore();
  const [tab, setTab] = useState('ships');

  // Build placements ----------------------------------------------------
  const motherShip = SHIP_LIBRARY[s.mother.type];
  const daughterShip = SHIP_LIBRARY[s.daughter.type];
  const motherPlacement = useMemo(
    () => placeShip(motherShip,   s.mother.condition,   'mother',   s.env.separation, 0),
    [motherShip, s.mother.condition, s.env.separation]
  );
  const daughterPlacement = useMemo(
    () => placeShip(daughterShip, s.daughter.condition, 'daughter', s.env.separation, 0),
    [daughterShip, s.daughter.condition, s.env.separation]
  );

  // Bollards (defaults + extras) ---------------------------------------
  const motherBollards = useMemo(() => {
    const def = defaultBollards(motherPlacement);
    const extra = s.bollardsExtraMother.map(b => ({
      id: 'm-' + b.id,
      x: motherPlacement.aftX + b.xFraction * motherPlacement.lbp,
      y: motherPlacement.centerline.y + (b.side === 'inner' ? motherPlacement.boardSide : -motherPlacement.boardSide) * (motherPlacement.beam / 2),
      z: motherPlacement.freeboardLaden,
      side: b.side
    }));
    return [...def, ...extra];
  }, [motherPlacement, s.bollardsExtraMother]);

  const daughterBollards = useMemo(() => {
    const def = defaultBollards(daughterPlacement);
    const extra = s.bollardsExtraDaughter.map(b => ({
      id: 'd-' + b.id,
      x: daughterPlacement.aftX + b.xFraction * daughterPlacement.lbp,
      y: daughterPlacement.centerline.y + (b.side === 'inner' ? daughterPlacement.boardSide : -daughterPlacement.boardSide) * (daughterPlacement.beam / 2),
      z: daughterPlacement.freeboardLaden,
      side: b.side
    }));
    return [...def, ...extra];
  }, [daughterPlacement, s.bollardsExtraDaughter]);

  // Mooring lines ------------------------------------------------------
  const lines = useMemo(
    () => defaultLines(motherPlacement, daughterPlacement, s.daughterRope.arrangement),
    [motherPlacement, daughterPlacement, s.daughterRope.arrangement]
  );

  // Fenders in world coordinates --------------------------------------
  const fenders = useMemo(() => {
    const lib = s.mode === 'berth' ? QUAY_FENDER_LIBRARY : FENDER_LIBRARY;
    return s.fenderConfig.items.map(f => {
      const F = lib[f.type] || FENDER_LIBRARY.PNEU_9X45;
      return {
        id: f.id,
        x: motherPlacement.aftX + f.xFraction * motherPlacement.lbp,
        y: 0,
        z: 0,
        lengthM: F.lengthM || F.heightM,
        diameterM: F.diameterM || (F.heightM * 0.6),
        rated: F.rated,
        type: f.type
      };
    });
  }, [s.fenderConfig, s.mode, motherPlacement.aftX, motherPlacement.lbp]);

  // Compute current loads (analytical, for the live env) --------------
  const dRopeForEngine = {
    type: s.daughterRope.ropeType, mbl: s.daughterRope.mbl,
    diameterMm: s.daughterRope.diameterMm
  };
  const force = useMemo(
    () => environmentalForce(daughterPlacement, s.env, s.env.waveDirDeg),
    [daughterPlacement, s.env]
  );
  const lineLoadResult = useMemo(
    () => distributeLoad(force, lines, dRopeForEngine),
    [force, lines, dRopeForEngine.type, dRopeForEngine.mbl]
  );
  const lineLoads = useMemo(() => Object.fromEntries(lineLoadResult.map(r => [r.id, r.pctWll])), [lineLoadResult]);
  const lineLoadsByRole = useMemo(() => {
    const acc = {};
    for (const r of lineLoadResult) {
      acc[r.role] = Math.max(acc[r.role] || 0, r.pctWll);
    }
    return acc;
  }, [lineLoadResult]);
  const limiting = useMemo(() =>
    limitingLine(s.env, daughterPlacement, lines, dRopeForEngine, s.env.waveDirDeg),
    [s.env, daughterPlacement, lines, dRopeForEngine.type, dRopeForEngine.mbl]
  );

  // Fender loads (very simplified — share of net Fy across in-contact fenders)
  const fenderLoads = useMemo(() => {
    const totalFy = Math.abs(force.fy);
    const lib = s.mode === 'berth' ? QUAY_FENDER_LIBRARY : FENDER_LIBRARY;
    const inContact = fenders.filter(f => Math.abs(f.x - motherPlacement.centerline.x) < motherPlacement.lbp / 2);
    if (!inContact.length) return {};
    const share = totalFy / inContact.length;
    const map = {};
    inContact.forEach(f => {
      const rated = (lib[f.type] && lib[f.type].rated) || 567;
      map[f.id] = (share / rated) * 100;
    });
    return map;
  }, [force, fenders, s.mode, motherPlacement.centerline.x, motherPlacement.lbp]);

  // Polar / threshold table (lookup + analytical hybrid) ---------------
  const thresholdResult = useMemo(() => computeThresholds({
    mother:   { type: s.mother.type,   condition: s.mother.condition },
    daughter: { type: s.daughter.type, condition: s.daughter.condition, placement: daughterPlacement },
    env: s.env, mode: s.env.opType, lines, daughterRope: dRopeForEngine
  }), [s.mother, s.daughter, s.env, daughterPlacement, lines, dRopeForEngine.type, dRopeForEngine.mbl]);

  // Render --------------------------------------------------------------
  return (
    <div className="app">
      <header className="app-header">
        <div>
          <div className="app-title">STS Mooring Load Analysis — 3D Tool</div>
          <div className="app-sub">Reverse-engineered from OCIMF <i>Mooring Load Analysis during Ship to Ship Transfer Operations</i> (April 2022)</div>
        </div>
        <div className="header-actions">
          <button className={s.mode === 'sts' ? 'primary' : ''} onClick={() => s.setMode('sts')}>STS</button>
          <button className={s.mode === 'berth' ? 'primary' : ''} onClick={() => s.setMode('berth')}>Ship-to-Berth</button>
        </div>
      </header>

      <main className="app-grid">
        {/* LEFT — control panel ----------------------------------- */}
        <section className="panel left">
          <nav className="tabs">
            {TABS.map(t => (
              <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>{t.label}</button>
            ))}
          </nav>

          {tab === 'ships' && (
            <>
              <ShipForm title="Ship A — Mother (alongside)" value={s.mother}   onChange={s.setMother} />
              {s.mode === 'sts' && <ShipForm title="Ship B — Daughter (offshore)" value={s.daughter} onChange={s.setDaughter} />}
            </>
          )}
          {tab === 'ropes' && (
            <>
              <RopeForm title="Mother lines"   value={s.motherRope}   onChange={s.setMotherRope} />
              {s.mode === 'sts' && <RopeForm title="Daughter lines" value={s.daughterRope} onChange={s.setDaughterRope} />}
            </>
          )}
          {tab === 'fenders' && (
            <FenderForm value={s.fenderConfig} onChange={s.setFenderConfig} mode={s.mode} />
          )}
          {tab === 'bollards' && (
            <>
              <BollardForm value={s.bollardsExtraMother} onChange={s.setBollardsExtraMother} label="Mother — extras" />
              {s.mode === 'sts' && <BollardForm value={s.bollardsExtraDaughter} onChange={s.setBollardsExtraDaughter} label="Daughter — extras" />}
            </>
          )}
          {tab === 'env' && (
            <EnvironmentForm value={s.env} onChange={s.setEnv} />
          )}
        </section>

        {/* CENTER — 3D scene -------------------------------------- */}
        <section className="panel center">
          <Scene3D
            mother={motherPlacement}
            daughter={s.mode === 'sts' ? daughterPlacement : null}
            lines={s.mode === 'sts' ? lines : []}
            lineLoads={lineLoads}
            fenders={fenders}
            fenderLoads={fenderLoads}
            bollardsMother={motherBollards}
            bollardsDaughter={s.mode === 'sts' ? daughterBollards : []}
            env={s.env}
            mode={s.mode}
          />
          <div className="scene-hud">
            <span>Drag = orbit · Wheel = zoom · Right-drag = pan</span>
          </div>
        </section>

        {/* RIGHT — outputs ---------------------------------------- */}
        <section className="panel right">
          <div className="form-card">
            <h4>Mooring threshold polar plot</h4>
            <PolarPlot hsTable={thresholdResult.hs} />
          </div>
          <div className="form-card">
            <h4>Threshold H<sub>s</sub> table</h4>
            <ThresholdTable hsTable={thresholdResult.hs} />
          </div>
          <SummaryPanel
            baseline={thresholdResult.baseline}
            source={thresholdResult.source}
            summary={thresholdResult.summary}
            limiting={limiting}
            lineLoadsByRole={lineLoadsByRole}
            fenderLoads={fenderLoads}
          />
        </section>
      </main>

      <footer className="app-footer">
        Mother {motherShip.label} · {s.mother.condition} · Draught {(s.mother.draughtOverride ?? motherShip[s.mother.condition].draught).toFixed(1)} m &nbsp;|&nbsp;
        {s.mode === 'sts' ? <>Daughter {daughterShip.label} · {s.daughter.condition} · Draught {(s.daughter.draughtOverride ?? daughterShip[s.daughter.condition].draught).toFixed(1)} m &nbsp;|&nbsp;</> : ''}
        Wind {s.env.windSpeedKt} kt @ {s.env.windDirDeg}° · Hs {s.env.hs} m / Tp {s.env.tp} s @ {s.env.waveDirDeg}° · {s.env.opType}
      </footer>
    </div>
  );
}
