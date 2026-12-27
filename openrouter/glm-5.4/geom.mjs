// Diamond geometry builder: a round brilliant cut as the intersection of facet half-spaces.
// Units: girdle circumradius R = 1, girdle top plane at y = 0 (before recentering), y up.
// Each plane is [nx, ny, nz, d] with the solid = { x : n.x <= d }.
export function buildDiamondGeometry(opts) {
  const o = Object.assign({
    tableR: 0.57, crownAngle: 34.5 * Math.PI / 180, starLen: 0.55,
    girdleT: 0.045, pavAngle: 40.8 * Math.PI / 180, lgLen: 0.78,
  }, opts || {});
  const PI = Math.PI, PI8 = PI / 8, PI4 = PI / 4;
  const rt = o.tableR, ac = o.crownAngle, g = o.girdleT, ap = o.pavAngle;
  const tanC = Math.tan(ac), sinC = Math.sin(ac), cosC = Math.cos(ac);
  const tanP = Math.tan(ap), sinP = Math.sin(ap), cosP = Math.cos(ap);
  const hc = (1 - rt) * tanC;           // crown height above girdle top
  const planes = [];
  const push = (n, d) => { planes.push([n[0], n[1], n[2], d]); };
  const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const az = (i) => i * PI8;             // azimuth of index i (22.5° steps)
  const pt = (r, y, a) => [r * Math.cos(a), y, r * Math.sin(a)];
  // plane through 3 points, outward normal forced to have y-sign sy (+1 crown, -1 pavilion)
  const plane3 = (A, B, C, sy) => {
    let n = norm(cross(sub(B, A), sub(C, A)));
    if (n[1] * sy < 0) n = [-n[0], -n[1], -n[2]];
    return [n, dot(n, A)];
  };

  // table
  const table = [[0, 1, 0], hc];
  // bezels: through girdle-top vertex at azimuth k*45° and table corner at same azimuth
  const bezels = [];
  for (let k = 0; k < 8; k++) {
    const a = k * PI4;
    bezels.push([[sinC * Math.cos(a), cosC, sinC * Math.sin(a)], sinC]);
  }
  // stars: base = table edge between corners 2k, 2k+2; apex = junction at odd index 2k+1
  const rTe = rt * Math.cos(PI8);
  const rJ = rTe + o.starLen * (1 - rTe);
  const yJ = tanC * (1 - Math.cos(PI8) * rJ);
  const J = (idx) => pt(rJ, yJ, az(idx));
  const stars = [];
  for (let k = 0; k < 8; k++) {
    stars.push(plane3(pt(rt, hc, az(2 * k)), pt(rt, hc, az(2 * k + 2)), J(2 * k + 1), +1));
  }
  // upper girdle: base = girdle-top edge j..j+1 (y=0); apex = junction at the odd index
  const ug = [];
  for (let j = 0; j < 16; j++) {
    const idx = (j % 2 === 0) ? j + 1 : j;
    ug.push(plane3(pt(1, 0, az(j)), pt(1, 0, az(j + 1)), J(idx), +1));
  }
  // girdle band: 16 vertical planes, facet centers at (j+0.5)*22.5°
  const girdle = [];
  for (let j = 0; j < 16; j++) {
    const a = (j + 0.5) * PI8;
    girdle.push([[Math.cos(a), 0, Math.sin(a)], Math.cos(PI8 / 2)]);
  }
  // pavilion mains: through girdle-bottom vertex at k*45° (y=-g) and the culet
  const mains = [];
  for (let k = 0; k < 8; k++) {
    const a = k * PI4;
    mains.push([[sinP * Math.cos(a), -cosP, sinP * Math.sin(a)], sinP + cosP * g]);
  }
  // lower girdle: base = girdle-bottom edge j..j+1 (y=-g); apex = R at the odd index
  const yR = -g - o.lgLen * tanP;
  const rR = (sinP + cosP * (g + yR)) / (sinP * Math.cos(PI8));
  const R = (idx) => pt(rR, yR, az(idx));
  const lg = [];
  for (let j = 0; j < 16; j++) {
    const idx = (j % 2 === 0) ? j + 1 : j;
    lg.push(plane3(pt(1, -g, az(j)), pt(1, -g, az(j + 1)), R(idx), -1));
  }

  // order for early-out in the slab test: girdle first, then table, mains, bezels, stars, UG, LG
  const ordered = [...girdle, table, ...mains, ...bezels, ...stars, ...ug, ...lg];
  // recenter y so the bounding sphere is centered on the origin
  const yCulet = -(tanP + g);
  const yc = (hc + yCulet) / 2;
  const out = new Float32Array(ordered.length * 4);
  ordered.forEach((p, i) => {
    out[i * 4] = p[0][0]; out[i * 4 + 1] = p[0][1]; out[i * 4 + 2] = p[0][2];
    out[i * 4 + 3] = p[1] - p[0][1] * yc;
  });
  return {
    planes: out, n: ordered.length,
    centerY: yc,                                   // girdle-top plane sits at y = -yc (local)
    radius: Math.hypot(1, -yc) * 1.0005,           // bounding sphere radius (units of R)
    tableY: hc - yc, culetY: yCulet - yc,
    facetIndex: { girdle: [0, 16], table: 16, mains: [17, 25], bezels: [25, 33], stars: [33, 41], ug: [41, 57], lg: [57, 73] },
  };
}
