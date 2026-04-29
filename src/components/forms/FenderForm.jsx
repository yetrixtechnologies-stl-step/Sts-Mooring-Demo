import React from 'react';
import { FENDER_LIBRARY, QUAY_FENDER_LIBRARY } from '../../data/fenders.js';

export default function FenderForm({ value, onChange, mode }) {
  const lib = mode === 'berth' ? QUAY_FENDER_LIBRARY : FENDER_LIBRARY;

  function setItem(idx, partial) {
    const next = value.items.map((x, i) => i === idx ? { ...x, ...partial } : x);
    onChange({ ...value, items: next });
  }
  function add() {
    const id = `F${value.items.length + 1}`;
    onChange({ ...value, items: [...value.items, { id, xFraction: 0.5, type: Object.keys(lib)[0], secondary: false }] });
  }
  function remove(i) {
    onChange({ ...value, items: value.items.filter((_, idx) => idx !== i) });
  }

  return (
    <div className="form-card">
      <h4>Fenders ({mode === 'berth' ? 'shore' : 'pneumatic primary'})</h4>
      <table className="data-table">
        <thead>
          <tr><th>ID</th><th>Position (× LBP from FP)</th><th>Type</th><th>Rated (t)</th><th>2°</th><th></th></tr>
        </thead>
        <tbody>
          {value.items.map((f, i) => (
            <tr key={f.id}>
              <td><input value={f.id} onChange={e => setItem(i, { id: e.target.value })} /></td>
              <td>
                <input type="number" step="0.01" min="0" max="1"
                  value={f.xFraction} onChange={e => setItem(i, { xFraction: +e.target.value })} />
              </td>
              <td>
                <select value={f.type} onChange={e => setItem(i, { type: e.target.value })}>
                  {Object.entries(lib).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </td>
              <td>{lib[f.type]?.rated ?? '—'}</td>
              <td>
                <input type="checkbox" checked={f.secondary}
                  onChange={e => setItem(i, { secondary: e.target.checked })} />
              </td>
              <td><button onClick={() => remove(i)}>×</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <button onClick={add} className="mt">+ Add fender</button>
      <div className="muted small mt">
        OCIMF reference: 9.0 × 4.5 m pneumatic = 567 t reaction; 6.0 × 3.3 m pneumatic = 220 t reaction.
      </div>
    </div>
  );
}
