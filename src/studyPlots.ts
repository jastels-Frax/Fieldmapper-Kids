import { distanceM, localDay } from './geo.ts';

/**
 * Study plots (Phase 5 of docs/AGE_TIERS.md): a circle of ground an explorer comes back to, to see what changes.
 * Field Mapper's counterpart is its monitoring plot (`lib/plotGeometry.ts`, `src/monitoring/`): a fixed plot, visited
 * again and again. Departures, for a child: a circle only (no corners or bearing to lay out), three sizes, and a
 * VISIT IS DERIVED — every day with a find inside the circle — where Field Mapper stores a visit form.
 *
 * A plot holds no finds: which finds are "in" it is worked out from where they are, so deleting a plot removes
 * nothing, and a find saved before the plot was made counts too. A find with no place is in no plot.
 * Pure: no DOM, no storage. Plots live on the explorer's profile (`Profile.plots`, absence = none).
 */
export interface StudyPlot {
  id: string;
  name: string;
  lat: number;
  lon: number;
  /** Radius in metres: one of PLOT_SIZES. */
  radiusM: number;
  createdAt: string;
}

export type PlotSizeId = 'small' | 'medium' | 'big';

export const PLOT_SIZES: { id: PlotSizeId; emoji: string; label: string; radiusM: number; hint: string }[] = [
  { id: 'small', emoji: '🌱', label: 'Small', radiusM: 10, hint: 'About a classroom' },
  { id: 'medium', emoji: '🌳', label: 'Medium', radiusM: 25, hint: 'About a playground' },
  { id: 'big', emoji: '🏞️', label: 'Big', radiusM: 50, hint: 'About a soccer field' },
];

export const MAX_PLOTS = 12;
export const MAX_PLOT_NAME = 40;

export function sizeOf(radiusM: number): (typeof PLOT_SIZES)[number] {
  return PLOT_SIZES.reduce((best, s) => (Math.abs(s.radiusM - radiusM) < Math.abs(best.radiusM - radiusM) ? s : best));
}

const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);

/** Stored plots in a shape that can be trusted: anything without an id, a place or a known size is dropped. */
export function normalizePlots(raw: unknown): StudyPlot[] {
  if (!Array.isArray(raw)) return [];
  const out: StudyPlot[] = [];
  const seen = new Set<string>();
  for (const p of raw as Partial<StudyPlot>[]) {
    if (!p || typeof p.id !== 'string' || !p.id || seen.has(p.id)) continue;
    if (!finite(p.lat) || !finite(p.lon) || Math.abs(p.lat) > 90 || Math.abs(p.lon) > 180) continue;
    if (!finite(p.radiusM) || p.radiusM <= 0) continue;
    seen.add(p.id);
    out.push({
      id: p.id,
      name: typeof p.name === 'string' ? p.name.trim().slice(0, MAX_PLOT_NAME) : '',
      lat: p.lat, lon: p.lon,
      radiusM: sizeOf(p.radiusM).radiusM,
      createdAt: typeof p.createdAt === 'string' ? p.createdAt : new Date(0).toISOString(),
    });
    if (out.length >= MAX_PLOTS) break;
  }
  return out;
}

export function plotTitle(p: StudyPlot, i?: number): string {
  return p.name || (i == null ? 'Study plot' : `Study plot ${i + 1}`);
}

/** What a plot needs to know about a find. */
export interface PlotFind {
  id: string;
  createdAt: string;
  lat?: number;
  lon?: number;
  /** A species counted by name (a list species, never the explorer's own words). */
  species?: string;
}

/** The finds inside the circle, oldest first. A find with no place is in no plot. */
export function findsIn<T extends PlotFind>(plot: StudyPlot, finds: T[]): T[] {
  return finds
    .filter(f => finite(f.lat) && finite(f.lon) && distanceM(plot.lat, plot.lon, f.lat, f.lon) <= plot.radiusM)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export interface PlotVisit<T extends PlotFind = PlotFind> {
  /** YYYY-MM-DD, in the device's own time zone. */
  day: string;
  finds: T[];
}

/** One visit per day with a find in the plot, oldest first. */
export function plotVisits<T extends PlotFind>(plot: StudyPlot, finds: T[], dayOf: (iso: string) => string = localDay): PlotVisit<T>[] {
  const byDay = new Map<string, T[]>();
  for (const f of findsIn(plot, finds)) {
    const d = dayOf(f.createdAt);
    byDay.set(d, [...(byDay.get(d) ?? []), f]);
  }
  return [...byDay].sort(([a], [b]) => a.localeCompare(b)).map(([day, fs]) => ({ day, finds: fs }));
}

export interface PlotStats {
  finds: number;
  visits: number;
  /** Different calendar months (of any year) with a visit. */
  months: number;
  /** Different named species. */
  species: number;
}

export function plotStats(plot: StudyPlot, finds: PlotFind[], dayOf: (iso: string) => string = localDay): PlotStats {
  const visits = plotVisits(plot, finds, dayOf);
  const inside = visits.flatMap(v => v.finds);
  return {
    finds: inside.length,
    visits: visits.length,
    months: new Set(visits.map(v => v.day.slice(0, 7))).size,
    species: new Set(inside.map(f => f.species).filter(Boolean)).size,
  };
}

/** Species seen in the plot, with the day each was first and last seen there; most-seen first. */
export function speciesIn(plot: StudyPlot, finds: PlotFind[], dayOf: (iso: string) => string = localDay): { name: string; times: number; first: string; last: string }[] {
  const by = new Map<string, { name: string; times: number; first: string; last: string }>();
  for (const f of findsIn(plot, finds)) {
    if (!f.species) continue;
    const d = dayOf(f.createdAt);
    const had = by.get(f.species);
    if (had) { had.times++; had.last = d; } else by.set(f.species, { name: f.species, times: 1, first: d, last: d });
  }
  return [...by.values()].sort((a, b) => b.times - a.times || a.name.localeCompare(b.name));
}

/** What the plot badges count (badges.ts `BadgeExtras`). */
export function plotExtras(plots: StudyPlot[], finds: PlotFind[], dayOf: (iso: string) => string = localDay): { plotsWithFinds: number; plotMostVisits: number; plotMostMonths: number } {
  const stats = plots.map(p => plotStats(p, finds, dayOf));
  return {
    plotsWithFinds: stats.filter(s => s.finds > 0).length,
    plotMostVisits: Math.max(0, ...stats.map(s => s.visits)),
    plotMostMonths: Math.max(0, ...stats.map(s => s.months)),
  };
}

/**
 * The plot's edge as a closed ring of [lon, lat]: destination hops from the centre, so it is round on the ground
 * (Field Mapper's `plotGeometry.plotRing` for a circle; a ring of equal degrees would be squashed east–west).
 */
export function plotRing(plot: Pick<StudyPlot, 'lat' | 'lon' | 'radiusM'>, steps = 64): [number, number][] {
  const R = 6371008.8;
  const rad = Math.PI / 180;
  const lat1 = plot.lat * rad;
  const lon1 = plot.lon * rad;
  const d = plot.radiusM / R;
  const ring: [number, number][] = [];
  for (let i = 0; i < steps; i++) {
    const brg = (i / steps) * 2 * Math.PI;
    const lat2 = Math.asin(Math.sin(lat1) * Math.cos(d) + Math.cos(lat1) * Math.sin(d) * Math.cos(brg));
    const lon2 = lon1 + Math.atan2(Math.sin(brg) * Math.sin(d) * Math.cos(lat1), Math.cos(d) - Math.sin(lat1) * Math.sin(lat2));
    ring.push([lon2 / rad, lat2 / rad]);
  }
  ring.push(ring[0]);
  return ring;
}

/** "12 May 2026" from a YYYY-MM-DD day, without a time zone moving it. */
export function dayWords(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d} ${MONTHS[(m || 1) - 1]} ${y}`;
}

/** What changed between two visits: species only in the later one, and only in the earlier one. */
export function compareVisits(earlier: PlotVisit, later: PlotVisit): { fresh: string[]; gone: string[]; both: string[] } {
  const names = (v: PlotVisit) => [...new Set(v.finds.map(f => f.species).filter((s): s is string => !!s))].sort();
  const a = names(earlier);
  const b = names(later);
  return { fresh: b.filter(n => !a.includes(n)), gone: a.filter(n => !b.includes(n)), both: b.filter(n => a.includes(n)) };
}
