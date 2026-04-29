import React from 'react';
import { SHIP_LIBRARY, LOAD_CONDITIONS } from '../../data/ships.js';

/** Form for one ship — preset selector + editable particulars. */
export default function ShipForm({ title, value, onChange }) {
  const ship = SHIP_LIBRARY[value.type];
  const cond = ship?.[value.condition] || {};

  function setField(key, v) { onChange({ ...value, [key]: v }); }
  function setOverride(key, v) {
    onChange({ ...value, overrides: { ...(value.overrides || {}), [key]: v } });
  }
  const o = (key) => value.overrides?.[key] ?? ship?.[key] ?? cond?.[key];

  return (
    <div className="form-card">
      <h4>{title}</h4>
      <div className="grid-2">
        <label>Ship type
          <select value={value.type} onChange={e => setField('type', e.target.value)}>
            {Object.entries(SHIP_LIBRARY).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </label>
        <label>Loading condition
          <select value={value.condition} onChange={e => setField('condition', e.target.value)}>
            {LOAD_CONDITIONS.filter(c => ship?.[c]).map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label>LOA (m)
          <input type="number" value={o('loa') ?? ''} onChange={e => setOverride('loa', +e.target.value)} />
        </label>
        <label>LBP (m)
          <input type="number" value={o('lbp') ?? ''} onChange={e => setOverride('lbp', +e.target.value)} />
        </label>
        <label>Beam (m)
          <input type="number" step="0.1" value={o('beam') ?? ''} onChange={e => setOverride('beam', +e.target.value)} />
        </label>
        <label>Moulded depth (m)
          <input type="number" step="0.1" value={o('depth') ?? ''} onChange={e => setOverride('depth', +e.target.value)} />
        </label>
        <label>Draught (m)
          <input type="number" step="0.1" value={value.draughtOverride ?? cond.draught ?? ''}
            onChange={e => setField('draughtOverride', +e.target.value)} />
        </label>
        <label>Displacement (t)
          <input type="number" value={cond.displacement ?? ''} readOnly />
        </label>
        <label>Parallel body (m)
          <input type="number" step="0.1" value={cond.parallelBody ?? ''} readOnly />
        </label>
        <label>Block coefficient C<sub>b</sub>
          <input type="number" step="0.01" value={cond.cb ?? ''} readOnly />
        </label>
      </div>
      <div className="muted small">Defaults from OCIMF Tables 3.1a/b. Overrides apply to 3D view & analytical engine.</div>
    </div>
  );
}
