import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import { isStoredBytes } from './storedBytes.ts';

/**
 * A backup: a FULL copy of what the app keeps on a device, as one zip a grown-up saves and can bring back on this
 * device or another. Not the export (exportData.ts), which is finds as GeoJSON and CSV for other tools, with rough
 * places by default and nothing that reads it back.
 *
 * The zip holds `backup.json` (the manifest), `stores/<store>.json` (every record of that store, as stored) and
 * `blobs/<n>`: each picture, thumbnail, voice note and profile photo, which a record names as `{ __file, type }`
 * where the database holds `{ __bytes, type }` (storedBytes.ts). Nothing is re-encoded, so a restore puts back
 * the very bytes that were saved.
 *
 * Bringing one back only ADDS (storage.restoreFromBackup): a record whose key is already on the device is left as
 * it is, so restoring can never change or remove an explorer's find. Pure: the zip in and out, no database, no DOM.
 */
export const BACKUP_FORMAT = 'ozone-kids-backup';
export const BACKUP_VERSION = 1;

/** Every store a backup carries, and the field its records are keyed by (`null`: one record under a fixed key). */
export const BACKUP_STORES: { name: string; key: 'id' | 'day' | null }[] = [
  { name: 'profiles', key: 'id' }, { name: 'finds', key: 'id' }, { name: 'findMedia', key: 'id' },
  { name: 'sketches', key: 'id' }, { name: 'photoSpots', key: 'id' }, { name: 'spotMedia', key: 'id' },
  { name: 'walks', key: 'id' }, { name: 'trails', key: 'day' }, { name: 'huntRuns', key: 'id' },
  { name: 'customHunts', key: 'id' }, { name: 'speciesLists', key: 'id' }, { name: 'settings', key: null },
];

/** Every record of every store, as the database holds it (bytes as `{ __bytes, type }`). `settings` has one record or none. */
export type Dump = Record<string, unknown[]>;

export interface BackupManifest {
  format: typeof BACKUP_FORMAT;
  version: number;
  /** The IndexedDB version the records were written under: a backup from a newer one is refused. */
  dbVersion: number;
  appVersion: string;
  createdAt: string;
  /** The explorers' names, so the question before a restore can say whose backup it is. */
  explorers: string[];
  counts: Record<string, number>;
  /** Small things kept outside the database (which tour steps each explorer has seen). */
  local?: Record<string, string>;
}

export interface BackupMeta { dbVersion: number; appVersion: string; createdAt: string; local?: Record<string, string> }

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** A copy of `v` with every stored-bytes value moved into `files` and named in its place. */
function takeBytes(v: unknown, files: Record<string, Uint8Array>): unknown {
  if (isStoredBytes(v)) {
    const name = `blobs/${Object.keys(files).length}`;
    files[name] = new Uint8Array(v.__bytes);
    return { __file: name, type: v.type };
  }
  if (Array.isArray(v)) return v.map(x => takeBytes(x, files));
  if (isObject(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, takeBytes(x, files)]));
  return v;
}

/** Puts the bytes back, in place. A value naming a file the zip does not hold is removed and counted. */
function giveBytes(v: unknown, files: Record<string, Uint8Array>, missing: { n: number }): unknown {
  if (Array.isArray(v)) {
    for (let i = 0; i < v.length; i++) v[i] = giveBytes(v[i], files, missing);
    return v.filter(x => x !== undefined);
  }
  if (!isObject(v)) return v;
  if (typeof v.__file === 'string') {
    const bytes = /^blobs\/\d+$/.test(v.__file) ? files[v.__file] : undefined;
    if (!bytes) { missing.n++; return undefined; }
    // A copy with a buffer of its own: the unzipped file may be a view into a larger one.
    return { __bytes: bytes.slice().buffer, type: typeof v.type === 'string' ? v.type : '' };
  }
  for (const k of Object.keys(v)) {
    const x = giveBytes(v[k], files, missing);
    if (x === undefined) delete v[k]; else v[k] = x;
  }
  return v;
}

export function manifestOf(dump: Dump, meta: BackupMeta): BackupManifest {
  return {
    format: BACKUP_FORMAT, version: BACKUP_VERSION, dbVersion: meta.dbVersion, appVersion: meta.appVersion, createdAt: meta.createdAt,
    explorers: (dump.profiles ?? []).map(p => (isObject(p) && typeof p.name === 'string' && p.name) || 'Explorer'),
    counts: Object.fromEntries(BACKUP_STORES.map(s => [s.name, dump[s.name]?.length ?? 0])),
    ...(meta.local && Object.keys(meta.local).length ? { local: meta.local } : {}),
  };
}

/** The backup zip for a dump of the database. */
export function packBackup(dump: Dump, meta: BackupMeta): Uint8Array {
  const blobs: Record<string, Uint8Array> = {};
  const text: Record<string, Uint8Array> = {};
  for (const s of BACKUP_STORES) text[`stores/${s.name}.json`] = strToU8(JSON.stringify(takeBytes(dump[s.name] ?? [], blobs)));
  text['backup.json'] = strToU8(JSON.stringify(manifestOf(dump, meta), null, 1));
  // Pictures and sound are already compressed: stored as they are. The records are text and squeeze well.
  return zipSync({
    ...Object.fromEntries(Object.entries(text).map(([k, v]) => [k, [v, { level: 6 }]])),
    ...Object.fromEntries(Object.entries(blobs).map(([k, v]) => [k, [v, { level: 0 }]])),
  } as Parameters<typeof zipSync>[0]);
}

export interface ReadBackup {
  manifest: BackupManifest;
  dump: Dump;
  /** Pictures or recordings a record named that the file did not hold (a damaged backup): left out, never invented. */
  missing: number;
}

/**
 * Reads a backup zip. Returns words for the grown-up when it cannot be used: not a backup, damaged, or made by a
 * newer version of the app than this one (whose records this one may not understand). A file is a stranger's
 * until proven otherwise: only the stores named here are read, and only records that are objects with a key.
 */
export function readBackup(zip: Uint8Array, dbVersion: number): ReadBackup | string {
  let files: Record<string, Uint8Array>;
  try { files = unzipSync(zip); } catch { return 'That file could not be opened. Is it a backup from OZONE for Kids?'; }
  let manifest: BackupManifest;
  try { manifest = JSON.parse(strFromU8(files['backup.json'])) as BackupManifest; } catch { return 'That file is not a backup from OZONE for Kids.'; }
  if (!isObject(manifest) || manifest.format !== BACKUP_FORMAT) return 'That file is not a backup from OZONE for Kids.';
  if (!(manifest.version <= BACKUP_VERSION) || !(manifest.dbVersion <= dbVersion)) {
    return 'That backup was made by a newer version of OZONE for Kids. Update the app on this device, then try again.';
  }
  const dump: Dump = {};
  const missing = { n: 0 };
  for (const s of BACKUP_STORES) {
    let list: unknown;
    try { list = JSON.parse(strFromU8(files[`stores/${s.name}.json`])); } catch { return 'That backup is damaged: part of it cannot be read.'; }
    if (!Array.isArray(list)) return 'That backup is damaged: part of it cannot be read.';
    dump[s.name] = list.filter(r => isObject(r) && (s.key === null || (typeof r[s.key] === 'string' && r[s.key] !== '')))
      .map(r => giveBytes(r, files, missing));
    if (s.key === null) dump[s.name] = dump[s.name].slice(0, 1);
  }
  return {
    manifest: {
      ...manifest,
      explorers: Array.isArray(manifest.explorers) ? manifest.explorers.filter(n => typeof n === 'string') : [],
      counts: Object.fromEntries(BACKUP_STORES.map(s => [s.name, dump[s.name].length])),
      local: isObject(manifest.local) ? Object.fromEntries(Object.entries(manifest.local).filter(([k, v]) => LOCAL_KEY.test(k) && typeof v === 'string')) as Record<string, string> : undefined,
    },
    dump, missing: missing.n,
  };
}

/** The keys outside the database that a backup carries: which tour steps each explorer has seen. */
export const LOCAL_KEY = /^scout\.tour\.[\w-]+$/;

/** The question before a restore, in the grown-up's words: whose backup, from when, holding what. */
export function describeBackup(m: BackupManifest): string {
  const n = (k: string, one: string, many: string) => { const c = m.counts[k] ?? 0; return c ? `${c.toLocaleString('en')} ${c === 1 ? one : many}` : ''; };
  const day = new Date(m.createdAt);
  const when = Number.isNaN(day.getTime()) ? '' : ` from ${day.toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' })}`;
  const who = m.explorers.length ? ` (${m.explorers.slice(0, 6).join(', ')}${m.explorers.length > 6 ? '…' : ''})` : '';
  const parts = [n('profiles', 'explorer', 'explorers') + who, n('finds', 'find', 'finds'), n('photoSpots', 'photo spot', 'photo spots'), n('sketches', 'drawing', 'drawings'), n('walks', 'path', 'paths')].filter(p => p.trim());
  return `A backup${when}, with ${parts.length ? parts.join(', ') : 'nothing in it'}.`;
}

/** What a restore added, said plainly; nothing added is said too (everything was already here). */
export function describeRestored(added: Record<string, number>): string {
  const n = (k: string, one: string, many: string) => { const c = added[k] ?? 0; return c ? `${c.toLocaleString('en')} ${c === 1 ? one : many}` : ''; };
  const parts = [n('profiles', 'explorer', 'explorers'), n('finds', 'find', 'finds'), n('photoSpots', 'photo spot', 'photo spots'), n('sketches', 'drawing', 'drawings'), n('walks', 'path', 'paths')].filter(Boolean);
  if (parts.length) return `Brought back ${parts.join(', ')}.`;
  return Object.values(added).some(c => c > 0) ? 'Brought back what was missing.' : 'Everything in that backup is already on this device.';
}
