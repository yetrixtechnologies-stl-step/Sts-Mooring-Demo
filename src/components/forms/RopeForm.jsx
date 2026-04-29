import React from 'react';
import { ROPE_TYPES } from '../../data/ropes.js';
import { MOORING_ARRANGEMENTS } from '../../data/ships.js';

/** Mooring arrangement + rope properties for one ship. */
export default function RopeForm({ title, value, onChange }) {
  function set(key, v) { onChange({ ...value, [key]: v }); }
  function setArr(key, v) { onChange({ ...value, arrangement: { ...value.arrangement, [key]: v } }); }
  const a = value.arrangement;

  return (
    <div className="form-card">
      <h4>{title}</h4>
      <div className="grid-2">
        <label>Rope type
          <select value={value.ropeType} onChange={e => set('ropeType', e.target.value)}>
            {Object.entries(ROPE_TYPES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </label>
        <label>Diameter (mm)
          <input type="number" value={value.diameterMm} onChange={e => set('diameterMm', +e.target.value)} />
        </label>
        <label>MBL (t)
          <input type="number" value={value.mbl} onChange={e => set('mbl', +e.target.value)} />
        </label>
        <label>Tail length (m)
          <input type="number" value={value.tailLengthM} onChange={e => set('tailLengthM', +e.target.value)} />
        </label>
        <label>Tail material
          <input type="text" value={value.tailMaterial} onChange={e => set('tailMaterial', e.target.value)} />
        </label>
        <label>Tail MBL (t)
          <input type="number" value={value.tailMbl} onChange={e => set('tailMbl', +e.target.value)} />
        </label>
      </div>

      <h5 className="mt">Mooring arrangement (H – FB – AB – S, plus springs)</h5>
      <div className="grid-2">
        <label>Head lines
          <input type="number" min="0" value={a.head} onChange={e => setArr('head', +e.target.value)} />
        </label>
        <label>Stern lines
          <input type="number" min="0" value={a.stern} onChange={e => setArr('stern', +e.target.value)} />
        </label>
        <label>Forward breast
          <input type="number" min="0" value={a.fwdBreast} onChange={e => setArr('fwdBreast', +e.target.value)} />
        </label>
        <label>Aft breast
          <input type="number" min="0" value={a.aftBreast} onChange={e => setArr('aftBreast', +e.target.value)} />
        </label>
        <label>Forward spring
          <input type="number" min="0" value={a.fwdSpring} onChange={e => setArr('fwdSpring', +e.target.value)} />
        </label>
        <label>Aft spring
          <input type="number" min="0" value={a.aftSpring} onChange={e => setArr('aftSpring', +e.target.value)} />
        </label>
      </div>

      <div className="row mt">
        <button onClick={() => onChange({ ...value, arrangement: { ...MOORING_ARRANGEMENTS.motherDefault } })}>
          Mother default 4-0-0-2
        </button>
        <button onClick={() => onChange({ ...value, arrangement: { ...MOORING_ARRANGEMENTS.daughterDefault } })}>
          Daughter default 4-2-2-4
        </button>
      </div>

      <div className="muted small">
        WLL = {ROPE_TYPES[value.ropeType]?.wllPctOfMbl}% of MBL = <b>{(value.mbl * (ROPE_TYPES[value.ropeType]?.wllPctOfMbl ?? 50) / 100).toFixed(1)} t</b>.
        EA ≈ {(ROPE_TYPES[value.ropeType]?.eaPerMbl * value.mbl).toFixed(0)} t · /strain.
      </div>
    </div>
  );
}
