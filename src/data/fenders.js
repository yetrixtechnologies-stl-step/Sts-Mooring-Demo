// Pneumatic primary fender library — based on the OCIMF STS Mooring Load
// Analysis (April 2022) §2.1 fender limits, plus typical Yokohama / Trelleborg
// pneumatic 50 kPa Mk II catalogue figures so that the analytical engine has
// realistic stiffness curves to work with.
//
// Reaction forces stated in the OCIMF document:
//   9.0 m × 4.5 m  →  567 t
//   6.0 m × 3.3 m  →  220 t

export const FENDER_LIBRARY = {
  PNEU_9X45: {
    label: 'Pneumatic 9.0 m × 4.5 m (Yokohama 50 kPa)',
    diameterM: 4.5,
    lengthM: 9.0,
    rated: 567,            // tonnes — design reaction force
    energyKnm: 1620,       // kN·m at 60 % deflection
    initialContactPct: 0,
    maxDeflectionPct: 60
  },
  PNEU_6X33: {
    label: 'Pneumatic 6.0 m × 3.3 m (Yokohama 50 kPa)',
    diameterM: 3.3,
    lengthM: 6.0,
    rated: 220,
    energyKnm: 540,
    initialContactPct: 0,
    maxDeflectionPct: 60
  },
  PNEU_45X9_HP: {
    label: 'Pneumatic 4.5 m × 9.0 m High-Pressure (80 kPa)',
    diameterM: 4.5,
    lengthM: 9.0,
    rated: 815,
    energyKnm: 2400,
    initialContactPct: 0,
    maxDeflectionPct: 60
  },
  FOAM_3X6: {
    label: 'Foam-filled 3.0 m × 6.0 m',
    diameterM: 3.0,
    lengthM: 6.0,
    rated: 195,
    energyKnm: 460,
    initialContactPct: 0,
    maxDeflectionPct: 60
  }
};

// Default fender layout used in the OCIMF study — four primary fenders evenly
// distributed along the parallel mid-body, plus optional secondary fenders at
// bow/stern. Positions are expressed as a fraction of mother-ship LBP measured
// from FP, so they scale with ship size.
export const DEFAULT_FENDER_LAYOUT = [
  { id: 'F1', xFraction: 0.18, type: 'PNEU_9X45', secondary: false },
  { id: 'F2', xFraction: 0.39, type: 'PNEU_9X45', secondary: false },
  { id: 'F3', xFraction: 0.61, type: 'PNEU_9X45', secondary: false },
  { id: 'F4', xFraction: 0.82, type: 'PNEU_9X45', secondary: false }
];

// Quay fenders (ship-to-berth mode) — typical cone fenders.
export const QUAY_FENDER_LIBRARY = {
  CONE_SCN1300: { label: 'Cone SCN 1300 (E2.0)', heightM: 1.3, rated: 195,  energyKnm: 510 },
  CONE_SCN1600: { label: 'Cone SCN 1600 (E2.0)', heightM: 1.6, rated: 290,  energyKnm: 780 },
  CONE_SCN2000: { label: 'Cone SCN 2000 (E2.0)', heightM: 2.0, rated: 460,  energyKnm: 1240 }
};
