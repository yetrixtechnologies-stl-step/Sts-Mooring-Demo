import React from 'react';

const ROLE_LABELS = {
  head: 'Head lines',
  stern: 'Stern lines',
  fwdBreast: 'Forward breast',
  aftBreast: 'Aft breast',
  fwdSpring: 'Forward spring',
  aftSpring: 'Aft spring'
};

export default function SummaryPanel({ baseline, source, summary, limiting, lineLoadsByRole, fenderLoads }) {
  return (
    <div className="form-card">
      <h4>Mooring threshold summary</h4>
      <div className="kv">
        <span>Source</span><b>{source === 'lookup' ? 'OCIMF baseline lookup' : source === 'hybrid' ? 'Hybrid (lookup + analytical)' : 'Analytical (MEG4 quasi-static)'}</b>
        <span>Reference</span><b>{baseline}</b>
        <span>Most likely line failure</span><b>{summary?.mostLikely || '—'}</b>
        <span>Favourable wave directions</span><b>{(summary?.favourable || []).join(', ') || '—'}</b>
        <span>Wave directions to avoid</span><b>{(summary?.avoid || []).join(', ') || '—'}</b>
        <span>Period sensitivity</span><b>{summary?.periodImpact || '—'}</b>
      </div>

      {summary?.notes?.length ? (
        <ul className="notes">
          {summary.notes.map((n, i) => <li key={i}>{n}</li>)}
        </ul>
      ) : null}

      <h5 className="mt">Critical line at current environment</h5>
      {limiting ? (
        <div className="callout">
          <span className={limiting.pctWll >= 100 ? 'pill red' : limiting.pctWll >= 80 ? 'pill orange' : 'pill green'}>
            {limiting.pctWll.toFixed(0)} % WLL
          </span>
          <b>{ROLE_LABELS[limiting.role] || limiting.role}</b> — line <code>{limiting.id}</code>, tension {limiting.tension.toFixed(1)} t
        </div>
      ) : <div className="muted">No load data — check inputs.</div>}

      {lineLoadsByRole && (
        <div className="grid-2 mt">
          {Object.entries(lineLoadsByRole).map(([role, max]) => (
            <div key={role} className="bar-row">
              <span className="bar-label">{ROLE_LABELS[role] || role}</span>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${Math.min(120, max)}%`,
                  background: max >= 100 ? '#dc2626' : max >= 80 ? '#f97316' : max >= 50 ? '#facc15' : '#22c55e' }} />
              </div>
              <span className="bar-pct">{max.toFixed(0)}%</span>
            </div>
          ))}
        </div>
      )}

      {fenderLoads && Object.keys(fenderLoads).length > 0 && (
        <>
          <h5 className="mt">Fender loads</h5>
          <div className="grid-2">
            {Object.entries(fenderLoads).map(([id, p]) => (
              <div key={id} className="bar-row">
                <span className="bar-label">{id}</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${Math.min(120, p)}%`,
                    background: p >= 100 ? '#dc2626' : p >= 80 ? '#f97316' : '#0ea5e9' }} />
                </div>
                <span className="bar-pct">{p.toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="muted small mt">
        Reference: OCIMF, <i>Mooring Load Analysis during Ship to Ship Transfer Operations</i>, First edition April 2022.
        Indicative results — always combine with vessel-specific MSMP and live metocean forecast.
      </div>
    </div>
  );
}
