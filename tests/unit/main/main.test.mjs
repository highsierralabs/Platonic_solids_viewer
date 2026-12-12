// Unit tests of src/main.js on a stand-in page with no WebGL2: the fallback, the hook, the
// frame loop's start and stop, the address read on a hashchange. Owner: T06
// (plans/T06-integration.md). The browser cases (tests/browser/cases) test the wiring on
// the built file with WebGL2.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HOOK, IDS } from '../../../src/contracts.js';

let loads = 0;

/** A stand-in page: elements, listeners, a frame queue, an address. */
function fakePage(hash = '') {
  const listeners = new Map();
  const target = (name) => ({
    addEventListener(type, fn) { listeners.set(`${name}:${type}`, [...(listeners.get(`${name}:${type}`) ?? []), fn]); },
    removeEventListener() {},
  });
  const fire = (name, type, event = {}) => { for (const fn of listeners.get(`${name}:${type}`) ?? []) fn(event); };
  const canvas = { ...target('canvas'), id: IDS.canvas, clientWidth: 640, clientHeight: 360, width: 0, height: 0, getContext: () => null };
  const root = { ...target('root'), id: IDS.ui, hidden: false };
  const fallback = { ...target('fallback'), id: IDS.fallback, hidden: true };
  const byId = { [IDS.canvas]: canvas, [IDS.ui]: root, [IDS.fallback]: fallback };
  const frames = [];
  const replaced = [];
  const doc = { ...target('document'), hidden: false, getElementById: (id) => byId[id] ?? null, documentElement: {}, body: { append() {} } };
  const location = { hash, href: `file:///x.html${hash}`, pathname: '/x.html', search: '' };
  const g = globalThis;
  g.document = doc;
  g.window = g;
  g.location = location;
  g.history = { state: null, replaceState(s, t, url) { replaced.push(url); } };
  g.requestAnimationFrame = (fn) => { frames.push(fn); return frames.length; };
  g.cancelAnimationFrame = () => {};
  g.devicePixelRatio = 1;
  const win = target('window');
  g.addEventListener = win.addEventListener;
  g.removeEventListener = win.removeEventListener;
  const runFrame = (now) => { const fn = frames.shift(); if (fn) fn(now); return Boolean(fn); };
  return { canvas, root, fallback, doc, location, frames, replaced, fire, runFrame };
}

async function load(hash) {
  const page = fakePage(hash);
  await import(`../../../src/main.js?load=${++loads}`);
  return { page, hook: globalThis[HOOK] };
}

test('without WebGL2 the fallback is shown, the controls are not, and the hook says so', async () => {
  const { page, hook } = await load('');
  assert.equal(page.fallback.hidden, false);
  assert.equal(page.root.hidden, true);
  assert.equal(hook.webgl2, false);
  assert.equal(hook.ready, false, 'not ready before the first frame');
  for (const name of ['settings', 'view', 'audio', 'info']) assert.equal(typeof hook[name], 'function');
});

test('the loop runs without WebGL2: ready after the first frame, frames keep counting', async () => {
  const { page, hook } = await load('');
  assert.ok(page.runFrame(16));
  assert.equal(hook.ready, true);
  assert.ok(page.runFrame(32));
  assert.ok(page.runFrame(48));
  assert.equal(hook.frames, 3);
  assert.equal(hook.audio().state, 'off');
});

test('the address is read before the first frame and the view starts there', async () => {
  const { hook } = await load('#s=cube&y=1.2&z=5&r=0');
  const s = hook.settings();
  assert.equal(s.solid, 'cube');
  assert.equal(s.dist, 5);
  assert.equal(s.spin, 0);
  const v = hook.view();
  const r = Math.hypot(...v.pos);
  assert.ok(Math.abs(r - 5) < 1e-6, `eye at distance ${r}, not 5: the camera did not snap to the address`);
  assert.equal(v.moving, false);
});

test('a hash typed in goes to the store and the camera snaps', async () => {
  const { page, hook } = await load('');
  page.runFrame(16);
  page.location.hash = '#s=tetra&z=6&r=0';
  page.fire('window', 'hashchange');
  assert.equal(hook.settings().solid, 'tetra');
  assert.equal(hook.settings().dist, 6);
  page.runFrame(32);
  const r = Math.hypot(...hook.view().pos);
  assert.ok(Math.abs(r - 6) < 1e-6, `eye at ${r}, not 6`);
  assert.deepEqual(page.replaced, [], 'an address opened is not written back');
});

test('a hidden page asks for no frame, and showing it again starts the loop', async () => {
  const { page, hook } = await load('');
  page.runFrame(16);
  page.doc.hidden = true;
  page.fire('document', 'visibilitychange');
  page.runFrame(32); // the frame asked for before it was hidden
  assert.equal(page.frames.length, 0, 'a frame was asked for while hidden');
  const before = hook.frames;
  page.doc.hidden = false;
  page.fire('document', 'visibilitychange');
  assert.equal(page.frames.length, 1);
  page.runFrame(5000);
  assert.equal(hook.frames, before + 1);
});
