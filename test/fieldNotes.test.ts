import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BEHAVIOURS, FIELD_COLUMNS, MEASURES, SETTINGS, SURE, WEATHER, fieldCells, fieldLines, keepsFieldNotes, measureWords, normalizeFieldNotes, questionsFor, readNumber } from '../src/fieldNotes.ts';
import { sheetCsv, sheetRows, sortRows, SHEET_COLUMNS } from '../src/dataSheet.ts';
import { TIERS } from '../src/tiers.ts';
import type { Find } from '../src/types.ts';

test('field notes are kept by the Naturalist and the Surveyor only', () => {
  assert.deepEqual(TIERS.filter(t => keepsFieldNotes(t.id)).map(t => t.id), ['naturalist', 'surveyor']);
});

test('every pick has a unique id, a picture and a short word', () => {
  for (const list of [WEATHER, SETTINGS, BEHAVIOURS, SURE, MEASURES]) {
    assert.equal(new Set(list.map(x => x.id)).size, list.length);
    for (const x of list) {
      assert.ok(x.emoji && x.label);
      assert.ok(x.label.length <= 14, `${x.label} is too long for a tile`);
    }
  }
});

test('only the questions that fit the find are asked', () => {
  assert.deepEqual(questionsFor('bird', true), { behaviour: true, setting: true, sure: true });
  assert.equal(questionsFor('sign', false).behaviour, false, 'tracks and scat are not doing anything');
  assert.equal(questionsFor('tree', false).behaviour, false);
  assert.equal(questionsFor('tree', false).sure, false, 'nothing to be sure of without a name');
  assert.equal(questionsFor('forest', true).setting, false, 'a habitat is itself the place');
});

test('a typed number is a number or no answer, never a guess', () => {
  assert.equal(readNumber(' 14 ', -45, 45), 14);
  assert.equal(readNumber('8,5', 0.1, 10000), 8.5, 'a comma is a decimal point');
  assert.equal(readNumber('-3', -45, 45), -3);
  for (const bad of ['', '  ', 'about 5', '5cm', '1e3', '0x10', 'Infinity', '--2', '3.']) assert.equal(readNumber(bad, -45, 45), undefined, bad);
  assert.equal(readNumber('60', -45, 45), undefined, 'out of range');
  assert.equal(readNumber('2.5', 1, 100, true), undefined, 'a count is a whole number');
  assert.equal(readNumber('0', 1, 100, true), undefined, 'a count of none is not a find');
});

test('blank is not zero: empty notes are absent, and a zero temperature is a real answer', () => {
  assert.equal(normalizeFieldNotes(undefined), undefined);
  assert.equal(normalizeFieldNotes({}), undefined);
  assert.equal(normalizeFieldNotes({ behaviour: [], measureOf: 'tall', weather: 'tornado' }), undefined);
  assert.deepEqual(normalizeFieldNotes({ tempC: 0 }), { tempC: 0 });
  assert.deepEqual(fieldLines(undefined), []);
  assert.ok(Object.values(fieldCells(undefined)).every(v => v === ''));
});

test('notes are read back clean: unknown ids and out-of-range numbers go, and answers that no longer fit the kind', () => {
  const raw = { weather: ['windy', 'rain', 'tornado'], tempC: 11.5, setting: 'wetland', behaviour: ['calling', 'dancing', 'feeding'], countN: 3, measureCm: 12, measureOf: 'tall', sure: 'think', extra: 1 };
  assert.deepEqual(normalizeFieldNotes(raw, 'bird', true), { weather: ['rain', 'windy'], tempC: 11.5, setting: 'wetland', behaviour: ['feeding', 'calling'], countN: 3, measureCm: 12, measureOf: 'tall', sure: 'think' });
  const tree = normalizeFieldNotes(raw, 'tree', false)!;
  assert.equal(tree.behaviour, undefined, 'a tree was not calling');
  assert.equal(tree.sure, undefined, 'no name, nothing to be sure of');
  assert.equal(normalizeFieldNotes(raw, 'forest', true)!.setting, undefined);
  assert.deepEqual(normalizeFieldNotes({ countN: 2.5, tempC: 99, measureCm: -1 }), undefined);
  assert.deepEqual(normalizeFieldNotes({ measureCm: 30 }), { measureCm: 30, measureOf: 'long' });
});

test('the weather is any number of kinds, and a find from 3.2.0, which kept one word, still reads', () => {
  assert.deepEqual(normalizeFieldNotes({ weather: 'rain' }), { weather: ['rain'] });
  assert.deepEqual(normalizeFieldNotes({ weather: ['windy', 'rain', 'rain'] }), { weather: ['rain', 'windy'] }, 'in the list order, each once');
  assert.equal(normalizeFieldNotes({ weather: [] }), undefined);
  assert.equal(fieldCells({ weather: ['rain', 'windy'] }).weather, 'Rain;Windy');
});

test('the notes in words', () => {
  assert.equal(measureWords(8.5), '8.5 cm long');
  assert.equal(measureWords(150, 'tall'), '1.5 m tall');
  assert.equal(measureWords(40, 'wide'), '40 cm across');
  assert.deepEqual(fieldLines({ weather: ['rain', 'windy'], tempC: 11, behaviour: ['feeding', 'group'], countN: 12, measureCm: 30, measureOf: 'long', sure: 'think' }).map(l => l.text),
    ['Rain, Windy, 11 °C', 'Eating, In a group', '12 counted', '30 cm long', 'I think that is its name']);
  assert.deepEqual(fieldLines({ tempC: -2 }).map(l => l.text), ['-2 °C']);
  assert.deepEqual(Object.keys(fieldCells({ weather: ['fog'] })), [...FIELD_COLUMNS]);
});

const find = (over: Partial<Find>): Find => ({ id: 'x', createdAt: '2026-06-01T12:00:00.000Z', category: 'bird', colours: [], pictures: [], ...over });
const FINDS: Find[] = [
  find({ id: 'a', createdAt: '2026-06-01T12:00:00.000Z', species: { name: 'Blue Jay', scientific: 'Cyanocitta cristata' }, lat: 44.648812, lon: -63.575245, field: { countN: 12, weather: ['sunny', 'windy'], tempC: 18, behaviour: ['calling'], sure: 'sure' } }),
  find({ id: 'b', createdAt: '2026-06-03T12:00:00.000Z', category: 'tree', nickname: '=SUM(A1)', count: 'few', field: { measureCm: 250, measureOf: 'tall' } }),
  find({ id: 'c', createdAt: '2026-06-02T12:00:00.000Z', category: 'bug', field: { countN: 2 } }),
];

test('the data sheet: a row per find, exact places only together, and sorting that keeps blanks last', () => {
  const rows = sheetRows(FINDS, false);
  assert.deepEqual(Object.keys(rows[0].cells), SHEET_COLUMNS.map(c => c.id));
  assert.equal(rows[0].cells.name, 'Blue Jay');
  assert.equal(rows[0].cells.weather, 'Sunny, Windy, 18 °C');
  assert.equal(rows[0].cells.place, 'On the map', 'no coordinates on their own');
  assert.equal(sheetRows(FINDS, true)[0].cells.place, '44.64881, -63.57525');
  assert.equal(rows[1].cells.place, '');
  assert.equal(rows[1].cells.size, '2.5 m tall');
  assert.equal(rows[1].cells.count, 'A few', 'the rough count where none was counted');
  assert.deepEqual(sortRows(rows, 'date', true).map(r => r.id), ['b', 'c', 'a']);
  assert.deepEqual(sortRows(rows, 'count', true).map(r => r.id), ['a', 'c', 'b'], 'counted numbers before a rough count');
  assert.deepEqual(sortRows(rows, 'weather', false).map(r => r.id), ['a', 'b', 'c'], 'blank weather last, newest first among them');
  assert.deepEqual(sortRows(rows, 'weather', true).map(r => r.id), ['a', 'b', 'c'], 'and last the other way round too');
  assert.deepEqual(sortRows(rows, 'name', false).map(r => r.id), ['b', 'a', 'c']);
});

test('the data sheet file: oldest first, rough places, safe for a spreadsheet', () => {
  const lines = sheetCsv(FINDS).split('\r\n');
  assert.equal(lines.length, 4);
  const head = lines[0].split(',');
  for (const c of FIELD_COLUMNS) assert.ok(head.includes(c), c);
  assert.ok(head.includes('latitude_rough') && !head.includes('latitude'));
  assert.match(lines[1], /^2026-06-01/);
  assert.ok(lines[1].includes('44.649,-63.575'), 'three decimals: about 100 m');
  assert.ok(!sheetCsv(FINDS).includes('44.6488'), 'the exact place is nowhere in the file');
  assert.ok(lines[3].includes("'=SUM(A1)"), 'a name that looks like a formula is made text');
  assert.ok(lines[1].includes(',12,'));
});
