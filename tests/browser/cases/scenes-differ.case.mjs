// scenes-differ (R4): the three settings are what their names say, and switching back restores each.
import { go, lumas, outline } from './_util.mjs';

export const id = 'scenes-differ';
export const requirement = 'R4';
export const engines = ['chromium'];
export const timeoutMs = 150000;
export const description = "The dodecahedron, spin and speed 0, in studio, void, space and studio again. Away from the lamp (cells more than 6 cells outside the outline computed from the vertices and the camera, past the bloom's reach; 64 columns): in the void every such cell has a largest channel of at most 3 (black). In the full-resolution canvas either side of the lamp (the left and right quarters of the width, full height) the bright points (luma over 60 and over twice the mean of their 5 x 5 neighbourhood) number at least 30 in space and 0 in the void. Under the lamp (the cells below the outline's lowest point, within its width) the studio's mean luma exceeds the void's by at least 4 (a lit surface). Switching back: the second studio picture matches the first over the lamp (at most 3% of the cells inside the outline over margin 8; the studio's backdrop lights drift with time, so they are not compared cell by cell), its surface under the lamp is within 15% of the first's mean luma, and it has no bright points left from space.";

async function stars(page) {
  return page.evaluate(() => new Promise((done) => requestAnimationFrame(() => {
    const canvas = document.getElementById('psv-canvas');
    const gl = canvas.getContext('webgl2');
    const w = canvas.width;
    const h = canvas.height;
    const px = new Uint8Array(w * h * 4);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const L = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) L[i] = 0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2];
    let n = 0;
    let sum = 0;
    for (let y = 2; y < h - 2; y++) {
      for (let x = 2; x < w - 2; x++) {
        if (x >= w * 0.25 && x < w * 0.75) continue; // the strips either side of the lamp
        const v = L[y * w + x];
        sum += v;
        if (v <= 60) continue;
        let m = 0;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) m += L[(y + dy) * w + x + dx];
        if (v > (2 * m) / 25) n++;
      }
    }
    done({ points: n, mean: sum / ((w - 4) * (h - 4) / 2) });
  })));
}

export async function run(ctx) {
  const { page, log } = await ctx.open({ hash: 'r=0&v=0', timeoutMs: 120000 });
  const { readCanvas, compareReadings, hookView } = ctx.lib;
  const out = {};
  const readings = {};
  let dist = null;
  let reading = null;
  for (const [key, scene] of [['studio', 'studio'], ['void', 'void'], ['space', 'space'], ['studio2', 'studio']]) {
    await go(page, `r=0&v=0&e=${scene}`, { timeoutMs: 90000 });
    reading = await readCanvas(page, { cols: 64 });
    dist ??= outline(await hookView(page), 'dodeca', reading);
    readings[key] = reading;
    out[key] = { ...(await stars(page)), scale: (await ctx.lib.hookInfo(page)).scale };
  }
  const cols = reading.cols;
  // cells under the lamp: rows below the outline's lowest inside cell, columns within its span
  let lowRow = 0;
  let c0 = cols;
  let c1 = 0;
  dist.forEach((d, c) => { if (d > 0) { lowRow = Math.max(lowRow, Math.floor(c / cols)); c0 = Math.min(c0, c % cols); c1 = Math.max(c1, c % cols); } });
  const under = (r) => {
    const l = lumas(r);
    let s = 0; let n = 0;
    for (let c = 0; c < l.length; c++) {
      const row = Math.floor(c / cols);
      const col = c % cols;
      if (row > lowRow + 1 && col >= c0 && col <= c1 && dist[c] < -1) { s += l[c]; n++; }
    }
    return n ? s / n : 0;
  };
  let voidMax = 0;
  dist.forEach((d, c) => { if (d < -6) voidMax = Math.max(voidMax, ...readings.void.thumb.slice(c * 3, c * 3 + 3)); });
  const studioUnder = under(readings.studio);
  const voidUnder = under(readings.void);
  const lampOnly = (r) => ({ ...r, thumb: r.thumb.map((v, i) => (dist[Math.floor(i / 3)] > 1 ? v : 0)) });
  const inside = dist.filter((d) => d > 1).length / dist.length;
  const back = compareReadings(lampOnly(readings.studio), lampOnly(readings.studio2), { margin: 8 }).share / Math.max(inside, 1e-3);
  const studio2Under = under(readings.studio2);
  const pass = voidMax <= 3 && out.space.points >= 30 && out.void.points === 0 && studioUnder - voidUnder >= 4 && back <= 0.03 && Math.abs(studio2Under - studioUnder) <= 0.15 * studioUnder && out.studio2.points === 0 && !log.errors.length;
  return { pass, detail: { voidMax: +voidMax.toFixed(1), scale: out.space.scale, points: { space: out.space.points, void: out.void.points, studio: out.studio.points, studio2: out.studio2.points }, under: { studio: +studioUnder.toFixed(1), void: +voidUnder.toFixed(1), studio2: +studio2Under.toFixed(1) }, back: +back.toFixed(3), errors: log.errors.slice(0, 3) } };
}
