// link-roundtrip (R9): the address holds the look, opening it restores it, the button copies it.
import { SCHEMA } from '../../../src/contracts.js';
import { go } from './_util.mjs';

export const id = 'link-roundtrip';
export const requirement = 'R9';
export const engines = ['chromium'];
export const timeoutMs = 120000;
export const description = 'Opened in the void with spin and speed 0, the look is changed through the controls and the picture (Cube, Discrete dots, palette Ember, a drag, two wheel notches). Within 1 s the page address holds s=cube, l=dots, c=ember and the new yaw and distance. A second page opened on that address has every setting the address holds equal to the first page\'s (numbers within 0.001) and, settled, the same picture (at most 2% of cells over margin 8, 48 columns). The Copy link button puts that address on the clipboard (Chromium, clipboard permission granted).';

export async function run(ctx) {
  const context = await ctx.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
  const { openPage, readCanvas, compareReadings, hookSettings, settle } = ctx.lib;
  const { page, log } = await openPage(context, ctx.url, { hash: 'e=void&r=0&v=0', timeoutMs: 90000 });
  await go(page, 'e=void&r=0&v=0');
  if (await page.isHidden('#psv-panel')) await page.click('#psv-b-panel');
  await page.click('#psv-c-solid-cube');
  await page.click('#psv-c-style-dots');
  await page.selectOption('#psv-c-palette', 'ember');
  await page.mouse.move(500, 360);
  await page.mouse.down();
  for (let i = 1; i <= 6; i++) await page.mouse.move(500 - i * 10, 360 - i * 4);
  await page.waitForTimeout(150);
  await page.mouse.up();
  await ctx.lib.wheel(page, { at: [500, 360], deltaY: 100, times: 2, pauseMs: 60 });
  await page.waitForTimeout(1000);
  await settle(page);
  const url = page.url();
  const hash = new URL(url).hash;
  const a = await hookSettings(page);
  const holds = ['s=cube', 'l=dots', 'c=ember'].every((p) => hash.includes(p)) && /[#&]y=/.test(hash) && /[#&]z=/.test(hash);
  const first = await readCanvas(page, { cols: 48 });
  await page.click('#psv-a-link');
  await page.waitForTimeout(300);
  const clip = await page.evaluate(() => navigator.clipboard.readText()).catch((e) => `unreadable: ${e.message}`);
  const second = await openPage(context, url, { timeoutMs: 90000 });
  await settle(second.page);
  await second.page.waitForTimeout(200);
  const b = await hookSettings(second.page);
  const diffs = Object.keys(SCHEMA).filter((k) => SCHEMA[k].link).filter((k) => (typeof a[k] === 'number' ? Math.abs(a[k] - b[k]) > 0.001 : a[k] !== b[k]));
  const share = compareReadings(first, await readCanvas(second.page, { cols: 48 }), { margin: 8 }).share;
  const errors = [...log.errors, ...second.log.errors];
  const pass = holds && !diffs.length && share <= 0.02 && clip === url && !errors.length;
  return { pass, detail: { hash, holds, diffs, share: +share.toFixed(3), clipboard: clip === url ? 'the address' : String(clip).slice(0, 80), errors: errors.slice(0, 3) } };
}
