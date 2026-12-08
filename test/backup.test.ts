import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import { BACKUP_FORMAT, BACKUP_STORES, BACKUP_VERSION, LOCAL_KEY, describeBackup, describeRestored, packBackup, readBackup, type Dump } from '../src/backup.ts';
import { isStoredBytes } from '../src/storedBytes.ts';

const bytes = (...n: number[]) => ({ __bytes: new Uint8Array(n).buffer, type: 'image/jpeg' });
const META = { dbVersion: 6, appVersion: '3.1.0', createdAt: '2026-12-08T12:00:00.000Z', local: { 'scout.tour.p1': '{"map":1}' } };

function dump(): Dump {
  return {
    profiles: [{ id: 'p1', name: 'Robin', createdAt: '2026-01-01', photo: bytes(1, 2, 3), favourites: ['f1'] }, { id: 'p2', name: '', createdAt: '2026-01-02' }],
    finds: [{ id: 'f1', profileId: 'p1', category: 'bird', lat: 44.6488, lon: -63.5752, thumb: bytes(9), pictures: [{ id: 'a', kind: 'photo' }] }],
    findMedia: [{ id: 'f1', pictures: { a: bytes(4, 5, 6, 7) }, voices: [bytes(8), bytes()] }],
    sketches: [], photoSpots: [], spotMedia: [], walks: [{ id: 'w1', points: [[-63.5, 44.6, 1]] }],
    trails: [{ day: '2026-12-01', points: [] }], huntRuns: [], customHunts: [], speciesLists: [],
    settings: [{ activeProfileId: 'p1', sounds: true }],
  };
}

test('the stores a backup carries are the stores the database has', () => {
  const src = readFileSync(new URL('../src/storage.ts', import.meta.url), 'utf8');
  const made = [...src.matchAll(/createObjectStore\('(\w+)'/g)].map(m => m[1]).sort();
  assert.deepEqual(BACKUP_STORES.map(s => s.name).sort(), made, 'a new store must join BACKUP_STORES, or a backup silently leaves it out');
  for (const s of BACKUP_STORES) if (s.key) assert.match(src, new RegExp(`createObjectStore\\('${s.name}', \\{ keyPath: '${s.key}' \\}`), s.name);
});

test('a backup comes back exactly: every record, every byte, exact places', () => {
  const before = dump();
  const read = readBackup(packBackup(before, META), 6);
  assert.ok(typeof read !== 'string', String(read));
  assert.equal(read.missing, 0);
  assert.deepEqual(read.dump, dump());
  assert.deepEqual(before, dump(), 'packing does not change what it was given');
  const photo = (read.dump.profiles[0] as { photo: unknown }).photo;
  assert.ok(isStoredBytes(photo), 'bytes come back as the database stores them');
  assert.equal((read.dump.finds[0] as { lat: number }).lat, 44.6488);
  assert.deepEqual(read.manifest.explorers, ['Robin', 'Explorer']);
  assert.equal(read.manifest.counts.finds, 1);
  assert.deepEqual(read.manifest.local, META.local);
});

test('the zip is readable by a person: a manifest, a file per store, and the pictures as files', () => {
  const files = unzipSync(packBackup(dump(), META));
  const manifest = JSON.parse(strFromU8(files['backup.json']));
  assert.equal(manifest.format, BACKUP_FORMAT);
  assert.equal(manifest.version, BACKUP_VERSION);
  for (const s of BACKUP_STORES) assert.ok(files[`stores/${s.name}.json`], s.name);
  assert.equal(Object.keys(files).filter(k => k.startsWith('blobs/')).length, 5);
  assert.ok(!strFromU8(files['stores/findMedia.json']).includes('__bytes'));
});

test('a file that is not a usable backup is refused in words, never half-read', () => {
  assert.match(readBackup(strToU8('hello'), 6) as string, /could not be opened/);
  assert.match(readBackup(zipSync({ 'finds.csv': strToU8('a,b') }), 6) as string, /not a backup/);
  assert.match(readBackup(zipSync({ 'backup.json': strToU8(JSON.stringify({ format: 'other' })) }), 6) as string, /not a backup/);
  const zip = packBackup(dump(), META);
  assert.match(readBackup(zip, 5) as string, /newer version/, 'records written under a newer database are not guessed at');
  const files = unzipSync(zip);
  delete files['stores/finds.json'];
  assert.match(readBackup(zipSync(files), 6) as string, /damaged/);
  files['stores/finds.json'] = strToU8('{"not":"a list"}');
  assert.match(readBackup(zipSync(files), 6) as string, /damaged/);
});

test('a damaged or doctored backup: missing pictures are counted, strange records and keys are left out', () => {
  const files = unzipSync(packBackup(dump(), META));
  delete files['blobs/0'];
  files['stores/finds.json'] = strToU8(JSON.stringify([{ id: 'f1', thumb: { __file: '../../etc/passwd', type: 'x' } }, { id: '' }, 'text', null, { noKey: true }, { id: 7 }]));
  files['stores/settings.json'] = strToU8(JSON.stringify([{ a: 1 }, { a: 2 }]));
  files['backup.json'] = strToU8(JSON.stringify({ ...JSON.parse(strFromU8(files['backup.json'])), local: { 'scout.tour.p1': 'x', 'scout.gate.lock': 'y', other: 'z', 'scout.tour.p2': 5 } }));
  const read = readBackup(zipSync(files), 6);
  assert.ok(typeof read !== 'string');
  assert.equal(read.missing, 2, 'the removed file and the path outside blobs/');
  assert.deepEqual(read.dump.finds, [{ id: 'f1' }]);
  assert.ok(!('photo' in (read.dump.profiles[0] as object)), 'a missing picture is absent, never an empty one');
  assert.deepEqual(read.dump.settings, [{ a: 1 }], 'one settings record');
  assert.deepEqual(read.manifest.local, { 'scout.tour.p1': 'x' }, 'only tour keys, only text');
  assert.equal(read.manifest.counts.finds, 1, 'counts are of what was read, not what the file claims');
  assert.ok(LOCAL_KEY.test('scout.tour.abc-123') && !LOCAL_KEY.test('scout.gate.lock'));
});

test('the words before and after a restore', () => {
  const read = readBackup(packBackup(dump(), META), 6);
  assert.ok(typeof read !== 'string');
  assert.equal(describeBackup(read.manifest), 'A backup from December 8, 2026, with 2 explorers (Robin, Explorer), 1 find, 1 path.');
  assert.equal(describeRestored({ profiles: 1, finds: 12, walks: 0 }), 'Brought back 1 explorer, 12 finds.');
  assert.equal(describeRestored({ trails: 2 }), 'Brought back what was missing.');
  assert.equal(describeRestored({ profiles: 0, finds: 0 }), 'Everything in that backup is already on this device.');
});
