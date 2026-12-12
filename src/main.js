// main: the entry point of the Platonic Solids Viewer. Owner: T06
// (plans/T06-integration.md, M2). architecture.md §3 "One frame", R6, R8, R9, R10; the test
// hook TestHook of src/contracts.js. dev/fixtures/demo.js is the same wiring with fixtures.
//
// What it does:
//   - the store, started from the address fragment before the first frame; the camera
//     snaps to it;
//   - the modules: renderer (src/render), scenes, LED chunk, audio, camera, picture input,
//     controls and auto show;
//   - the frame loop: the clock (frame.time changes every frame, frame.dt is that frame's
//     seconds, capped at MAX_DT), show.step (the fade), audio.frame, camera.step,
//     renderer.draw. While the tab is hidden nothing is drawn, and the first frame after
//     it is not a large dt;
//   - the address: written by history.replaceState LINK_DELAY_MS after the last change,
//     never while a pointer is down on the picture; an address typed in (hashchange) goes
//     to the store with source 'link' and the camera snaps;
//   - the camera also snaps when the auto show moves the view (the show cuts in the dark:
//     an eased view would be seen travelling after the fade returns);
//   - actions: full screen on the page's root element, the PNG still, the link to the
//     clipboard (with a field to copy it from where the clipboard is refused), sound mode;
//   - the auto show is poked by any use of the picture (the input's onActivity) and by a
//     press inside the controls, except on the controls that set up the show itself
//     (Hide, the show switch, its period);
//   - a double tap or double click on the picture brings hidden controls back;
//   - a quiet "starting" line while the first program compiles (the first frame only lets
//     it paint; the second draws and removes it);
//   - without WebGL2: the fallback message, no controls, no input; the loop still runs;
//   - the test hook window.__psv (reads only).

import { HOOK, IDS, SILENCE } from './contracts.js';
import { decode, encode } from './core/link.js';
import { createStore } from './core/store.js';
import { createAudio } from './audio/index.js';
import { createCamera } from './camera/index.js';
import { attachInput } from './input/index.js';
import { leds } from './leds/index.js';
import { createRenderer } from './render/index.js';
import { scenes } from './scenes/index.js';
import { createShow } from './show/index.js';
import { createUI } from './ui/index.js';

/** The longest frame step, in seconds (a hidden tab, a long hitch). */
const MAX_DT = 0.1;
/** Milliseconds after the last change before the address is written. */
const LINK_DELAY_MS = 250;
/** The keys the show writes that move the view. */
const VIEW_KEYS = ['yaw', 'pitch', 'dist', 'inside', 'solid'];
/** Controls whose press is not use of the lamp (they set up the display piece). */
const NOT_USE = '#psv-b-hide, #psv-c-show, #psv-c-period';

const doc = document;
const win = window;
const canvas = doc.getElementById(IDS.canvas);
const root = doc.getElementById(IDS.ui);
const fallback = doc.getElementById(IDS.fallback);

const store = createStore(decode(location.hash));
const renderer = createRenderer(canvas, { scenes, leds });
const camera = createCamera();
const audio = createAudio();
camera.snap(store.get());

let lastView = null;
let lastFrame = null;
let lastAudio = SILENCE;

// ---- full screen ----
const fsElement = () => doc.fullscreenElement || doc.webkitFullscreenElement || null;
function toggleFullscreen() {
  const el = doc.documentElement;
  if (fsElement()) {
    const exit = doc.exitFullscreen || doc.webkitExitFullscreen;
    if (exit) Promise.resolve(exit.call(doc)).catch(() => {});
    return;
  }
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!req) {
    ui.notice('Full screen is not available in this browser');
    return;
  }
  Promise.resolve(req.call(el)).catch(() => ui.notice('Full screen was refused'));
}

// ---- the still ----
function stamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}
function saveStill() {
  const settings = store.get();
  // The picture without the show's dip: a still taken in the dark would be black.
  const frame = { ...lastFrame, fade: 1 };
  renderer.still(settings, lastView, frame).then((blob) => {
    const a = doc.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `platonic-${settings.solid}-${stamp()}.png`;
    a.hidden = true;
    doc.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    ui.notice('Saved the picture as a PNG');
  }, (e) => ui.notice(`The picture could not be saved: ${e && e.message ? e.message : 'unknown error'}`));
}

// ---- the address ----
function addressFor(settings) {
  const text = encode(settings);
  return text ? `#${text}` : '';
}
function writeAddress() {
  const want = addressFor(store.get());
  if (want === location.hash || (want === '' && location.hash === '')) return;
  try {
    history.replaceState(history.state, '', want || location.pathname + location.search);
  } catch {
    // a page where the history cannot be written (a sandboxed frame): the copy button still works
  }
}
function fullLink() {
  return location.href.split('#')[0] + addressFor(store.get());
}
function showLinkField(text) {
  const old = doc.getElementById('psv-link-field');
  if (old) old.remove();
  const field = doc.createElement('input');
  field.id = 'psv-link-field';
  field.readOnly = true;
  field.value = text;
  field.setAttribute('aria-label', 'Link to this look');
  field.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);width:min(92vw,640px);font:13px system-ui,sans-serif;padding:8px 10px;border-radius:8px;border:1px solid #556;background:#111118;color:#eef;z-index:10';
  root.append(field);
  const remove = () => field.remove();
  field.addEventListener('blur', remove);
  setTimeout(remove, 20000);
  field.focus({ preventScroll: true });
  field.select();
}
function legacyCopy(text) {
  const area = doc.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
  doc.body.append(area);
  area.select();
  let ok = false;
  try {
    ok = doc.execCommand('copy');
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}
function copyLink() {
  writeAddress();
  const text = fullLink();
  const fallbackCopy = () => {
    if (legacyCopy(text)) ui.notice('Link copied');
    else {
      showLinkField(text);
      ui.notice('Copy the link from the field below');
    }
  };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => ui.notice('Link copied'), fallbackCopy);
  else fallbackCopy();
}

// ---- sound ----
function sound(on) {
  if (!on) {
    audio.stop();
    store.set({ sound: 0 }, 'ui');
    ui.setMic(audio.state());
    return;
  }
  store.set({ sound: 1 }, 'ui');
  ui.setMic('asking');
  audio.start().then((state) => {
    if (store.get().sound !== 1) {
      // switched off while asking
      ui.setMic(audio.state());
      return;
    }
    ui.setMic(state);
    if (state !== 'on') store.set({ sound: 0 }, 'main');
  }, () => {
    ui.setMic('error');
    store.set({ sound: 0 }, 'main');
  });
}

const actions = { fullscreen: toggleFullscreen, still: saveStill, copyLink, sound };

// ---- the controls, the input, the show ----
const noUI = { notice() {}, setMic() {}, setFullscreen() {}, dispose() {} };
let ui = noUI;
let show = { step: () => 1, poke() {} };
if (renderer.ok) {
  ui = createUI(root, store, actions);
  show = createShow(store);
  attachInput(canvas, store, {
    onDouble: () => store.set({ ui: 1 }, 'main'),
    onActivity: () => show.poke(),
  });
  root.addEventListener('pointerdown', (e) => {
    const t = e.target;
    if (t && t.closest && t.closest(NOT_USE)) return;
    show.poke();
  });
  const onFs = () => ui.setFullscreen(Boolean(fsElement()));
  doc.addEventListener('fullscreenchange', onFs);
  doc.addEventListener('webkitfullscreenchange', onFs);
} else {
  fallback.hidden = false;
  root.hidden = true;
}

// ---- the address, both ways ----
let pointersDown = 0;
let linkTimer = 0;
function scheduleAddress() {
  clearTimeout(linkTimer);
  linkTimer = setTimeout(() => {
    if (pointersDown > 0) scheduleAddress();
    else writeAddress();
  }, LINK_DELAY_MS);
}
canvas.addEventListener('pointerdown', () => { pointersDown++; }, true);
const lift = () => { pointersDown = Math.max(0, pointersDown - 1); };
canvas.addEventListener('pointerup', lift, true);
canvas.addEventListener('pointercancel', lift, true);
win.addEventListener('blur', () => { pointersDown = 0; });

store.subscribe((settings, changed, source) => {
  if (source === 'show' && changed.some((k) => VIEW_KEYS.includes(k))) camera.snap(settings);
  if (source === 'link') return;
  scheduleAddress();
});
win.addEventListener('hashchange', () => {
  clearTimeout(linkTimer);
  store.set(decode(location.hash), 'link');
  camera.snap(store.get());
});

// ---- the page going away ----
win.addEventListener('pagehide', () => {
  if (audio.state() !== 'off') audio.stop();
  if (store.get().sound) store.set({ sound: 0 }, 'main');
});

// ---- the frame loop and the hook ----
const size = () => ({ width: canvas.clientWidth, height: canvas.clientHeight });
lastView = camera.step(0, store.get(), size());
lastFrame = { time: 0, dt: 0, ...size(), dpr: win.devicePixelRatio || 1, fade: 1, audio: SILENCE };

const hook = {
  ready: false,
  frames: 0,
  webgl2: renderer.ok,
  settings: () => store.get(),
  view: () => ({ ...lastView, pos: [...lastView.pos], right: [...lastView.right], up: [...lastView.up], back: [...lastView.back] }),
  audio: () => ({ state: audio.state(), level: lastAudio.level }),
  info: () => renderer.info(),
};
win[HOOK] = hook;

const start = performance.now();
let prev = start;
let lastTime = -1;
let raf = 0;

// ---- the wait for the first picture ----
// The first draw compiles the setting's program (1 to 2.5 s on this machine), and the page
// is black until it is done. A quiet line says the viewer is starting; the first frame only
// lets it be painted, the second draws (and compiles), and the line goes with that frame.
let starting = null;
if (renderer.ok) {
  starting = doc.createElement('div');
  starting.id = 'psv-starting';
  starting.setAttribute('role', 'status');
  starting.textContent = 'Lighting the lamp…';
  starting.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);font:13px/1.4 system-ui,sans-serif;letter-spacing:.08em;color:rgba(232,249,255,.55);pointer-events:none';
  doc.body.append(starting);
}
let painted = !starting;

function tick(now) {
  raf = 0;
  if (!painted) {
    painted = true;
    prev = now;
    raf = requestAnimationFrame(tick);
    return;
  }
  const dt = Math.min(MAX_DT, Math.max(0, (now - prev) / 1000));
  prev = now;
  let time = (now - start) / 1000;
  if (time <= lastTime) time = lastTime + 1e-4;
  lastTime = time;

  const fade = show.step(dt);
  let settings = store.get();
  if (settings.sound) {
    const state = audio.state();
    if (state !== 'on' && state !== 'asking') {
      // the stream ended or failed after it was on
      store.set({ sound: 0 }, 'main');
      ui.setMic(state);
      settings = store.get();
    }
  }
  lastAudio = settings.sound ? audio.frame(dt, settings.sens) : SILENCE;
  const { width, height } = size();
  lastFrame = { time, dt, width, height, dpr: win.devicePixelRatio || 1, fade, audio: lastAudio };
  lastView = camera.step(dt, settings, { width, height });
  renderer.draw(settings, lastView, lastFrame);
  if (starting) {
    starting.remove();
    starting = null;
  }
  hook.frames++;
  hook.ready = true;
  if (!doc.hidden) raf = requestAnimationFrame(tick);
}

doc.addEventListener('visibilitychange', () => {
  if (doc.hidden) {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  } else if (!raf) {
    prev = performance.now();
    raf = requestAnimationFrame(tick);
  }
});
raf = requestAnimationFrame(tick);
