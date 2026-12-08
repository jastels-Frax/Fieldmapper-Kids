import { groupOf } from './categories.ts';
import type { CategoryId } from './types.ts';
import type { TierId } from './tiers.ts';

/**
 * A Naturalist's field notes (docs/AGE_TIERS.md §5, Phase 3): what a find's page in a real field notebook also
 * records — the weather, where it was, what it was doing, how many exactly, how big, and how sure the name is.
 * Asked only of a Naturalist or a Surveyor, on one screen, every part skippable. Stored as `Find.field`; ABSENCE
 * means not asked or not answered, never "none" or zero, so a find from a younger tier or an older version is
 * simply a find without field notes. Pure.
 */
export type WeatherId = 'sunny' | 'partly' | 'cloudy' | 'rain' | 'fog' | 'snow' | 'windy';
export type SettingId = 'forest' | 'field' | 'wetland' | 'water' | 'shore' | 'yard' | 'town';
export type BehaviourId = 'feeding' | 'moving' | 'resting' | 'calling' | 'nest' | 'carrying' | 'group' | 'hiding';
export type SureId = 'sure' | 'think' | 'unsure';
export type MeasureOf = 'long' | 'tall' | 'wide';

export interface FieldNotes {
  /** The weather, any number of kinds at once (windy and raining). 3.2.0 kept one, as a word: read as a list of one. */
  weather?: WeatherId[];
  /** Air temperature in °C, as the explorer read or felt it. */
  tempC?: number;
  /** The kind of place it was in (not asked of a habitat find, which is itself a place). */
  setting?: SettingId;
  /** What an animal was doing; any number. */
  behaviour?: BehaviourId[];
  /** An exact count, beside the find's rough "one · a few · lots". */
  countN?: number;
  /** A measurement in centimetres, and which way it was measured. */
  measureCm?: number;
  measureOf?: MeasureOf;
  /** How sure the explorer is of the name they gave. */
  sure?: SureId;
}

interface Pick<T extends string> { id: T; emoji: string; label: string }

export const WEATHER: Pick<WeatherId>[] = [
  { id: 'sunny', emoji: '☀️', label: 'Sunny' }, { id: 'partly', emoji: '⛅', label: 'Some cloud' },
  { id: 'cloudy', emoji: '☁️', label: 'Cloudy' }, { id: 'rain', emoji: '🌧️', label: 'Rain' },
  { id: 'fog', emoji: '🌫️', label: 'Fog' }, { id: 'snow', emoji: '🌨️', label: 'Snow' },
  { id: 'windy', emoji: '🌬️', label: 'Windy' },
];

export const SETTINGS: Pick<SettingId>[] = [
  { id: 'forest', emoji: '🌲', label: 'Forest' }, { id: 'field', emoji: '🌾', label: 'Field' },
  { id: 'wetland', emoji: '🪷', label: 'Wetland' }, { id: 'water', emoji: '💧', label: 'Pond or stream' },
  { id: 'shore', emoji: '🏖️', label: 'Sea shore' }, { id: 'yard', emoji: '🏡', label: 'Yard' },
  { id: 'town', emoji: '🏘️', label: 'Town' },
];

export const BEHAVIOURS: Pick<BehaviourId>[] = [
  { id: 'feeding', emoji: '🍽️', label: 'Eating' }, { id: 'moving', emoji: '🏃', label: 'On the move' },
  { id: 'resting', emoji: '😴', label: 'Resting' }, { id: 'calling', emoji: '🎵', label: 'Calling' },
  { id: 'nest', emoji: '🪺', label: 'At a nest' }, { id: 'carrying', emoji: '🧺', label: 'Carrying' },
  { id: 'group', emoji: '👥', label: 'In a group' }, { id: 'hiding', emoji: '🫣', label: 'Hiding' },
];

export const SURE: Pick<SureId>[] = [
  { id: 'sure', emoji: '✅', label: 'Sure' }, { id: 'think', emoji: '🤔', label: 'I think so' }, { id: 'unsure', emoji: '❓', label: 'Not sure' },
];

export const MEASURES: Pick<MeasureOf>[] = [
  { id: 'long', emoji: '↔️', label: 'Long' }, { id: 'tall', emoji: '↕️', label: 'Tall' }, { id: 'wide', emoji: '⭕', label: 'Across' },
];

/** The tiers that keep field notes: the Naturalist and the Surveyor. */
export function keepsFieldNotes(tier: TierId): boolean {
  return tier === 'naturalist' || tier === 'surveyor';
}

/** Which questions fit a find: behaviour is an animal's (not its tracks or scat), a setting is not asked of a place, and "how sure" needs a name. */
export function questionsFor(category: CategoryId | undefined, named: boolean): { behaviour: boolean; setting: boolean; sure: boolean } {
  const group = category ? groupOf(category)?.id : undefined;
  return { behaviour: group === 'animals' && category !== 'sign', setting: group !== 'habitats', sure: named };
}

export const TEMP_RANGE = [-45, 45] as const;
export const COUNT_MAX = 100000;
export const MEASURE_MAX_CM = 10000;

/**
 * What was typed in a number box, as a number: blank or anything that is not a plain number is no answer
 * (undefined), and so is a number outside the range. A comma is read as a decimal point. Never a guess.
 */
export function readNumber(text: string, min: number, max: number, whole = false): number | undefined {
  const t = text.trim().replace(',', '.').replace(/^−/, '-');
  if (!/^-?\d+(\.\d+)?$/.test(t)) return undefined;
  const n = Number(t);
  if (!Number.isFinite(n) || n < min || n > max || (whole && !Number.isInteger(n))) return undefined;
  return n;
}

const idIn = <T extends string>(v: unknown, list: Pick<T>[]): T | undefined => (list.some(x => x.id === v) ? (v as T) : undefined);
const numIn = (v: unknown, min: number, max: number, whole = false): number | undefined =>
  (typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max && (!whole || Number.isInteger(v)) ? v : undefined);

/**
 * Field notes in the current shape, or undefined when there is nothing in them: unknown ids (a newer build's) and
 * numbers out of range are dropped, a measurement keeps its "which way" only with its number, and the questions
 * that do not fit the find's kind (`questionsFor`) are left out, so changing a bird into a tree drops "eating".
 */
export function normalizeFieldNotes(raw: unknown, category?: CategoryId, named = true): FieldNotes | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const r = raw as Record<string, unknown>;
  const fits = questionsFor(category, named);
  const out: FieldNotes = {};
  const said = Array.isArray(r.weather) ? r.weather : [r.weather];
  const weather = WEATHER.map(w => w.id).filter(id => said.includes(id)); if (weather.length) out.weather = weather;
  const temp = numIn(r.tempC, TEMP_RANGE[0], TEMP_RANGE[1]); if (temp !== undefined) out.tempC = temp;
  const setting = idIn(r.setting, SETTINGS); if (setting && (fits.setting || !category)) out.setting = setting;
  const beh = Array.isArray(r.behaviour) ? BEHAVIOURS.map(b => b.id).filter(id => (r.behaviour as unknown[]).includes(id)) : [];
  if (beh.length && (fits.behaviour || !category)) out.behaviour = beh;
  const count = numIn(r.countN, 1, COUNT_MAX, true); if (count !== undefined) out.countN = count;
  const cm = numIn(r.measureCm, 0.1, MEASURE_MAX_CM);
  if (cm !== undefined) { out.measureCm = cm; out.measureOf = idIn(r.measureOf, MEASURES) ?? 'long'; }
  const sure = idIn(r.sure, SURE); if (sure && fits.sure) out.sure = sure;
  return Object.keys(out).length ? out : undefined;
}

const label = <T extends string>(list: Pick<T>[], id: T | undefined) => list.find(x => x.id === id);

/** A measurement in words: centimetres under a metre, metres from there ("12 cm long", "1.5 m tall"). */
export function measureWords(cm: number, of: MeasureOf = 'long'): string {
  const how = of === 'wide' ? 'across' : of;
  return cm >= 100 ? `${Number((cm / 100).toFixed(2))} m ${how}` : `${Number(cm.toFixed(1))} cm ${how}`;
}

/** The notes as short lines for a find's page and the change-it summary, each with its picture. */
export function fieldLines(n: FieldNotes | undefined): { emoji: string; text: string }[] {
  if (!n) return [];
  const out: { emoji: string; text: string }[] = [];
  const w = (n.weather ?? []).map(id => label(WEATHER, id)!);
  if (w.length || n.tempC !== undefined) out.push({ emoji: w[0]?.emoji ?? '🌡️', text: [...w.map(x => x.label), n.tempC !== undefined ? `${n.tempC} °C` : ''].filter(Boolean).join(', ') });
  const s = label(SETTINGS, n.setting); if (s) out.push({ emoji: s.emoji, text: s.label });
  if (n.behaviour?.length) out.push({ emoji: '👀', text: n.behaviour.map(b => label(BEHAVIOURS, b)!.label).join(', ') });
  if (n.countN !== undefined) out.push({ emoji: '🔢', text: `${n.countN.toLocaleString('en')} counted` });
  if (n.measureCm !== undefined) out.push({ emoji: '📏', text: measureWords(n.measureCm, n.measureOf) });
  const sure = label(SURE, n.sure); if (sure) out.push({ emoji: sure.emoji, text: sure.id === 'sure' ? 'Sure of the name' : sure.id === 'think' ? 'I think that is its name' : 'Not sure of the name' });
  return out;
}

/** The columns field notes add to an export or a data sheet, blank where there is no answer. */
export const FIELD_COLUMNS = ['weather', 'temp_c', 'setting', 'behaviour', 'count_n', 'measure_cm', 'measured', 'sure_of_name'] as const;
export function fieldCells(n: FieldNotes | undefined): Record<(typeof FIELD_COLUMNS)[number], string> {
  return {
    weather: (n?.weather ?? []).map(id => label(WEATHER, id)!.label).join(';'), temp_c: n?.tempC !== undefined ? String(n.tempC) : '',
    setting: label(SETTINGS, n?.setting)?.label ?? '', behaviour: (n?.behaviour ?? []).map(b => label(BEHAVIOURS, b)!.label).join(';'),
    count_n: n?.countN !== undefined ? String(n.countN) : '', measure_cm: n?.measureCm !== undefined ? String(n.measureCm) : '',
    measured: n?.measureCm !== undefined ? (n.measureOf ?? 'long') : '', sure_of_name: label(SURE, n?.sure)?.label ?? '',
  };
}
