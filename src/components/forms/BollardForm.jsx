import React from 'react';

/** Editor for ad-hoc bollard positions on either ship (or shore in berth mode). */
export default function BollardForm({ value, onChange, label }) {
  function setItem(idx, partial) {
    onChange(value.map((x, i) => i === idx ? { ...x, ...partial } : x));
  }
  function add() {
    onChange([...value, { id: `B${value.length + 1}`, xFraction: 0.5, side: 'inner' }]);
  }
  function remove(i) { onChange(value.filter((_, idx) => idx !== i)); }

  return (
    <div className="form-card">
      <h4>Bollards — {label}</h4>
      <table className="data-table">
        <thead>
          <tr><th>ID</th><th>x (× LBP from FP)</th><th>Side</th><th></th></tr>
        </thead>
        <tbody>
          {value.map((b, i) => (
            <tr key={i}>
              <td><input value={b.id} onChange={e => setItem(i, { id: e.target.value })} /></td>
              <td><input type="number" step="0.01" value={b.xFraction} onChange={e => setItem(i, { xFraction: +e.target.value })} /></td>
              <td>
                <select value={b.side} onChange={e => setItem(i, { side: e.target.value })}>
                  <option value="inner">inner (mooring side)</option>
                  <option value="outer">outer</option>
                </select>
              </td>
              <td><button onClick={() => remove(i)}>×</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <button onClick={add} className="mt">+ Add bollard</button>
      <div className="muted small mt">Default ship bollards (FP, FP+, ¼, ¾, AP, AP+) are added automatically — list extras here only.</div>
    </div>
  );
}
