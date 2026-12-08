import { test } from 'node:test';
import assert from 'node:assert/strict';
import { distanceM } from '../src/geo.ts';
import { badgeProgress } from '../src/badges.ts';
import {
  MAX_PLOTS, PLOT_SIZES, compareVisits, dayWords, findsIn, normalizePlots, plotExtras, plotRing, plotStats, plotTitle, plotVisits, speciesIn,
  type PlotFind, type StudyPlot,
} from '../src/studyPlots.ts';

const plot: StudyPlot = { id: 'p1', name: 'Pond edge', lat: 44.65, lon: -63.57, radiusM: 25, createdAt: '2026-05-01T12:00:00Z' };
const dayOf = (iso: string) => iso.slice(0, 10);
/** A find `m` metres north of the plot's middle. */
const at = (id: string, m: number, when: string, species?: string): PlotFind => ({ id, createdAt: when, lat: 44.65 + m / 111195, lon: -63.57, species });

test('the ring is round on the ground and closed', () => {
  for (const lat of [0, 44.65, 60]) {
    const ring = plotRing({ lat, lon: -63.57, radiusM: 50 });
    assert.equal(ring.length, 65);
    assert.deepEqual(ring[0], ring[64]);
    for (const [lon, la] of ring) assert.ok(Math.abs(distanceM(lat, -63.57, la, lon) - 50) < 0.05);
  }
});

test('a find is in a plot by where it is; a find with no place is in none', () => {
  const finds = [at('in', 10, '2026-05-02T10:00:00Z'), at('edge', 24.9, '2026-05-02T11:00:00Z'), at('out', 26, '2026-05-02T12:00:00Z'),
    { id: 'nowhere', createdAt: '2026-05-02T13:00:00Z' }];
  assert.deepEqual(findsIn(plot, finds).map(f => f.id), ['in', 'edge']);
});

test('a visit is a day with a find inside, oldest first', () => {
  const finds = [at('c', 5, '2026-07-10T10:00:00Z'), at('a', 5, '2026-05-02T10:00:00Z'), at('b', 8, '2026-05-02T15:00:00Z'), at('far', 500, '2026-06-01T10:00:00Z')];
  const v = plotVisits(plot, finds, dayOf);
  assert.deepEqual(v.map(x => [x.day, x.finds.map(f => f.id)]), [['2026-05-02', ['a', 'b']], ['2026-07-10', ['c']]]);
  assert.deepEqual(plotStats(plot, finds, dayOf), { finds: 3, visits: 2, months: 2, species: 0 });
  assert.deepEqual(plotStats(plot, [], dayOf), { finds: 0, visits: 0, months: 0, species: 0 });
});

test('species seen, and what changed between two visits', () => {
  const finds = [at('1', 2, '2026-05-02T10:00:00Z', 'Red Maple'), at('2', 3, '2026-05-02T10:05:00Z', 'Wood Frog'),
    at('3', 2, '2026-08-02T10:00:00Z', 'Red Maple'), at('4', 4, '2026-08-02T10:10:00Z', 'Blue Jay'), at('5', 4, '2026-08-02T10:20:00Z')];
  assert.deepEqual(speciesIn(plot, finds, dayOf)[0], { name: 'Red Maple', times: 2, first: '2026-05-02', last: '2026-08-02' });
  assert.equal(plotStats(plot, finds, dayOf).species, 3);
  const [a, b] = plotVisits(plot, finds, dayOf);
  assert.deepEqual(compareVisits(a, b), { fresh: ['Blue Jay'], gone: ['Wood Frog'], both: ['Red Maple'] });
});

test('stored plots are read with care', () => {
  assert.deepEqual(normalizePlots(undefined), []);
  assert.deepEqual(normalizePlots('x'), []);
  const out = normalizePlots([plot, { ...plot }, { id: 'b', lat: 1, lon: 2, radiusM: 12 }, { id: 'c', lat: 91, lon: 0, radiusM: 10 }, { id: 'd', lat: 1, lon: 1 }, null]);
  assert.deepEqual(out.map(p => p.id), ['p1', 'b']);
  assert.equal(out[1].radiusM, 10);
  assert.equal(out[1].name, '');
  assert.equal(plotTitle(out[1], 1), 'Study plot 2');
  assert.equal(normalizePlots(Array.from({ length: 30 }, (_, i) => ({ ...plot, id: `x${i}` }))).length, MAX_PLOTS);
  assert.ok(PLOT_SIZES.every(s => s.label.length <= 7 && s.radiusM > 0));
});

test('day words do not move with the time zone', () => {
  assert.equal(dayWords('2026-05-02'), '2 May 2026');
  assert.equal(dayWords('2026-12-31'), '31 Dec 2026');
});

test('plot badges: listed only with science, and earned from the plots', () => {
  const clock = { dayOf, hourOf: () => 12 };
  assert.ok(!badgeProgress([], clock, {}).some(b => b.science));
  const finds = [at('a', 5, '2026-05-02T10:00:00Z'), at('b', 5, '2026-06-02T10:00:00Z'), at('c', 5, '2026-07-02T10:00:00Z')];
  const none = plotExtras([plot], [], dayOf);
  assert.deepEqual(none, { plotsWithFinds: 0, plotMostVisits: 0, plotMostMonths: 0 });
  const by = (x: object) => Object.fromEntries(badgeProgress([], clock, { science: true, ...x }).map(b => [b.id, b]));
  assert.equal(by(none).plot1.earned, false);
  const one = by(plotExtras([plot], finds.slice(0, 1), dayOf));
  assert.equal(one.plot1.earned, true);
  assert.equal(one.plot3.value, 1);
  const all = by(plotExtras([plot, { ...plot, id: 'p2', lat: 45 }], finds, dayOf));
  assert.equal(all.plot3.earned, true);
  assert.equal(all.plotSeasons.earned, true);
  assert.deepEqual(plotExtras([], finds, dayOf), none);
});
