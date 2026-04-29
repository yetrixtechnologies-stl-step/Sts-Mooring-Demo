// Geometric helpers — bollard placement, lead angles, line vectors, fender
// positions. All distances in metres. World coordinates: X = along ships
// (FP→AP positive), Y = athwartships (port→stbd), Z = vertical (up positive).
// The mother ship is placed with its centreline at Y = -beam/2 - separation/2,
// and the daughter ship at Y = +beam/2 + separation/2 (port-to-port banking
// is just a mirror).

export const FENDER_GAP_DEFAULT = 4.5; // m — typical fender gap clearance

/**
 * Place a ship in the world at a given longitudinal offset.
 * @param ship preset
 * @param condition 'laden' | 'ballast' | 'partLaden'
 * @param side 'mother' | 'daughter'
 * @param mooringSeparation gap between ship centrelines
 * @param longitudinalOffset surge offset (positive forward) of bow
 */
export function placeShip(ship, condition, side, mooringSeparation, longitudinalOffset = 0) {
  const cond = ship[condition] || ship.laden;
  const sign = side === 'daughter' ? 1 : -1;
  return {
    side,
    label: ship.label,
    color: ship.color,
    loa: ship.loa,
    lbp: ship.lbp,
    beam: ship.beam,
    depth: ship.depth,
    draught: cond.draught,
    parallelBody: cond.parallelBody,
    manifoldFwd: cond.manifoldFwd,
    manifoldAft: cond.manifoldAft,
    displacement: cond.displacement,
    cb: cond.cb,
    rope: ship.rope,
    tail: ship.tail,
    wllPct: ship.wllPct,
    centerline: { x: longitudinalOffset, y: sign * (mooringSeparation / 2 + ship.beam / 2) },
    forwardX: longitudinalOffset + ship.lbp / 2,
    aftX:     longitudinalOffset - ship.lbp / 2,
    boardSide: sign,    // ±1 — which side of the ship faces the other vessel
    freeboardLaden: ship.depth - cond.draught
  };
}

/**
 * Generate the default bollard set for one ship — six pairs at standard
 * positions used in the OCIMF arrangement diagrams.
 */
export function defaultBollards(shipPlacement) {
  const { forwardX, aftX, beam, lbp, boardSide } = shipPlacement;
  const sideY = shipPlacement.centerline.y - boardSide * (beam / 2);   // off-side bollards
  const innerY = shipPlacement.centerline.y + boardSide * (beam / 2);  // mooring-side bollards

  // x positions as fractions of LBP from FP, both port and stbd
  const longitudinal = [
    { tag: 'FP+',  x: forwardX - lbp * 0.02 },
    { tag: 'FP',   x: forwardX - lbp * 0.08 },
    { tag: '1/4',  x: forwardX - lbp * 0.25 },
    { tag: '3/4',  x: aftX + lbp * 0.25 },
    { tag: 'AP',   x: aftX + lbp * 0.08 },
    { tag: 'AP+',  x: aftX + lbp * 0.02 }
  ];

  const bollards = [];
  longitudinal.forEach((p) => {
    bollards.push({ id: `${shipPlacement.side}-${p.tag}-out`, side: 'outer', x: p.x, y: sideY,  z: shipPlacement.freeboardLaden });
    bollards.push({ id: `${shipPlacement.side}-${p.tag}-in`,  side: 'inner', x: p.x, y: innerY, z: shipPlacement.freeboardLaden });
  });
  return bollards;
}

/**
 * Build a default mooring pattern (head, fwdBreast, aftBreast, stern, springs)
 * connecting bollards on shipA (mother) and shipB (daughter). The output
 * is an array of lines with endpoints A & B and a category label.
 */
export function defaultLines(motherPlacement, daughterPlacement, arrangement) {
  const lines = [];
  const m = motherPlacement;
  const d = daughterPlacement;

  // helper: pick the bollard nearest a given x on the inner side of a ship
  const pickInner = (placement, xTarget) => {
    const list = defaultBollards(placement).filter(b => b.side === 'inner');
    return list.reduce((best, b) => Math.abs(b.x - xTarget) < Math.abs(best.x - xTarget) ? b : best, list[0]);
  };

  // HEAD lines — daughter bow → mother bow
  for (let i = 0; i < arrangement.head; i++) {
    lines.push({
      id: `head-${i}`, role: 'head',
      a: pickInner(d, d.forwardX - i * 4),
      b: pickInner(m, m.forwardX - i * 4),
      from: 'daughter'
    });
  }
  // STERN lines
  for (let i = 0; i < arrangement.stern; i++) {
    lines.push({
      id: `stern-${i}`, role: 'stern',
      a: pickInner(d, d.aftX + i * 4),
      b: pickInner(m, m.aftX + i * 4),
      from: 'daughter'
    });
  }
  // FWD BREAST
  for (let i = 0; i < arrangement.fwdBreast; i++) {
    const xT = d.forwardX - d.lbp * 0.18 - i * 6;
    lines.push({ id: `fwd-breast-${i}`, role: 'fwdBreast', a: pickInner(d, xT), b: pickInner(m, xT), from: 'daughter' });
  }
  // AFT BREAST
  for (let i = 0; i < arrangement.aftBreast; i++) {
    const xT = d.aftX + d.lbp * 0.18 + i * 6;
    lines.push({ id: `aft-breast-${i}`, role: 'aftBreast', a: pickInner(d, xT), b: pickInner(m, xT), from: 'daughter' });
  }
  // FWD SPRING (daughter bow → mother amidships forward)
  for (let i = 0; i < arrangement.fwdSpring; i++) {
    lines.push({
      id: `fwd-spring-${i}`, role: 'fwdSpring',
      a: pickInner(d, d.forwardX - d.lbp * 0.10),
      b: pickInner(m, m.forwardX - m.lbp * 0.30 - i * 4),
      from: 'daughter'
    });
  }
  // AFT SPRING
  for (let i = 0; i < arrangement.aftSpring; i++) {
    lines.push({
      id: `aft-spring-${i}`, role: 'aftSpring',
      a: pickInner(d, d.aftX + d.lbp * 0.10),
      b: pickInner(m, m.aftX + m.lbp * 0.30 + i * 4),
      from: 'daughter'
    });
  }
  return lines;
}

/** Lead angle in plan view (deg) of a line w.r.t. ship's fore-aft axis. */
export function leadAngle(line) {
  const dx = line.b.x - line.a.x;
  const dy = line.b.y - line.a.y;
  return Math.atan2(Math.abs(dy), Math.abs(dx)) * 180 / Math.PI;
}

/** 3D length of a line. */
export function lineLength(line) {
  const dx = line.b.x - line.a.x;
  const dy = line.b.y - line.a.y;
  const dz = (line.b.z || 0) - (line.a.z || 0);
  return Math.hypot(dx, dy, dz);
}
