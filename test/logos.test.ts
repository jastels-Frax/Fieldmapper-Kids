import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LOGOS, badgeSvg, logoFor, subtitleFor, subtitleText, type Subtitle } from '../src/logos.ts';
import { THEMES } from '../src/look.ts';
import { TIERS } from '../src/tiers.ts';

const SUBS: Subtitle[] = ['adventures', 'observations'];

test('the Field Journal has its label, and every other look the OZONE badge', () => {
  for (const t of THEMES) assert.equal(logoFor(t.id), t.id === 'journal' ? 'journal' : 'ozone');
});

test('the subtitle is Observations for the teen tier and Adventures for everyone else', () => {
  for (const t of TIERS) assert.equal(subtitleFor(t.id), t.id === 'surveyor' ? 'observations' : 'adventures');
  assert.equal(subtitleFor(undefined), 'adventures');
  assert.equal(subtitleText('adventures'), 'Environmental Adventures');
  assert.equal(subtitleText('observations'), 'Environmental Observations');
});

test('each logo names the app and its subtitle, with ids that are its own', () => {
  for (const id of Object.keys(LOGOS) as (keyof typeof LOGOS)[]) for (const sub of SUBS) {
    const svg = LOGOS[id].svg(sub);
    assert.match(svg, new RegExp(`aria-label="OZONE for Kids\\. ${subtitleText(sub)}"`));
    const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(ids).size, ids.length, `${id}: an id is used twice`);
    for (const ref of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(ref[1]), `${id}: ${ref[1]} is not defined`);
    assert.ok(!/<script|href=|<image/i.test(svg), 'constant drawing only: nothing fetched, nothing run');
  }
});

test('the acorn under the wordmark is whole: inside the drawing, with nothing set over it', () => {
  for (const id of Object.keys(LOGOS) as (keyof typeof LOGOS)[]) {
    const svg = LOGOS[id].svg('observations');
    const hgt = Number(/viewBox="0 0 \d+ (\d+)"/.exec(svg)![1]);
    // The acorn is the group holding the nut (drawn from y = -17, its stalk, to y = 23, its tip, before scaling).
    const m = /<g transform="translate\(([\d.]+) ([\d.]+)\) scale\(([\d.]+)\)">\s*<path d="M-11 -2/.exec(svg);
    assert.ok(m, `${id}: no acorn`);
    const [y, k] = [Number(m[2]), Number(m[3])];
    const tip = y + 23 * k;
    assert.ok(y - 17 * k > 0 && tip < hgt, `${id}: the acorn runs out of the drawing`);
    // What is set under the rule starts below the acorn's tip. Lettering sits on a baseline, so its top is
    // the baseline less its height: 0.72 of the size for capitals and tall letters.
    const after = svg.slice(svg.indexOf(m[0]) + m[0].length);
    const text = /<text[^>]* y="([\d.]+)"[^>]* font-size="([\d.]+)"/.exec(after);
    const path = /<path transform="translate\([\d.]+ ([\d.]+)\) scale\(([\d.]+)\)"/.exec(after);
    const top = text ? Number(text[1]) - 0.72 * Number(text[2]) : Number(path![1]) - 0.72 * 60 * Number(path![2]);
    assert.ok(top > tip, `${id}: the words under the rule start at ${top}, over the acorn's tip at ${tip}`);
  }
});

test('the app icons are the badge, as scripts/gen-icons.mjs writes them', () => {
  const read = (f: string) => readFileSync(new URL(`../public/${f}`, import.meta.url), 'utf8').trim();
  assert.equal(read('icon.svg'), badgeSvg('icon', 'rounded').replace(' role="img"', ''));
  assert.equal(read('icon-maskable.svg'), badgeSvg('icon', 'square').replace(' role="img"', ''));
});
