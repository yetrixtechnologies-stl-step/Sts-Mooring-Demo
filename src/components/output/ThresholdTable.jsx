import React from 'react';
import { DIRECTIONS, PERIODS } from '../../data/thresholds.js';

const cellColor = (hs) => {
  if (hs == null) return '#f1f5f9';
  if (hs >= 2.0) return '#bbf7d0';
  if (hs >= 1.5) return '#d9f99d';
  if (hs >= 1.0) return '#fde68a';
  if (hs >= 0.5) return '#fdba74';
  return '#fca5a5';
};

export default function ThresholdTable({ hsTable }) {
  if (!hsTable) return null;
  return (
    <div className="threshold-table-wrap">
      <table className="threshold-table">
        <thead>
          <tr>
            <th rowSpan="2">Wave dir<br/>(° from bow)</th>
            <th colSpan={PERIODS.length}>Wave period Tp (s)</th>
          </tr>
          <tr>{PERIODS.map(p => <th key={p}>{p}</th>)}</tr>
        </thead>
        <tbody>
          {DIRECTIONS.map(d => (
            <tr key={d}>
              <th>{d}°</th>
              {PERIODS.map(p => (
                <td key={p} style={{ background: cellColor(hsTable[d][p]) }}>
                  {hsTable[d][p].toFixed(1)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="legend small">
        Maximum significant wave height H<sub>s</sub> (m) — exceeding it indicates increased risk of line / fender failure.
      </div>
    </div>
  );
}
