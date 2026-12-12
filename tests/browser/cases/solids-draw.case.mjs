// solids-draw (R1): each solid is drawn where the camera says it is, and the five differ.
import { SOLIDS } from '../../../src/contracts.js';
import { go, lumas, outline } from './_util.mjs';

export const id = 'solids-draw';
export const requirement = 'R1';
export const engines = ['chromium', 'firefox', 'webkit'];
export const timeoutMs = 150000;
export const description = 'In the void with spin and speed 0, for each of the five solids the canvas (64 columns of cells) is lit where the outline computed in JavaScript from the solid\'s vertices and the hook\'s camera says the lamp is: at least 85% of the cells whose centre is more than 20 CSS px inside the outline have a luma over 6, and at most 3% of the cells more than 40 px outside it (past the near glow) do. The five pictures differ pairwise in more than 5% of cells (margin 8 of 255).';

const LIT = 6;

export async function run(ctx) {
  const { page, log } = await ctx.open({ hash: 's=tetra&e=void&r=0&v=0', timeoutMs: 90000 });
  const { readCanvas, compareReadings, hookView } = ctx.lib;
  const detail = {};
  const readings = [];
  let pass = true;
  for (const s of SOLIDS) {
    await go(page, `s=${s.id}&e=void&r=0&v=0`);
    const view = await hookView(page);
    const r = await readCanvas(page, { cols: 64 });
    const px = r.width / r.cols / (await page.evaluate(() => devicePixelRatio || 1));
    const dist = outline(view, s.id, r).map((d) => d * px);
    const l = lumas(r);
    let inN = 0; let inLit = 0; let outN = 0; let outLit = 0;
    dist.forEach((d, c) => {
      if (d > 20) { inN++; if (l[c] > LIT) inLit++; }
      if (d < -40) { outN++; if (l[c] > LIT) outLit++; }
    });
    const inside = inN ? inLit / inN : 0;
    const outside = outN ? outLit / outN : 1;
    detail[s.id] = { inside: +inside.toFixed(3), outside: +outside.toFixed(3), cells: [inN, outN] };
    if (!(inN >= 20 && inside >= 0.85 && outside <= 0.03)) pass = false;
    readings.push(r);
  }
  let minShare = 1;
  for (let i = 0; i < readings.length; i++) {
    for (let j = i + 1; j < readings.length; j++) minShare = Math.min(minShare, compareReadings(readings[i], readings[j], { margin: 8 }).share);
  }
  detail.minPairShare = +minShare.toFixed(3);
  if (minShare <= 0.05) pass = false;
  if (log.errors.length) { pass = false; detail.errors = log.errors.slice(0, 3); }
  return { pass, detail };
}
