import React from 'react';
import { HS_FROM_WIND, TP_FROM_WIND, WIND_BINS } from '../../data/thresholds.js';
import { fetchLiveEnvironment } from '../../lib/liveWeather.js';

/** Wind / current / waves / mode / water depth / ship separation. */
export default function EnvironmentForm({ value, onChange }) {
  const [loading, setLoading] = React.useState(false);
  const feed = value.liveFeed || {};

  function set(key, v) {
    onChange({ ...value, [key]: v });
  }

  function setLiveFeed(patch) {
    onChange({
      ...value,
      liveFeed: { ...feed, ...patch }
    });
  }

  // Auto-fill Hs / Tp from Tables 2.1 & 2.2
  function applyWindToWaves() {
    const fetch = value.fetchKm || 25;
    const wsBin = WIND_BINS.findIndex((w) => w === value.windSpeedKt) >= 0
      ? WIND_BINS.indexOf(value.windSpeedKt)
      : Math.min(WIND_BINS.length - 1, Math.max(0, Math.round(((value.windSpeedKt || 10) - 5) / 5)));
    const fetchKey = Object.keys(HS_FROM_WIND).reduce((a, b) =>
      Math.abs(+a - fetch) < Math.abs(+b - fetch) ? a : b);
    const hs = HS_FROM_WIND[fetchKey][wsBin];
    const tp = TP_FROM_WIND[fetchKey][wsBin];
    if (hs != null) onChange({ ...value, hs, tp });
  }

  async function hydrateFromFeed() {
    setLoading(true);
    setLiveFeed({ status: 'loading', error: '' });

    try {
      const result = await fetchLiveEnvironment({
        query: feed.query,
        latitude: feed.latitude,
        longitude: feed.longitude,
        headingDeg: value.headingDeg
      });

      onChange({
        ...value,
        windSpeedKt: result.windSpeedKt,
        windDirDeg: result.windDirDeg,
        hs: result.hs,
        tp: result.tp,
        waveDirDeg: result.waveDirDeg,
        currentSpeedKt: result.currentSpeedKt,
        currentDirDeg: result.currentDirDeg,
        liveFeed: {
          ...feed,
          query: result.query,
          latitude: result.latitude,
          longitude: result.longitude,
          locationName: result.locationName,
          timezone: result.timezone,
          source: result.source,
          observedAt: result.observedAt,
          lastUpdated: new Date().toISOString(),
          status: 'ready',
          error: ''
        }
      });
    } catch (error) {
      setLiveFeed({
        status: 'error',
        error: error.message || 'Unable to fetch live metocean data.'
      });
    } finally {
      setLoading(false);
    }
  }

  const statusClass = feed.status === 'ready'
    ? 'status-pill ok'
    : feed.status === 'error'
      ? 'status-pill bad'
      : feed.status === 'loading'
        ? 'status-pill busy'
        : 'status-pill';

  const statusLabel = feed.status === 'ready'
    ? 'Live data ready'
    : feed.status === 'error'
      ? 'Feed error'
      : feed.status === 'loading'
        ? 'Fetching live data'
        : 'Awaiting fetch';

  return (
    <div className="form-card">
      <h4>Environment & operation</h4>

      <div className="live-feed-card">
        <div className="live-feed-head">
          <div>
            <div className="live-feed-title">Live metocean feed</div>
            <div className="muted small">
              Pulls live wind from Open-Meteo Weather and wave/current data from Open-Meteo Marine, then leaves every field editable.
            </div>
          </div>
          <button className="primary" disabled={loading} onClick={hydrateFromFeed}>
            {loading ? 'Fetching...' : 'Fetch live feed'}
          </button>
        </div>

        <div className="grid-2">
          <label>Port / anchorage search
            <input
              type="text"
              value={feed.query || ''}
              placeholder="Singapore STS Anchorage"
              onChange={(e) => setLiveFeed({ query: e.target.value })}
            />
          </label>
          <label>Vessel heading (deg true)
            <input type="number" value={value.headingDeg ?? 0} onChange={(e) => set('headingDeg', +e.target.value)} />
          </label>
          <label>Latitude
            <input
              type="number"
              step="0.0001"
              value={feed.latitude ?? ''}
              onChange={(e) => setLiveFeed({ latitude: e.target.value === '' ? '' : +e.target.value })}
            />
          </label>
          <label>Longitude
            <input
              type="number"
              step="0.0001"
              value={feed.longitude ?? ''}
              onChange={(e) => setLiveFeed({ longitude: e.target.value === '' ? '' : +e.target.value })}
            />
          </label>
        </div>

        <div className="live-feed-meta">
          <span className={statusClass}>{statusLabel}</span>
          {feed.locationName ? <span>{feed.locationName}</span> : null}
          {feed.observedAt ? <span>Observed {new Date(feed.observedAt).toLocaleString()}</span> : null}
          {feed.lastUpdated ? <span>Applied {new Date(feed.lastUpdated).toLocaleString()}</span> : null}
        </div>
        {feed.error ? <div className="form-error">{feed.error}</div> : null}
        <div className="muted small mt">
          Live-feed directions arrive as true-north headings and are converted into this tool&apos;s degrees-from-bow fields using vessel heading.
        </div>
      </div>

      <div className="grid-2">
        <label>Mode
          <select value={value.mode} onChange={(e) => set('mode', e.target.value)}>
            <option value="sts">Ship-to-Ship (STS)</option>
            <option value="berth">Ship alongside Berth</option>
          </select>
        </label>
        <label>Operation type
          <select value={value.opType} onChange={(e) => set('opType', e.target.value)}>
            <option value="anchor">At anchor</option>
            <option value="underway">Underway</option>
          </select>
        </label>

        <label>Wind speed (kt)
          <input type="number" value={value.windSpeedKt} onChange={(e) => set('windSpeedKt', +e.target.value)} />
        </label>
        <label>Wind direction (deg from bow)
          <input type="number" value={value.windDirDeg} onChange={(e) => set('windDirDeg', +e.target.value)} />
        </label>
        <label>Fetch (km)
          <input type="number" value={value.fetchKm} onChange={(e) => set('fetchKm', +e.target.value)} />
        </label>
        <label>&nbsp;
          <button className="primary" onClick={applyWindToWaves}>Use OCIMF Tables 2.1 & 2.2</button>
        </label>

        <label>Wave Hs (m)
          <input type="number" step="0.1" value={value.hs} onChange={(e) => set('hs', +e.target.value)} />
        </label>
        <label>Wave Tp (s)
          <input type="number" step="0.5" value={value.tp} onChange={(e) => set('tp', +e.target.value)} />
        </label>
        <label>Wave direction (deg from bow)
          <input type="number" value={value.waveDirDeg} onChange={(e) => set('waveDirDeg', +e.target.value)} />
        </label>

        <label>Current speed (kt)
          <input type="number" step="0.1" value={value.currentSpeedKt} onChange={(e) => set('currentSpeedKt', +e.target.value)} />
        </label>
        <label>Current direction (deg from bow)
          <input type="number" value={value.currentDirDeg} onChange={(e) => set('currentDirDeg', +e.target.value)} />
        </label>

        <label>Water depth (m)
          <input type="number" value={value.waterDepth} onChange={(e) => set('waterDepth', +e.target.value)} />
        </label>
        <label>Ship separation (m)
          <input type="number" step="0.5" value={value.separation} onChange={(e) => set('separation', +e.target.value)} />
        </label>
      </div>
    </div>
  );
}
