// Mooring line / tail catalogue — Table 3.2 of the OCIMF STS Mooring Load
// Analysis (April 2022) plus axial-stiffness data taken from MEG4 Annex A
// (typical EA values for the relevant cordage at 1 % strain).
//
// EA is expressed in tonnes-force per unit strain (i.e. force needed to
// stretch the line by 100 %). For a line with EA = 1500 t and length 50 m,
// 1 % strain (0.5 m elongation) requires 15 t.

export const ROPE_TYPES = {
  IWRC: {
    label: 'Steel Wire Rope (IWRC, 6 × 36)',
    wllPctOfMbl: 55,
    eaPerMbl: 35,            // EA ≈ 35 × MBL (very stiff)
    color: '#475569',
    description: 'Independent Wire Rope Core. High strength, very low stretch (~0.5 % at WLL). Always pair with a synthetic tail.'
  },
  HMPE: {
    label: 'HMPE (Dyneema / Spectra)',
    wllPctOfMbl: 50,
    eaPerMbl: 28,
    color: '#0ea5e9',
    description: 'Ultra-high molecular weight polyethylene. High strength-to-weight, low stretch (~1 % at WLL). Susceptible to cyclic creep & heat.'
  },
  POLYESTER: {
    label: 'Polyester (PES)',
    wllPctOfMbl: 50,
    eaPerMbl: 18,
    color: '#10b981',
    description: 'Excellent fatigue and wet performance. Moderate stretch (~3 % at WLL). Often used as tail material.'
  },
  PP_PES_MIX: {
    label: 'Polyprop / Polyester Mix',
    wllPctOfMbl: 50,
    eaPerMbl: 12,
    color: '#84cc16',
    description: 'Common cordage. Floats; reasonable abrasion resistance. Higher stretch (~5 % at WLL).'
  },
  NYLON: {
    label: 'Nylon (Polyamide)',
    wllPctOfMbl: 50,
    eaPerMbl: 8,
    color: '#f59e0b',
    description: 'Very high stretch/energy absorption (~10 % at WLL). Excellent shock-load tail material.'
  }
};

// Default tail lengths per OCIMF MEG4 §A.6.3 — keep in sync with ship presets.
export const DEFAULT_TAIL_LENGTH_M = 11;

// Helper — convert (rope type, MBL) into the WLL value used to draw thresholds.
export function wllOf(rope) {
  const t = ROPE_TYPES[rope.type] || ROPE_TYPES.PP_PES_MIX;
  return rope.mbl * (t.wllPctOfMbl / 100);
}

// Helper — axial stiffness EA (tonnes-force).
export function eaOf(rope) {
  const t = ROPE_TYPES[rope.type] || ROPE_TYPES.PP_PES_MIX;
  return rope.mbl * t.eaPerMbl;
}
