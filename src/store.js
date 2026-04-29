import { create } from 'zustand';
import { SHIP_LIBRARY, MOORING_ARRANGEMENTS } from './data/ships.js';
import { DEFAULT_FENDER_LAYOUT, FENDER_LIBRARY } from './data/fenders.js';
import { DEFAULT_TAIL_LENGTH_M } from './data/ropes.js';

function defaultRope(shipKey) {
  const s = SHIP_LIBRARY[shipKey];
  return {
    ropeType: ({ IWRC: 'IWRC', HMPE: 'HMPE', 'PP/PPE Mix': 'PP_PES_MIX' }[s.rope.type]) || 'PP_PES_MIX',
    diameterMm: s.rope.diameterMm,
    mbl: s.rope.mbl,
    tailLengthM: s.tail.lengthM || DEFAULT_TAIL_LENGTH_M,
    tailMaterial: s.tail.material,
    tailMbl: s.tail.mbl,
    arrangement: { ...MOORING_ARRANGEMENTS.daughterDefault }
  };
}

const motherDefault = (key = 'VLCC') => ({
  type: key, condition: 'ballast', overrides: {}, draughtOverride: null
});
const daughterDefault = (key = 'Suezmax') => ({
  type: key, condition: 'laden', overrides: {}, draughtOverride: null
});

export const useStore = create((set, get) => ({
  mode: 'sts',                       // 'sts' | 'berth'
  mother:   motherDefault('VLCC'),
  daughter: daughterDefault('Suezmax'),

  motherRope: { ...defaultRope('VLCC'), arrangement: { ...MOORING_ARRANGEMENTS.motherDefault } },
  daughterRope: defaultRope('Suezmax'),

  bollardsExtraMother: [],
  bollardsExtraDaughter: [],

  fenderConfig: { items: DEFAULT_FENDER_LAYOUT },

  env: {
    mode: 'sts',
    opType: 'anchor',
    headingDeg: 0,
    windSpeedKt: 15, windDirDeg: 90,
    fetchKm: 25,
    hs: 0.8, tp: 9.0, waveDirDeg: 90,
    currentSpeedKt: 0.5, currentDirDeg: 90,
    waterDepth: 25,
    separation: 4.5,
    liveFeed: {
      query: 'Singapore STS Anchorage',
      latitude: 1.264,
      longitude: 103.82,
      locationName: 'Singapore STS Anchorage',
      timezone: 'Asia/Singapore',
      source: 'Open-Meteo',
      status: 'idle',
      lastUpdated: null,
      observedAt: null,
      error: ''
    }
  },

  setMode: (mode) => set((s) => ({ mode, env: { ...s.env, mode } })),
  setMother: (mother) => set({ mother }),
  setDaughter: (daughter) => set({ daughter }),
  setMotherRope: (motherRope) => set({ motherRope }),
  setDaughterRope: (daughterRope) => set({ daughterRope }),
  setEnv: (env) => set({ env }),
  setFenderConfig: (fenderConfig) => set({ fenderConfig }),
  setBollardsExtraMother: (bollardsExtraMother) => set({ bollardsExtraMother }),
  setBollardsExtraDaughter: (bollardsExtraDaughter) => set({ bollardsExtraDaughter })
}));
