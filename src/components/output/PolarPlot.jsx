import React from 'react';
import { DIRECTIONS, PERIODS } from '../../data/thresholds.js';

/** OCIMF-style polar plot — Hs vs wave direction, one curve per Tp.
 *  Pure SVG so it renders crisply at any size and is print-friendly. */
const TP_COLOURS = {
  7:  '#0ea5e9',
  9:  '#22c55e',
  11: '#f59e0b',
  13: '#ef4444',
  15: '#8b5cf6'
};

export default function PolarPlot({ hsTable, size = 380 }) {
  if (!hsTable) return <div>—</div>;
  const cx = size / 2, cy = size / 2;
  const maxHs = 3;
  const r = (hs) => (Math.min(maxHs, Math.max(0, hs)) / maxHs) * (size / 2 - 32);

  const polar = (deg, rr) => {
    // OCIMF polar plot: 0° at top (bow), clockwise.
    const rad = (deg - 90) * Math.PI / 180;
    return { x: cx + rr * Math.cos(rad), y: cy + rr * Math.sin(rad) };
  };

  const grid = [0.5, 1, 1.5, 2, 2.5, 3];

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="polar-plot">
      {/* concentric circles */}
      {grid.map(v => (
        <g key={v}>
          <circle cx={cx} cy={cy} r={r(v)} fill="none" stroke="#cbd5e1" strokeDasharray="2 3" />
          <text x={cx + 4} y={cy - r(v) + 3} fontSize="9" fill="#64748b">{v} m</text>
        </g>
      ))}
      {/* radial spokes */}
      {DIRECTIONS.map(d => {
        const p = polar(d, r(maxHs));
        return (
          <g key={d}>
            <line x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="#e2e8f0" />
            <text x={polar(d, r(maxHs) + 14).x} y={polar(d, r(maxHs) + 14).y} fontSize="11" textAnchor="middle" dominantBaseline="middle" fill="#0f172a">{d}°</text>
          </g>
        );
      })}

      {/* curves — one per Tp */}
      {PERIODS.map(tp => {
        const pts = DIRECTIONS.map(d => polar(d, r(hsTable[d][tp])));
        // close the polygon
        const closed = [...pts, pts[0]];
        const path = closed.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
        return (
          <g key={tp}>
            <path d={path} fill="none" stroke={TP_COLOURS[tp]} strokeWidth="2" strokeLinejoin="round" opacity="0.9" />
            {pts.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r="2.6" fill={TP_COLOURS[tp]} />
            ))}
          </g>
        );
      })}

      {/* legend */}
      <g transform={`translate(${size - 88}, 12)`}>
        {PERIODS.map((tp, i) => (
          <g key={tp} transform={`translate(0, ${i * 14})`}>
            <line x1="0" y1="6" x2="14" y2="6" stroke={TP_COLOURS[tp]} strokeWidth="2.5" />
            <text x="18" y="9" fontSize="11" fill="#0f172a">Tp = {tp}s</text>
          </g>
        ))}
      </g>
    </svg>
  );
}
