// Quasi-static mooring load engine (analytical fallback).
// Inspired by OCIMF MEG4 §3 and the basic environmental-criteria force
// formulae in the OCIMF Predictions of Wind and Current Loads on VLCCs (1994).
//
// This is a SIMPLIFIED engine — its purpose is to give the user a
// physically-reasonable response to "what if" changes (extra lines,
// different rope grade, larger fenders, etc.) when the requested
// configuration is not in the embedded lookup table.
//
// It is NOT a substitute for a full dynamic mooring analysis.

import { eaOf, wllOf } from '../data/ropes.js';
import { lineLength } from './geometry.js';

const RHO_AIR   = 1.225;     // kg/m³
const RHO_WATER = 1025;      // kg/m³
const G         = 9.81;
const KNOT      = 0.5144;    // m/s

// Wind/current drag coefficients — tanker family, beam-on (max). For
// other directions we apply a sin² law which is good enough for screening.
const CY_WIND_BEAM    = 0.95;   // lateral wind drag coefficient
const CX_WIND_HEAD    = 0.55;   // longitudinal wind drag coefficient
const CY_CURRENT_BEAM = 0.75;
const CX_CURRENT_HEAD = 0.10;
const CD_WAVE_DRIFT   = 0.8;    // mean wave drift, beam-on, deep water

/** Lateral exposed area above water (m²) — projected sail area. */
function sailAreaSide(ship) {
  const freeboard = ship.depth - ship.draught;
  // approximate superstructure adds 6 % of LOA × 12 m to a tanker, 18 % to gas carrier
  const superstructure = ship.loa * 0.06 * 12;
  return ship.loa * freeboard + superstructure;
}
function sailAreaFront(ship) {
  const freeboard = ship.depth - ship.draught;
  return ship.beam * freeboard + ship.beam * 8; // bridge front
}
function submergedSide(ship)  { return ship.lbp * ship.draught; }
function submergedFront(ship) { return ship.beam * ship.draught; }

function vec(angleDeg) {
  const r = angleDeg * Math.PI / 180;
  return { c: Math.cos(r), s: Math.sin(r) };
}

/**
 * Total environmental force on a single ship, returned as longitudinal Fx
 * (towards bow positive) and lateral Fy (towards mother positive). Tonnes-force.
 */
export function environmentalForce(shipPlacement, env, waveDirDeg) {
  const ship = shipPlacement;
  const windAngle    = (env.windDirDeg ?? 90) - 0;
  const currentAngle = (env.currentDirDeg ?? 90) - 0;

  const Vw = (env.windSpeedKt || 0) * KNOT;
  const Vc = (env.currentSpeedKt || 0) * KNOT;
  const Hs = env.hs || 0;

  const w = vec(windAngle);
  const c = vec(currentAngle);

  // Wind force (kN → tonnes by /9.81)
  const Fw_long = 0.5 * RHO_AIR * Vw * Vw * sailAreaFront(ship) * CX_WIND_HEAD * w.c / 1000 / 9.81;
  const Fw_lat  = 0.5 * RHO_AIR * Vw * Vw * sailAreaSide(ship)  * CY_WIND_BEAM * w.s / 1000 / 9.81;

  // Current
  const Fc_long = 0.5 * RHO_WATER * Vc * Vc * submergedFront(ship) * CX_CURRENT_HEAD * c.c / 1000 / 9.81;
  const Fc_lat  = 0.5 * RHO_WATER * Vc * Vc * submergedSide(ship)  * CY_CURRENT_BEAM * c.s / 1000 / 9.81;

  // Wave drift force — proportional to Hs². Direction = waveDirDeg.
  const wv = vec(waveDirDeg ?? 90);
  const driftBeam   = CD_WAVE_DRIFT * RHO_WATER * G * (Hs * Hs) * ship.lbp / 4 / 1000 / 9.81;
  const driftHead   = 0.25 * driftBeam;
  const Fd_long = driftHead * wv.c;
  const Fd_lat  = driftBeam * wv.s;

  return {
    fx: Fw_long + Fc_long + Fd_long,
    fy: Fw_lat  + Fc_lat  + Fd_lat
  };
}

/**
 * Distribute the net force on the daughter ship across its inboard mooring
 * lines, weighted by axial stiffness (EA / L) and projection of the line
 * onto the load direction. Compression (line going slack) returns zero.
 *
 * Returns array of { id, role, tension, pctWll }.
 */
export function distributeLoad(force, lines, rope, motherSide = -1) {
  const wll = wllOf(rope);
  const stiffnesses = lines.map(L => {
    const len = Math.max(20, lineLength(L));
    return eaOf(rope) / len;
  });

  // unit vectors of each line in plan, pointing from daughter (a) to mother (b)
  const uv = lines.map(L => {
    const dx = L.b.x - L.a.x;
    const dy = L.b.y - L.a.y;
    const m  = Math.hypot(dx, dy) || 1;
    return { x: dx/m, y: dy/m };
  });

  // Solve a least-squares problem: minimise total elastic energy
  //   sum_i k_i * t_i² s.t. sum_i t_i * u_i = F  (and tensions >= 0)
  // For simplicity we use an iterative projected-gradient approximation.
  let tensions = lines.map(() => 0);
  const target = { x: -force.fx, y: -force.fy };  // line tensions resist motion

  for (let iter = 0; iter < 200; iter++) {
    // current resultant
    const r = tensions.reduce((acc, t, i) => ({ x: acc.x + t * uv[i].x, y: acc.y + t * uv[i].y }), { x: 0, y: 0 });
    const err = { x: target.x - r.x, y: target.y - r.y };
    if (Math.hypot(err.x, err.y) < 0.5) break;
    // distribute correction by stiffness × projection
    const denom = stiffnesses.reduce((acc, k, i) => acc + k * (uv[i].x*uv[i].x + uv[i].y*uv[i].y), 1e-9);
    tensions = tensions.map((t, i) => {
      const proj = uv[i].x * err.x + uv[i].y * err.y;
      const dt = stiffnesses[i] * proj / denom;
      return Math.max(0, t + dt * 0.6);
    });
  }

  return lines.map((L, i) => ({
    id: L.id,
    role: L.role,
    tension: tensions[i],
    pctWll: wll > 0 ? (tensions[i] / wll) * 100 : 0
  }));
}

/** Find the wave height Hs at which the worst line first hits 100% WLL,
 *  for a given (Tp, direction). Uses bisection. */
export function thresholdHs(env, daughterPlacement, lines, daughterRope, opts) {
  const test = (hs) => {
    const f = environmentalForce(daughterPlacement, { ...env, hs }, opts.waveDirDeg);
    // dynamic amplification factor — increases with Tp
    const amp = 1 + 0.20 * Math.max(0, opts.tp - 7);
    const fAmp = { fx: f.fx * amp, fy: f.fy * amp };
    const r = distributeLoad(fAmp, lines, daughterRope);
    return Math.max(...r.map(x => x.pctWll));
  };
  let lo = 0, hi = 8;
  if (test(hi) < 100) return hi;          // never exceeds in this range
  for (let i = 0; i < 28; i++) {
    const mid = (lo + hi) / 2;
    if (test(mid) > 100) hi = mid; else lo = mid;
  }
  return Number(((lo + hi) / 2).toFixed(2));
}

/** Identify the worst-loaded line role under a given environment. */
export function limitingLine(env, daughterPlacement, lines, daughterRope, waveDirDeg) {
  const f = environmentalForce(daughterPlacement, env, waveDirDeg);
  const r = distributeLoad(f, lines, daughterRope);
  if (!r.length) return null;
  return r.reduce((a, b) => (a.pctWll > b.pctWll ? a : b));
}
