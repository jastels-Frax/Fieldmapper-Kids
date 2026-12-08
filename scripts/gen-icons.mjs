#!/usr/bin/env node
/**
 * Writes the app icons in public/ from the logo's badge (src/logos.ts), so the icon and the opening screen can
 * never show two different Scouts. Run it after changing the badge:
 *
 *   node scripts/gen-icons.mjs
 *
 * The two SVGs need nothing. The PNGs are drawn by Chromium through Playwright, which is not a dependency of this
 * repo: where it is not installed the script says so and leaves the PNGs as they are.
 */
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { badgeSvg } from '../src/logos.ts';

const pub = fileURLToPath(new URL('../public/', import.meta.url));
const svg = shape => badgeSvg('icon', shape).replace(' role="img"', '') + '\n';
writeFileSync(pub + 'icon.svg', svg('rounded'));
writeFileSync(pub + 'icon-maskable.svg', svg('square'));

let chromium;
for (const from of [import.meta.url, process.cwd() + '/', '/']) {
  try { ({ chromium } = createRequire(from)('playwright')); break; } catch { /* try the next place */ }
}
if (!chromium) {
  console.log('Wrote the SVG icons. Playwright is not installed, so the PNG icons were left as they are.');
  process.exit(0);
}
const browser = await chromium.launch();
const png = async (name, shape, size) => {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<body style="margin:0;background:transparent">${badgeSvg('icon', shape).replace('<svg ', `<svg width="${size}" height="${size}" `)}</body>`);
  writeFileSync(pub + name, await page.screenshot({ omitBackground: true }));
  await page.close();
};
await png('icon-512.png', 'rounded', 512);
await png('icon-maskable-512.png', 'square', 512);
await png('icon-180.png', 'square', 180);
await browser.close();
console.log('Wrote icon.svg, icon-maskable.svg, icon-512.png, icon-maskable-512.png and icon-180.png.');
