import type { Find } from './types.ts';
import { COUNTS, SIZES, categoryOf, findName, fullName, groupOf } from './categories.ts';
import { FIELD_COLUMNS, fieldCells, measureWords } from './fieldNotes.ts';
import { csvCell } from './csv.ts';
import { roughPlace } from './exportData.ts';

/**
 * The data sheet (docs/AGE_TIERS.md §5, Phase 3): a Naturalist's or Surveyor's own finds as a table, one row per
 * find, and the same table as a CSV file they may save without a grown-up (decision 3) — which is why the file's
 * places are always ROUGH (about 100 m, exportData.roughPlace) and it holds no one else's finds. Pure.
 */
export type SheetColumn = 'date' | 'name' | 'kind' | 'scientific' | 'count' | 'size' | 'weather' | 'setting' | 'doing' | 'sure' | 'place';

export const SHEET_COLUMNS: { id: SheetColumn; label: string }[] = [
  { id: 'date', label: 'When' }, { id: 'name', label: 'Name' }, { id: 'kind', label: 'Kind' }, { id: 'scientific', label: 'Scientific name' },
  { id: 'count', label: 'How many' }, { id: 'size', label: 'Size' }, { id: 'weather', label: 'Weather' }, { id: 'setting', label: 'Where' },
  { id: 'doing', label: 'Doing' }, { id: 'sure', label: 'Sure?' }, { id: 'place', label: 'Place' },
];

export interface SheetRow {
  id: string;
  cells: Record<SheetColumn, string>;
  /** What each column sorts by: a number where the column is one (time, count, centimetres), else its words. */
  keys: Record<SheetColumn, string | number>;
}

/** `exact`: show coordinates (Together mode only — an explorer on their own sees only whether it is on the map). */
export function sheetRows(finds: Find[], exact: boolean): SheetRow[] {
  return finds.map(f => {
    const field = fieldCells(f.field);
    const when = new Date(f.createdAt);
    const ok = !Number.isNaN(when.getTime());
    const rough = COUNTS.find(c => c.id === f.count)?.label ?? '';
    const placed = typeof f.lat === 'number' && typeof f.lon === 'number';
    const cells: Record<SheetColumn, string> = {
      date: ok ? `${when.toLocaleDateString('en-CA')} ${when.toLocaleTimeString('en-CA', { hour: '2-digit', minute: '2-digit', hour12: false })}` : '',
      name: findName(f), kind: fullName(categoryOf(f.category)), scientific: f.species?.scientific ?? '',
      count: f.field?.countN !== undefined ? String(f.field.countN) : rough,
      size: f.field?.measureCm !== undefined ? measureWords(f.field.measureCm, f.field.measureOf) : (SIZES.find(s => s.id === f.size)?.label ?? ''),
      weather: [field.weather.replace(/;/g, ', '), field.temp_c && `${field.temp_c} °C`].filter(Boolean).join(', '),
      setting: field.setting, doing: field.behaviour.replace(/;/g, ', '), sure: field.sure_of_name,
      place: !placed ? '' : exact ? `${f.lat!.toFixed(5)}, ${f.lon!.toFixed(5)}` : 'On the map',
    };
    const keys = { ...cells } as Record<SheetColumn, string | number>;
    keys.date = ok ? when.getTime() : 0;
    // Blank sorts as blank (below every number), never as zero.
    keys.count = f.field?.countN ?? (rough ? COUNTS.findIndex(c => c.id === f.count) - 100 : '');
    keys.size = f.field?.measureCm ?? (cells.size ? SIZES.findIndex(s => s.id === f.size) - 100 : '');
    return { id: f.id, cells, keys };
  });
}

/** Rows in order of one column. Blank cells go last whichever way it is sorted; ties keep the newest first. */
export function sortRows(rows: SheetRow[], by: SheetColumn, down: boolean): SheetRow[] {
  const blank = (v: string | number) => v === '';
  return rows.slice().sort((a, b) => {
    const [x, y] = [a.keys[by], b.keys[by]];
    if (blank(x) !== blank(y)) return blank(x) ? 1 : -1;
    const c = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'en', { sensitivity: 'base' });
    return (down ? -c : c) || Number(b.keys.date) - Number(a.keys.date);
  });
}

/** The explorer's finds as a CSV, oldest first. Places are rough (3 decimals, about 100 m); a find not on the map has none. */
export function sheetCsv(finds: Find[]): string {
  const head = ['when', 'name', 'group', 'kind', 'species', 'species_own_name', 'scientific_name', 'place_kind', 'colours', 'size', 'count', ...FIELD_COLUMNS, 'latitude_rough', 'longitude_rough', 'pictures', 'voice_notes'];
  const rows = finds.slice().sort((a, b) => a.createdAt.localeCompare(b.createdAt)).map(f => {
    const field = fieldCells(f.field);
    const at = (n: number | undefined) => (typeof n === 'number' ? roughPlace(n).toFixed(3) : '');
    return [f.createdAt, f.nickname ?? '', groupOf(f.category)?.label ?? '', fullName(categoryOf(f.category)), f.species?.name ?? '', f.species?.own ? 'yes' : '', f.species?.scientific ?? '',
      f.habitat?.name ?? '', f.colours.join(';'), f.size ?? '', f.count ?? '', ...FIELD_COLUMNS.map(c => field[c]), at(f.lat), at(f.lon), String(f.pictures.length), String(f.voiceCount ?? (f.hasVoice ? 1 : 0))];
  });
  return [head, ...rows].map(r => r.map(csvCell).join(',')).join('\r\n');
}
