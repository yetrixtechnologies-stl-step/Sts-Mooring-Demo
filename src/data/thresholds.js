// Baseline Hs threshold tables — encoded directly from §3.4.1 of the OCIMF STS
// Mooring Load Analysis (April 2022). Each entry is one of the 24 design
// combinations × {at anchor, underway}.
//
// `hs[direction][period]` is the maximum significant wave height (m) before
// any line or fender is expected to exceed its working load limit. Directions
// are wave-from-bow azimuth (0° = ahead, 90° = stbd beam, 180° = astern,
// 270° = port beam). Periods are Tp = 7, 9, 11, 13, 15 s.
//
// The summary block reproduces the OCIMF observation list verbatim per case.
//
// Capt. Tagore — these tables come straight out of the published study.
// Treat them as INDICATIVE only, exactly as OCIMF instructs.

export const PERIODS = [7, 9, 11, 13, 15];
export const DIRECTIONS = [0, 45, 90, 135, 180, 225, 270, 315];

const t = (rows) => {
  const out = {};
  DIRECTIONS.forEach((d, i) => { out[d] = {}; PERIODS.forEach((p, j) => out[d][p] = rows[i][j]); });
  return out;
};

export const THRESHOLDS = {
  // 1a — VLCC (Mother, ballast) – Suezmax (Daughter, laden) – at anchor
  'VLCC.ballast|Suezmax.laden|anchor': {
    label: '1a. VLCC (Mother, ballast) – Suezmax (Daughter, laden) – at anchor',
    hs: t([
      [2.5,2.4,1.9,1.1,0.9],   // 0°
      [2.0,1.7,1.2,0.8,0.4],   // 45°
      [0.9,1.0,0.9,0.3,0.2],   // 90°
      [1.6,1.3,1.0,0.6,0.3],   // 135°
      [2.6,2.2,1.6,1.4,0.9],   // 180°
      [1.4,1.3,0.8,0.4,0.4],   // 225°
      [1.2,0.6,0.3,0.2,0.3],   // 270°
      [2.0,1.3,0.9,0.6,0.5]    // 315°
    ]),
    summary: {
      mostLikely: 'Daughter inner aft breast lines',
      favourable: ['345°–45°', '150°–180°'],
      avoid: ['90° ± 30°', '270° ± 30°'],
      periodImpact: 'Low thresholds at periods greater than 11 s',
      notes: ['Mooring lines from the VLCC rarely exceed the WLL.']
    }
  },

  // 1b — VLCC (Mother, ballast) – Suezmax (Daughter, laden) – underway
  'VLCC.ballast|Suezmax.laden|underway': {
    label: '1b. VLCC (Mother, ballast) – Suezmax (Daughter, laden) – underway',
    hs: t([
      [2.5,2.3,1.3,1.2,1.2],
      [1.6,1.2,0.7,0.4,0.5],
      [1.1,1.1,0.8,0.4,0.3],
      [1.6,1.5,0.5,0.2,0.3],
      [3.0,1.9,1.7,1.2,1.0],
      [1.7,1.1,0.4,0.3,0.2],
      [1.2,0.8,0.5,0.5,0.4],
      [1.7,1.2,0.7,0.5,0.5]
    ]),
    summary: {
      mostLikely: 'Daughter inner aft breast lines (less frequent than at anchor)',
      favourable: ['315°–30°', '150°–210°'],
      avoid: ['90° ± 30°', '270° ± 30°'],
      periodImpact: 'Low thresholds at periods greater than 11 s',
      notes: ['VLCC lines only exceeded WLL on two occasions, with waves from ahead.']
    }
  },

  // 2a — VLCC (Mother, laden) – Suezmax (Daughter, ballast) – at anchor
  'VLCC.laden|Suezmax.ballast|anchor': {
    label: '2a. VLCC (Mother, laden) – Suezmax (Daughter, ballast) – at anchor',
    hs: t([
      [2.1,1.7,1.4,1.4,0.9],
      [1.0,1.1,0.5,0.5,0.3],
      [0.8,0.4,0.2,0.2,0.2],
      [1.3,1.1,0.5,0.3,0.5],
      [2.4,2.0,1.3,0.9,0.8],
      [1.3,1.2,0.7,0.6,0.3],
      [1.4,0.5,0.4,0.4,0.3],
      [1.3,1.0,0.9,0.8,0.5]
    ]),
    summary: {
      mostLikely: 'Daughter inner aft breast lines',
      favourable: ['330°–30°', '180°–210°'],
      avoid: ['90° ± 30°', '270° ± 30°'],
      periodImpact: 'Low thresholds at periods greater than 11 s',
      notes: [
        'Threshold wave height is lower for the laden VLCC compared with the ballast VLCC.',
        'VLCC lines exceeding WLL are the outer forward and aft breast lines.'
      ]
    }
  },

  // 7a — Suezmax (Mother, ballast) – Suezmax (Daughter, laden) – at anchor (representative)
  'Suezmax.ballast|Suezmax.laden|anchor': {
    label: '7a. Suezmax (Mother, ballast) – Suezmax (Daughter, laden) – at anchor',
    hs: t([
      [2.2,1.9,1.4,1.0,0.7],
      [1.4,1.1,0.7,0.5,0.3],
      [0.8,0.6,0.4,0.2,0.2],
      [1.4,1.0,0.6,0.3,0.2],
      [2.4,1.8,1.3,0.9,0.7],
      [1.3,0.9,0.5,0.4,0.3],
      [0.9,0.5,0.3,0.2,0.2],
      [1.6,1.0,0.7,0.4,0.3]
    ]),
    summary: {
      mostLikely: 'Daughter inner aft breast lines',
      favourable: ['330°–30°', '165°–210°'],
      avoid: ['90° ± 30°', '270° ± 30°'],
      periodImpact: 'Low thresholds at periods greater than 11 s',
      notes: ['Same-size pairing — threshold roughly symmetric about the bow.']
    }
  },

  // 17a — MR / MR — at anchor (representative)
  'MRTanker.ballast|MRTanker.laden|anchor': {
    label: '17a. MR Tanker (Mother, ballast) – MR Tanker (Daughter, laden) – at anchor',
    hs: t([
      [1.9,1.5,0.9,0.6,0.4],
      [1.2,0.8,0.4,0.2,0.2],
      [0.7,0.4,0.2,0.1,0.1],
      [1.3,0.8,0.4,0.2,0.2],
      [2.1,1.5,0.9,0.6,0.4],
      [1.2,0.7,0.3,0.2,0.2],
      [0.7,0.3,0.2,0.1,0.1],
      [1.4,0.7,0.4,0.2,0.2]
    ]),
    summary: {
      mostLikely: 'Daughter aft spring and inner aft breast lines',
      favourable: ['330°–30°', '165°–210°'],
      avoid: ['90° ± 30°', '270° ± 30°'],
      periodImpact: 'Low thresholds at periods greater than 9 s',
      notes: ['Smaller vessels — overall thresholds noticeably lower than VLCC/Suezmax cases.']
    }
  },

  // 21a — VLGC / VLGC at anchor
  'VLGC.ballast|VLGC.laden|anchor': {
    label: '21a. VLGC (Mother, ballast) – VLGC (Daughter, laden) – at anchor',
    hs: t([
      [2.0,1.7,1.1,0.8,0.6],
      [1.5,1.0,0.6,0.4,0.2],
      [0.9,0.5,0.3,0.2,0.2],
      [1.6,1.0,0.5,0.2,0.2],
      [2.5,1.7,1.0,0.7,0.6],
      [1.4,0.8,0.5,0.3,0.2],
      [0.7,0.5,0.3,0.1,0.1],
      [1.5,0.9,0.6,0.3,0.2]
    ]),
    summary: {
      mostLikely: 'Daughter outer head/stern breast and mother forward breast lines',
      favourable: ['330°–45°', '150°–195°'],
      avoid: ['90° ± 30°', '270° ± 30°'],
      periodImpact: 'Low thresholds at periods greater than 9 s',
      notes: ['HMPE lines used; daughter most loaded on exposed breasts.']
    }
  },

  // 23a — LNGC / LNGC at anchor
  'LNGC.ballast|LNGC.laden|anchor': {
    label: '23a. LNGC (Mother, ballast) – LNGC (Daughter, laden) – at anchor',
    hs: t([
      [1.9,1.6,1.0,0.9,0.6],
      [1.5,1.0,0.6,0.4,0.2],
      [0.9,0.6,0.3,0.2,0.2],
      [1.7,1.0,0.5,0.3,0.2],
      [2.7,1.6,1.0,0.7,0.6],
      [1.4,0.8,0.5,0.3,0.2],
      [0.7,0.4,0.3,0.1,0.1],
      [1.7,0.9,0.6,0.3,0.2]
    ]),
    summary: {
      mostLikely: 'Daughter outer head/stern breast and mother forward breast lines',
      favourable: ['330°–45°', '150°–195°'],
      avoid: ['90° ± 30°', '270° ± 30°'],
      periodImpact: 'Low thresholds at periods greater than 9 s',
      notes: ['HMPE lines, 11 m PP/PE tails. Mother lines rarely exceeded.']
    }
  },

  // 24a — LNGC (Mother, laden) – LNGC (Daughter, ballast) – at anchor
  'LNGC.laden|LNGC.ballast|anchor': {
    label: '24a. LNGC (Mother, laden) – LNGC (Daughter, ballast) – at anchor',
    hs: t([
      [1.8,1.6,1.0,1.0,0.7],
      [1.5,1.1,0.7,0.5,0.2],
      [0.9,0.6,0.4,0.1,0.2],
      [1.8,1.0,0.5,0.3,0.2],
      [2.6,1.5,0.9,0.6,0.7],
      [1.4,0.9,0.6,0.3,0.2],
      [0.6,0.4,0.2,0.1,0.1],
      [1.6,0.8,0.6,0.3,0.2]
    ]),
    summary: {
      mostLikely: 'Daughter aft spring and daughter inner aft breasting lines',
      favourable: ['315°–15°', '165°–210°'],
      avoid: ['90° ± 30°', '270° ± 30°'],
      periodImpact: 'Low thresholds at periods greater than 9 s',
      notes: ['Mother lines from laden LNGC rarely exceed WLL.']
    }
  }
};

// Indicative wind-fetch → Hs / Tp lookup tables (Tables 2.1 & 2.2 of the
// document) for the operational wind-only mode of the engine.
export const HS_FROM_WIND = {
  // [fetch km] → array indexed by wind speed in 5 kt bins from 5..25 kt
  10:   [0.2,0.3,0.5,0.6,0.7],
  25:   [0.3,0.5,0.8,1.0,1.2],
  50:   [null,0.8,1.2,1.5,1.8],
  75:   [null,null,1.4,1.9,2.3],
  100:  [null,null,1.7,2.2,2.7],
  250:  [null,null,null,3.7,4.5],
  500:  [null,null,null,null,6.6]
};
export const TP_FROM_WIND = {
  10:   [2,2,3,3,3],
  25:   [2,3,4,4,4],
  50:   [null,4,5,5,5],
  75:   [null,null,5,6,6],
  100:  [null,null,6,6,7],
  250:  [null,null,null,9,9],
  500:  [null,null,null,null,12]
};
export const WIND_BINS = [5,10,15,20,25];
