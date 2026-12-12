// save-still (R8): the button and the key each save a PNG of the picture.
import { go } from './_util.mjs';

export const id = 'save-still';
export const requirement = 'R8';
export const engines = ['chromium', 'firefox'];
export const timeoutMs = 90000;
export const description = 'The cube in the void, spin and speed 0. The Save PNG button, then the S key, each give a download whose name ends in .png and names the solid, whose bytes decode as a PNG of the canvas\'s pixel size, and whose mean colour is within 4 of the canvas\'s own mean (read through its WebGL2 context) in each channel.';

export async function run(ctx) {
  const hash = 's=cube&e=void&r=0&v=0';
  const { page, log } = await ctx.open({ hash, timeoutMs: 90000 });
  const { readCanvas, meanColour, catchDownload, readPng, isPng } = ctx.lib;
  await go(page, hash);
  const canvas = await readCanvas(page, { cols: 32 });
  const want = meanColour(canvas);
  const results = [];
  let pass = true;
  const judge = (name, dl) => {
    const r = { name, file: dl.name };
    let ok = /\.png$/.test(dl.name) && dl.name.includes('cube') && isPng(dl.bytes);
    if (ok) {
      const png = readPng(dl.bytes);
      let sum = [0, 0, 0];
      for (let i = 0; i < png.pixels.length; i += 4) { sum[0] += png.pixels[i]; sum[1] += png.pixels[i + 1]; sum[2] += png.pixels[i + 2]; }
      const n = png.pixels.length / 4;
      const mean = sum.map((v) => v / n);
      r.size = [png.width, png.height];
      r.mean = mean.map((v) => +v.toFixed(1));
      ok = png.width === canvas.width && png.height === canvas.height && mean.every((v, k) => Math.abs(v - want[k]) <= 4);
    }
    r.ok = ok;
    if (!ok) pass = false;
    results.push(r);
  };
  if (await page.isHidden('#psv-panel')) await page.click('#psv-b-panel');
  judge('button', await catchDownload(page, () => page.click('#psv-a-still')));
  await page.focus('#psv-canvas');
  judge('key', await catchDownload(page, () => page.keyboard.press('s')));
  if (log.errors.length) pass = false;
  return { pass, detail: { canvas: [canvas.width, canvas.height], want: want.map((v) => +v.toFixed(1)), results, errors: log.errors.slice(0, 3) } };
}
