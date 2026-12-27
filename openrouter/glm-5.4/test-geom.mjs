import { buildDiamondGeometry } from './geom.mjs';

const G = buildDiamondGeometry();
const P = G.planes, n = G.n;
const plane = (i) => [P[i * 4], P[i * 4 + 1], P[i * 4 + 2], P[i * 4 + 3]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// normals unit length?
for (let i = 0; i < n; i++) {
  const p = plane(i); const l = Math.hypot(p[0], p[1], p[2]);
  if (Math.abs(l - 1) > 1e-5) throw new Error('non-unit normal ' + i + ' ' + l);
}

// vertex enumeration: intersect all plane triples, keep points satisfying every plane
const verts = [];
for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
  const a = plane(i), b = plane(j), c = plane(k);
  const na = [a[0], a[1], a[2]], nb = [b[0], b[1], b[2]], nc = [c[0], c[1], c[2]];
  const d = dot(cross(na, nb), nc);
  if (Math.abs(d) < 1e-6) continue;
  // x = ( dA (nb×nc) + dB (nc×na) + dC (na×nb) ) / det
  const v = cross(nb, nc).map((x, q) => (x * a[3] + cross(nc, na)[q] * b[3] + cross(na, nb)[q] * c[3]) / d);
  let ok = true;
  for (let m = 0; m < n && ok; m++) { const p = plane(m); if (dot(p, v) > p[3] + 1e-7) ok = false; }
  if (ok && !verts.some((w) => Math.hypot(...sub(v, w)) < 1e-4)) verts.push(v);
}
console.log('vertices:', verts.length, '(expect 57)');

// facets: vertices lying on each plane
const facets = [];
let edgeSum = 0;
for (let i = 0; i < n; i++) {
  const p = plane(i);
  const on = verts.filter((v) => Math.abs(dot(p, v) - p[3]) < 1e-6);
  facets.push(on); edgeSum += on.length;
}
const counts = facets.map((f) => f.length);
console.log('facet vertex counts:', counts.join(','));
const expect = [...Array(16).fill(4), 8, ...Array(8).fill(4), ...Array(8).fill(4), ...Array(8).fill(3), ...Array(16).fill(3), ...Array(16).fill(3)];
if (counts.join() !== expect.join()) throw new Error('facet shapes mismatch');
const E = edgeSum / 2;
console.log('Euler V-E+F =', verts.length - E + n, '(expect 2)');
if (verts.length - E + n !== 2) throw new Error('Euler fails');

// each facet must be a convex planar polygon: order vertices around centroid, check all cross products point outward
for (let i = 0; i < n; i++) {
  const p = plane(i); const f = facets[i]; const nrm = [p[0], p[1], p[2]];
  const c = f.reduce((s, v) => [s[0] + v[0] / f.length, s[1] + v[1] / f.length, s[2] + v[2] / f.length], [0, 0, 0]);
  const e1 = cross(nrm, [0.3, 0.7, 0.2]); const u = e1.map((x) => x / Math.hypot(...e1)); const w = cross(nrm, u);
  f.sort((a, b) => Math.atan2(dot(sub(a, c), w), dot(sub(a, c), u)) - Math.atan2(dot(sub(b, c), w), dot(sub(b, c), u)));
  for (let k = 0; k < f.length; k++) {
    const a = f[k], b = f[(k + 1) % f.length], d = f[(k + 2) % f.length];
    const cr = cross(sub(b, a), sub(d, b));
    if (dot(cr, nrm) < -1e-9) throw new Error('non-convex facet ' + i);
  }
}
console.log('all facets convex planar polygons');

// sanity on dimensions (units of R): total depth ~ 60% of diameter (2R) is typical
console.log('table radius', 0.57, 'crown height', G.tableY + G.centerY, 'pavilion depth', -(G.culetY + G.centerY), 'total depth / diameter', (G.tableY - G.culetY) / 2);

// the 19-plane sector subset: within azimuth |phi| < 22.5°, subset-solid must equal the true solid
const SECTOR = [16, 25, 26, 32, 33, 40, 41, 42, 56, 55, 0, 15, 17, 18, 24, 57, 58, 72, 71];
const inside = (idx, v) => idx.every((i) => { const p = plane(i); return dot(p, v) <= p[3] + 1e-9; });
let mismatch = 0, tested = 0;
let seed = 1; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
for (let s = 0; s < 400000; s++) {
  const v = [(rnd() * 2 - 1) * 1.2, (rnd() * 2 - 1) * 1.1, (rnd() * 2 - 1) * 1.2];
  const phi = Math.atan2(v[2], v[0]);
  const k = Math.round(phi / (Math.PI / 4)); const ang = -k * Math.PI / 4;
  const c = Math.cos(ang), sn = Math.sin(ang);
  const vf = [v[0] * c - v[2] * sn, v[1], v[0] * sn + v[2] * c];
  const phif = Math.atan2(vf[2], vf[0]);
  if (Math.abs(phif) > Math.PI / 8 - 0.01) continue;   // strictly inside the sector
  tested++;
  const a = inside(SECTOR, vf), b = inside([...Array(n).keys()], v);
  if (a !== b) { mismatch++; if (mismatch < 5) console.log('mismatch', v, a, b); }
}
console.log('sector points tested:', tested, 'mismatches:', mismatch);
if (mismatch) throw new Error('sector subset is not equivalent inside the sector');
