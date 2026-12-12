// solids: the five Platonic solids for circumradius 1, in the pose they are displayed in.
// Owner: T00 (plans/T00-foundation.md, M1). architecture.md §3 idea 1, §4.
//
// USAGE:  import { solidData, edgeId, edgeU, isInside } from './solids.js';
//   solidData(id) -> { id, normals, inradius, edge, vertices, edges, edgeFaces, edgeIds, bottom }
//     normals    outward unit face normals (number[3][]); face i is dot(p, normals[i]) = inradius.
//                The order is fixed: it is the order of uPlaneN and so of the edge ids.
//     inradius   distance from the centre to every face
//     edge       the length of every edge
//     vertices   number[3][] at distance 1 from the centre
//     edges      [i, j] vertex index pairs, i < j
//     edgeFaces  [lo, hi] for each edge: the indices of its two faces, lo < hi
//     edgeIds    edgeId(lo, hi) for each edge, as the shader computes it
//     bottom     the y of the lowest vertex
//   Pose (y up): tetrahedron, cube and dodecahedron rest on a face (a face normal is
//   (0, -1, 0)); octahedron and icosahedron stand on a vertex (a vertex is (0, -1, 0)).
//   Results are cached; treat them as read-only.
//   edgeId(lo, hi)  lo * 20 + hi for face indices lo < hi (either order accepted)
//   edgeU(data, lo, hi, p) -> { u, d }  u: 0..1 along the edge of faces lo and hi at the
//     point p, as the shader's psv_edge computes it; d: the distance of p from that edge's
//     line, measured in the plane of a face
//   isInside(data, p)  every face plane is ahead of p (the eye is in the solid)
// The geometry is public mathematics; the face normals are the classic ones (the cube's
// axes, the octahedron's (+-1, +-1, +-1), the dodecahedron's (0, +-1, +-phi) family and the
// icosahedron's both families), then turned into the display pose.

import { EDGE_ID_STRIDE, SOLIDS } from '../contracts.js';

const PHI = (1 + Math.sqrt(5)) / 2;
const EPS = 1e-9;

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const unit = (a) => { const l = len(a); return [a[0] / l, a[1] / l, a[2] / l]; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

function signs3() {
  const out = [];
  for (const a of [1, -1]) for (const b of [1, -1]) for (const c of [1, -1]) out.push([a, b, c]);
  return out;
}

function cyclic(v) {
  return [[v[0], v[1], v[2]], [v[2], v[0], v[1]], [v[1], v[2], v[0]]];
}

/** The raw face normals (not unit, not posed) of each solid. */
function rawNormals(id) {
  if (id === 'tetra') return [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
  if (id === 'cube') return [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  if (id === 'octa') return signs3();
  if (id === 'dodeca') {
    const n = [];
    for (const a of [1, -1]) for (const b of [1, -1]) n.push(...cyclic([0, a, b * PHI]));
    return n;
  }
  if (id === 'icosa') {
    const n = signs3();
    for (const a of [1, -1]) for (const b of [1, -1]) n.push(...cyclic([0, a / PHI, b * PHI]));
    return n;
  }
  throw new Error(`unknown solid "${id}"`);
}

/** The rotation matrix (rows) that turns unit vector a onto unit vector b. */
function rotationTo(a, b) {
  const c = dot(a, b);
  if (c > 1 - 1e-12) return [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  let axis = cross(a, b);
  let s = len(axis);
  if (s < 1e-12) {
    // opposite: turn half way round any axis perpendicular to a
    axis = unit(Math.abs(a[0]) < 0.9 ? cross(a, [1, 0, 0]) : cross(a, [0, 1, 0]));
    s = 0;
  } else axis = [axis[0] / s, axis[1] / s, axis[2] / s];
  const [x, y, z] = axis;
  const C = c;
  const S = s;
  const t = 1 - C;
  return [
    [t * x * x + C, t * x * y - S * z, t * x * z + S * y],
    [t * x * y + S * z, t * y * y + C, t * y * z - S * x],
    [t * x * z - S * y, t * y * z + S * x, t * z * z + C],
  ];
}

const apply = (m, v) => [dot(m[0], v), dot(m[1], v), dot(m[2], v)];
const clean = (v) => v.map((x) => (Math.abs(x) < 1e-12 ? 0 : x));

/** Solves the 3x3 system rows . p = r; null when singular. */
function meet(n1, n2, n3, r) {
  const c23 = cross(n2, n3);
  const det = dot(n1, c23);
  if (Math.abs(det) < 1e-9) return null;
  const c31 = cross(n3, n1);
  const c12 = cross(n1, n2);
  return [0, 1, 2].map((k) => (r * (c23[k] + c31[k] + c12[k])) / det);
}

function build(id) {
  let normals = rawNormals(id).map(unit);
  // Unposed inradius and vertices, for circumradius 1: find the vertices of the solid with
  // inradius 1, then scale.
  const all = (r) => {
    const verts = [];
    for (let a = 0; a < normals.length; a++) {
      for (let b = a + 1; b < normals.length; b++) {
        for (let c = b + 1; c < normals.length; c++) {
          const p = meet(normals[a], normals[b], normals[c], r);
          if (!p) continue;
          if (normals.some((n) => dot(n, p) > r + 1e-7)) continue;
          if (verts.some((v) => len(sub(v, p)) < 1e-6)) continue;
          verts.push(p);
        }
      }
    }
    return verts;
  };
  const circum1 = len(all(1)[0]);
  const inradius = 1 / circum1;
  // Pose: a face normal or a vertex turned to point straight down.
  const onVertex = id === 'octa' || id === 'icosa';
  let down;
  if (onVertex) {
    down = unit(all(inradius).reduce((best, v) => (v[1] < best[1] - 1e-9 ? v : best)));
  } else {
    down = normals.reduce((best, n) => (n[1] < best[1] - 1e-9 ? n : best));
  }
  const rot = rotationTo(down, [0, -1, 0]);
  normals = normals.map((n) => clean(unit(apply(rot, n))));
  const vertices = all(inradius).map(clean);
  // Edges: vertex pairs that share two faces.
  const facesOf = vertices.map((v) => normals.map((n, i) => (Math.abs(dot(n, v) - inradius) < 1e-7 ? i : -1)).filter((i) => i >= 0));
  const edges = [];
  const edgeFaces = [];
  for (let i = 0; i < vertices.length; i++) {
    for (let j = i + 1; j < vertices.length; j++) {
      const shared = facesOf[i].filter((f) => facesOf[j].includes(f));
      if (shared.length >= 2) {
        edges.push([i, j]);
        edgeFaces.push([Math.min(shared[0], shared[1]), Math.max(shared[0], shared[1])]);
      }
    }
  }
  const edge = len(sub(vertices[edges[0][0]], vertices[edges[0][1]]));
  const bottom = Math.min(...vertices.map((v) => v[1]));
  return { id, normals, inradius, edge, vertices, edges, edgeFaces, edgeIds: edgeFaces.map(([lo, hi]) => edgeId(lo, hi)), bottom };
}

const cache = new Map();

/** The geometry of one solid (see the header). Throws on an unknown id. */
export function solidData(id) {
  if (!SOLIDS.some((s) => s.id === id)) throw new Error(`unknown solid "${id}"`);
  if (!cache.has(id)) cache.set(id, build(id));
  return cache.get(id);
}

export function edgeId(a, b) {
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  return lo * EDGE_ID_STRIDE + hi;
}

/** u along the edge of faces lo, hi at point p (0..1 between its vertices), and p's distance from the edge line. */
export function edgeU(data, a, b, p) {
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  const nl = data.normals[lo];
  const nh = data.normals[hi];
  const c = dot(nl, nh);
  const e = unit(cross(nl, nh));
  const m = [0, 1, 2].map((k) => ((nl[k] + nh[k]) * data.inradius) / (1 + c));
  const along = dot(sub(p, m), e);
  const off = sub(sub(p, m), e.map((x) => x * along));
  return { u: along / data.edge + 0.5, d: len(off) };
}

export function isInside(data, p) {
  return data.normals.every((n) => dot(n, p) < data.inradius - EPS);
}
