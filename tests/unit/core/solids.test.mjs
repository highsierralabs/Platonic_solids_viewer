// Unit tests of src/core/solids.js: counts, Euler's formula, equal edges, every vertex at
// distance 1, every face at the inradius, the display pose. Owner: T00.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MAX_PLANES, SOLIDS } from '../../../src/contracts.js';
import { edgeId, edgeU, isInside, solidData } from '../../../src/core/solids.js';

const COUNTS = { tetra: [4, 4, 6], cube: [6, 8, 12], octa: [8, 6, 12], dodeca: [12, 20, 30], icosa: [20, 12, 30] };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const close = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;

test('every solid of the list has data', () => {
  for (const { id } of SOLIDS) assert.equal(solidData(id).id, id);
  assert.throws(() => solidData('sphere'));
});

for (const { id } of SOLIDS) {
  test(`${id}: faces, vertices and edges counted, and Euler's formula`, () => {
    const s = solidData(id);
    const [F, V, E] = COUNTS[id];
    assert.equal(s.normals.length, F);
    assert.equal(s.vertices.length, V);
    assert.equal(s.edges.length, E);
    assert.equal(V - E + F, 2);
    assert.ok(F <= MAX_PLANES);
  });

  test(`${id}: unit normals, vertices at 1, faces at the inradius, equal edges`, () => {
    const s = solidData(id);
    for (const n of s.normals) assert.ok(close(Math.hypot(...n), 1, 1e-12));
    for (const v of s.vertices) assert.ok(close(Math.hypot(...v), 1, 1e-9), `vertex at ${Math.hypot(...v)}`);
    for (const v of s.vertices) for (const n of s.normals) assert.ok(dot(n, v) <= s.inradius + 1e-9);
    for (const n of s.normals) {
      const onFace = s.vertices.filter((v) => close(dot(n, v), s.inradius, 1e-9));
      assert.ok(onFace.length >= 3, 'each face plane holds at least three vertices');
    }
    for (const [i, j] of s.edges) assert.ok(close(dist(s.vertices[i], s.vertices[j]), s.edge, 1e-9));
    // No vertex pair closer than an edge (the edges are the shortest pairs).
    for (let i = 0; i < s.vertices.length; i++) for (let j = i + 1; j < s.vertices.length; j++) assert.ok(dist(s.vertices[i], s.vertices[j]) >= s.edge - 1e-9);
  });

  test(`${id}: the display pose`, () => {
    const s = solidData(id);
    const minY = Math.min(...s.vertices.map((v) => v[1]));
    assert.ok(close(s.bottom, minY));
    const low = s.vertices.filter((v) => close(v[1], minY, 1e-9));
    if (id === 'octa' || id === 'icosa') {
      assert.equal(low.length, 1, 'stands on one vertex');
      assert.ok(close(low[0][0], 0) && close(low[0][2], 0) && close(low[0][1], -1));
    } else {
      assert.ok(s.normals.some((n) => close(n[1], -1, 1e-12)), 'a face normal points straight down');
      assert.ok(low.length >= 3, 'rests on a face');
      assert.ok(close(minY, -s.inradius));
    }
  });

  test(`${id}: edge faces and ids`, () => {
    const s = solidData(id);
    const ids = new Set(s.edgeIds);
    assert.equal(ids.size, s.edges.length, 'edge ids are distinct');
    s.edges.forEach(([i, j], k) => {
      const [lo, hi] = s.edgeFaces[k];
      assert.ok(lo < hi);
      assert.equal(s.edgeIds[k], edgeId(lo, hi));
      assert.ok(s.edgeIds[k] < 400);
      for (const f of [lo, hi]) for (const v of [i, j]) assert.ok(close(dot(s.normals[f], s.vertices[v]), s.inradius, 1e-9));
      // u runs from 0 to 1 between the two vertices, and the midpoint is on the edge.
      const ua = edgeU(s, lo, hi, s.vertices[i]).u;
      const ub = edgeU(s, lo, hi, s.vertices[j]).u;
      assert.ok(close(Math.min(ua, ub), 0, 1e-9) && close(Math.max(ua, ub), 1, 1e-9));
      const mid = [0, 1, 2].map((c) => (s.vertices[i][c] + s.vertices[j][c]) / 2);
      assert.ok(close(edgeU(s, lo, hi, mid).d, 0, 1e-9));
    });
  });

  test(`${id}: inside and outside`, () => {
    const s = solidData(id);
    assert.ok(isInside(s, [0, 0, 0]));
    assert.ok(isInside(s, [0, s.inradius * 0.9, 0].map((x) => x * 0.5)));
    assert.ok(!isInside(s, [0, 0, 1.01]));
    assert.ok(!isInside(s, s.normals[0].map((x) => x * s.inradius * 1.001)));
  });
}

test('known inradii for circumradius 1', () => {
  const r = Math.sqrt((5 + 2 * Math.sqrt(5)) / 15);
  assert.ok(close(solidData('tetra').inradius, 1 / 3));
  assert.ok(close(solidData('cube').inradius, 1 / Math.sqrt(3)));
  assert.ok(close(solidData('octa').inradius, 1 / Math.sqrt(3)));
  assert.ok(close(solidData('dodeca').inradius, r));
  assert.ok(close(solidData('icosa').inradius, r));
  assert.ok(close(solidData('tetra').edge, Math.sqrt(8 / 3)));
  assert.ok(close(solidData('cube').edge, 2 / Math.sqrt(3)));
});

test('edgeId is order-free and below 400', () => {
  assert.equal(edgeId(3, 7), 67);
  assert.equal(edgeId(7, 3), 67);
  assert.equal(edgeId(18, 19), 379);
});
