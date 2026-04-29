// Design ship characteristics — encoded directly from
// OCIMF "Mooring Load Analysis during Ship to Ship Transfer Operations"
// (April 2022), Tables 3.1a and 3.1b.
// Capt. Tagore — please always validate trial inputs against your own ship's
// specific Mooring System Management Plan (MSMP) before use.

export const SHIP_LIBRARY = {
  VLCC: {
    label: 'VLCC (300k DWT)',
    dwt: 318325,
    loa: 333.1,
    lbp: 319,
    beam: 60.1,
    depth: 30.4,
    builtYear: 2009,
    laden:   { draught: 22.6, cb: 0.84, displacement: 364452, parallelBody: 157.6, manifoldFwd: 77.1, manifoldAft: 80.6, lcg: 149.8, kg: 16.8, kxx: 19.2, kyy: 79.8, kzz: 79.8, gm: 7.5 },
    ballast: { draught:  9.6, cb: 0.77, displacement: 140834, parallelBody: 130.8, manifoldFwd: 77.1, manifoldAft: 54.1, lcg: 154.6, kg: 10.5, kxx: 22.2, kyy: 79.8, kzz: 79.8, gm: 23.2 },
    partLaden: { draught: 15.0, cb: 0.80, displacement: 240000, parallelBody: 145.0, manifoldFwd: 77.1, manifoldAft: 70.0, lcg: 152.0, kg: 14.0, kxx: 20.5, kyy: 79.8, kzz: 79.8, gm: 12.0 },
    rope:  { type: 'IWRC', diameterMm: 42, mbl: 115 },
    tail:  { material: 'PP/PPE Mix', diameterMm: 100, lengthM: 11, mbl: 142 },
    wllPct: 55,
    color: '#94a3b8'
  },
  Suezmax: {
    label: 'Suezmax (160k DWT)',
    dwt: 150037,
    loa: 274.2,
    lbp: 263,
    beam: 48,
    depth: 22.4,
    builtYear: 2004,
    laden:   { draught: 16.02, cb: 0.85, displacement: 172719, parallelBody: 150.7, manifoldFwd: 78.1, manifoldAft: 72.6, lcg: 124.4, kg: 14.0, kxx: 16,   kyy: 66, kzz: 66, gm: 7.0 },
    ballast: { draught:  8.18, cb: 0.68, displacement:  70363, parallelBody: 137.9, manifoldFwd: 78.1, manifoldAft: 59.8, lcg: 124.0, kg: 10.0, kxx: 18.5, kyy: 66, kzz: 66, gm: 18.6 },
    rope:  { type: 'IWRC', diameterMm: 34, mbl: 80 },
    tail:  { material: 'PP/PPE Mix', diameterMm: 80, lengthM: 11, mbl: 110 },
    wllPct: 55,
    color: '#a3b8d8'
  },
  Aframax: {
    label: 'Aframax (120k DWT)',
    dwt: 115711,
    loa: 249.9,
    lbp: 242,
    beam: 44,
    depth: 21.2,
    builtYear: 2017,
    laden:   { draught: 15.22, cb: 0.83, displacement: 135023, parallelBody: 129.8, manifoldFwd: 67.7, manifoldAft: 62.1, lcg: 113.4, kg: 12.3, kxx: 14.5, kyy: 58.1, kzz: 58.1, gm: 5.0 },
    ballast: { draught:  6.78, cb: 0.76, displacement:  54550, parallelBody: 113.7, manifoldFwd: 67.7, manifoldAft: 46.1, lcg: 114.8, kg:  9.2, kxx: 16.3, kyy: 62.9, kzz: 62.9, gm: 17.1 },
    rope:  { type: 'HMPE', diameterMm: 36, mbl: 83 },
    tail:  { material: 'Nylon', diameterMm: 80, lengthM: 11, mbl: 114 },
    wllPct: 50,
    color: '#b8d4ec'
  },
  MRTanker: {
    label: 'MR Tanker (55k DWT)',
    dwt: 49997,
    loa: 182.5,
    lbp: 175,
    beam: 32.23,
    depth: 19.05,
    builtYear: 2011,
    laden:   { draught: 13.05, cb: 0.83, displacement: 60765, parallelBody: 91, manifoldFwd: 41, manifoldAft: 50, lcg: 84.6, kg: 10.8, kxx: 10.6, kyy: 42, kzz: 42, gm: 3.0 },
    ballast: { draught:  7.14, cb: 0.78, displacement: 31295, parallelBody: 81, manifoldFwd: 41, manifoldAft: 40, lcg: 82.2, kg:  9.1, kxx: 12.0, kyy: 45.5, kzz: 45.5, gm: 8.2 },
    rope:  { type: 'PP/PPE Mix', diameterMm: 56, mbl: 68 },
    tail:  { material: '—', diameterMm: 0, lengthM: 0, mbl: 0 },
    wllPct: 50,
    color: '#cfe0f3'
  },
  Coastal: {
    label: 'Coastal Tanker (25k DWT)',
    dwt: 24790,
    loa: 165.2,
    lbp: 155,
    beam: 26.7,
    depth: 13.6,
    builtYear: 2017,
    laden:   { draught: 9.80, cb: 0.81, displacement: 32943, parallelBody: 90.2, manifoldFwd: 45.4, manifoldAft: 44.9, lcg: 75.2, kg: 8.2, kxx:  8.8, kyy: 37.2, kzz: 37.2, gm: 2.9 },
    ballast: { draught: 6.62, cb: 0.77, displacement: 21018, parallelBody: 87.8, manifoldFwd: 40.8, manifoldAft: 47,   lcg: 72.9, kg: 7.8, kxx:  9.9, kyy: 40.3, kzz: 40.3, gm: 7.2 },
    rope:  { type: 'PP/PPE Mix', diameterMm: 65, mbl: 52 },
    tail:  { material: '—', diameterMm: 0, lengthM: 0, mbl: 0 },
    wllPct: 50,
    color: '#dde9f6'
  },
  VLGC: {
    label: 'VLGC (80,000 m³)',
    dwt: 55133,
    loa: 230,
    lbp: 219,
    beam: 36.6,
    depth: 21.7,
    builtYear: 2016,
    laden:   { draught: 11.58, cb: 0.80, displacement: 74634, parallelBody: 115.8, manifoldFwd: 53.6, manifoldAft: 62.2, lcg: 114.1, kg: 12.2, kxx: 11.2, kyy: 50.8, kzz: 51.2, gm: 3.4 },
    ballast: { draught:  6.80, cb: 0.75, displacement: 40889, parallelBody:  97.8, manifoldFwd: 46.6, manifoldAft: 51.2, lcg: 115.6, kg: 11.4, kxx: 13.5, kyy: 57.6, kzz: 58.3, gm: 6.6 },
    rope:  { type: 'IWRC', diameterMm: 32, mbl: 65 },
    tail:  { material: 'PP/PPE Mix', diameterMm: 60, lengthM: 11, mbl: 81.2 },
    wllPct: 55,
    color: '#fef3c7'
  },
  LNGC: {
    label: 'LNGC (174,000 m³)',
    dwt: 94442,
    loa: 295,
    lbp: 282.9,
    beam: 46.4,
    depth: 26.5,
    builtYear: 2018,
    laden:   { draught: 11.5, cb: 0.77, displacement: 119436, parallelBody: 163.7, manifoldFwd: 70.8, manifoldAft: 92.8, lcg: 140.6, kg: 16.7, kxx: 14.7, kyy: 67.3, kzz: 67.9, gm: 3.6 },
    ballast: { draught:  9.4, cb: 0.76, displacement:  95691, parallelBody: 155.1, manifoldFwd: 68.0, manifoldAft: 87.1, lcg: 138.7, kg: 12.7, kxx: 18.2, kyy: 71.6, kzz: 72.7, gm: 7.9 },
    rope:  { type: 'HMPE', diameterMm: 40, mbl: 135 },
    tail:  { material: 'PP/PE Mix', diameterMm: 88, lengthM: 11, mbl: 190 },
    wllPct: 50,
    color: '#fde68a'
  }
};

// Canonical OCIMF mooring arrangement notation:
//   H–FB–AB–S = Head lines – Forward Breast – Aft Breast – Stern lines
// Springs are laid in addition; default 2-2 (fwd & aft).
export const MOORING_ARRANGEMENTS = {
  // Mother ships in STS — typically reduced complement (head + stern only),
  // because the side away from daughter is "open sea".
  motherDefault:  { head: 4, fwdBreast: 0, aftBreast: 0, stern: 2, fwdSpring: 2, aftSpring: 2, label: '4–0–0–2 (+ springs)' },
  // Daughter ships — full breast complement to spread side load on fenders.
  daughterDefault:{ head: 4, fwdBreast: 2, aftBreast: 2, stern: 4, fwdSpring: 2, aftSpring: 2, label: '4–2–2–4 (+ springs)' }
};

export const LOAD_CONDITIONS = ['laden', 'ballast', 'partLaden'];
