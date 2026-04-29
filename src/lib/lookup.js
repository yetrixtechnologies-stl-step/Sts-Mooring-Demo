// Lookup + interpolation against the encoded OCIMF baseline tables.
// Falls back to the analytical engine when no lookup match is available.

import { THRESHOLDS, DIRECTIONS, PERIODS } from '../data/thresholds.js';
import { thresholdHs } from './analytics.js';

/** Build a lookup key matching the THRESHOLDS table. */
export function lookupKey(motherType, motherCondition, daughterType, daughterCondition, mode) {
  return `${motherType}.${motherCondition}|${daughterType}.${daughterCondition}|${mode}`;
}

/** Try to find an exact lookup match; otherwise return null. */
export function tryLookup(motherType, motherCondition, daughterType, daughterCondition, mode) {
  const key = lookupKey(motherType, motherCondition, daughterType, daughterCondition, mode);
  return THRESHOLDS[key] || null;
}

/** Find the closest baseline by ship-size similarity. Used as a fallback when
 *  the user's exact ship/condition combination isn't in the table. */
export function nearestLookup(motherType, daughterType, mode) {
  const candidates = Object.entries(THRESHOLDS).filter(([k]) => k.endsWith(`|${mode}`));
  if (!candidates.length) return null;
  // crude scoring — prefer same family pair; otherwise pick first
  for (const [k, v] of candidates) {
    if (k.startsWith(`${motherType}.`) && k.includes(`|${daughterType}.`)) return v;
  }
  return candidates[0][1];
}

/**
 * Compute a full Hs(direction, period) table using:
 *   • exact lookup if available
 *   • else nearestLookup × analytical scaling factor (size & rope correction)
 *   • else pure analytical.
 *
 * @param ctx { mother, daughter, env, mode, lines, daughterRope }
 * @returns { hs, source, baseline, summary }
 */
export function computeThresholds(ctx) {
  const { mother, daughter, env, mode, lines, daughterRope } = ctx;
  const exact = tryLookup(mother.type, mother.condition, daughter.type, daughter.condition, mode);

  if (exact) {
    return {
      hs: exact.hs,
      source: 'lookup',
      baseline: exact.label,
      summary: exact.summary
    };
  }

  // Analytical hybrid — produce a table by sweeping direction & period
  const hs = {};
  for (const dir of DIRECTIONS) {
    hs[dir] = {};
    for (const tp of PERIODS) {
      hs[dir][tp] = thresholdHs(env, daughter.placement, lines, daughterRope, { tp, waveDirDeg: dir });
    }
  }

  // Optionally blend with nearest lookup (50/50) so results stay consistent
  // with the published study's shape.
  const nearest = nearestLookup(mother.type, daughter.type, mode);
  if (nearest) {
    for (const dir of DIRECTIONS) {
      for (const tp of PERIODS) {
        hs[dir][tp] = Number(((hs[dir][tp] + nearest.hs[dir][tp]) / 2).toFixed(2));
      }
    }
  }

  return {
    hs,
    source: nearest ? 'hybrid' : 'analytical',
    baseline: nearest ? `Anchored to: ${nearest.label}` : 'Pure analytical (MEG4 quasi-static)',
    summary: nearest ? nearest.summary : {
      mostLikely: 'Computed analytically — verify against ship-specific MSMP',
      favourable: ['~0° / ~180° (head/stern seas)'],
      avoid: ['~90° / ~270° (beam seas)'],
      periodImpact: 'Higher Tp drops thresholds (dynamic amplification)',
      notes: ['Analytical mode — quasi-static MEG4 forces only.']
    }
  };
}

/** Worst direction in a Hs(dir, period) grid for a given Tp. */
export function worstDirection(hsTable, tp) {
  let worstDir = DIRECTIONS[0], worstHs = Infinity;
  for (const d of DIRECTIONS) {
    if (hsTable[d][tp] < worstHs) { worstHs = hsTable[d][tp]; worstDir = d; }
  }
  return { dir: worstDir, hs: worstHs };
}
