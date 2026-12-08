import type { Find, Profile } from './types.ts';
import { askYesNo, h, openSheet, toast, uid, whenWords } from './ui.ts';
import { say } from './speech.ts';
import { sounds } from './sound.ts';
import { askGrownUp } from './gateView.ts';
import { crewSays } from './buddyView.ts';
import { findName } from './categories.ts';
import { pictureOf } from './findPicture.ts';
import {
  MAX_PLOTS, MAX_PLOT_NAME, PLOT_SIZES, compareVisits, dayWords, plotStats, plotTitle, plotVisits, sizeOf, speciesIn,
  type PlotFind, type PlotVisit, type StudyPlot,
} from './studyPlots.ts';

export interface PlotHost {
  profile: Profile;
  plots: () => StudyPlot[];
  /** The explorer's own finds. */
  finds: () => Find[];
  /** Saves the whole list of plots (they live on the profile). */
  save: (plots: StudyPlot[]) => Promise<void>;
  /** Where the explorer is, if the device knows. */
  here: () => { lat: number; lon: number } | null;
  pickOnMap: (start?: { lat: number; lon: number }) => Promise<{ lat: number; lon: number } | null>;
  showOnMap: (plot: StudyPlot) => void;
  openFind: (id: string) => void;
}

/** A find as a plot sees it, keeping the find itself for its picture and name. */
type Seen = PlotFind & { find: Find };
const seen = (finds: Find[]): Seen[] => finds.map(f => ({
  id: f.id, createdAt: f.createdAt, lat: f.lat, lon: f.lon,
  species: f.species && !f.species.own ? f.species.name : undefined, find: f,
}));

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const closeSheets = () => document.querySelectorAll('.sheet').forEach(x => x.remove());

/** Every study plot of this explorer, and the way to make one. Hoot the owl (facts) looks after them. */
export function openPlots(host: PlotHost): void {
  const { body } = openSheet({ title: 'My study plots', emoji: '🔬', className: 'walks plot-list' });
  const paint = () => {
    body.replaceChildren();
    const list = host.plots();
    const all = seen(host.finds());
    body.append(crewSays('owl', list.length
      ? { text: `Hoo! You have ${plural(list.length, 'study plot')}. Go back often: what is new? What is gone?`, pose: 'excited' }
      : { text: 'A study plot is a circle of ground you visit again and again, to see what changes. Scientists do it too!', pose: 'point' }));
    list.forEach((p, i) => {
      const st = plotStats(p, all);
      const bits = [sizeOf(p.radiusM).label, plural(st.finds, 'find'), st.visits ? plural(st.visits, 'visit') : 'Not visited yet'];
      body.append(h('div', { class: 'maker-row walk-row' },
        h('button', { class: 'spot-row-open', type: 'button', onclick: () => openPlot(host, p.id, paint) },
          h('span', { class: 'spot-row-pic' }, '🔬'),
          h('span', { class: 'maker-text' }, h('strong', {}, plotTitle(p, i)), h('br'), h('span', { class: 'hint' }, bits.join(' · ')))),
        h('button', { class: 'round-btn small', 'aria-label': 'Show on map', onclick: () => { closeSheets(); host.showOnMap(p); } }, '🗺️')));
    });
    body.append(list.length >= MAX_PLOTS
      ? h('p', { class: 'hint center' }, `You have ${MAX_PLOTS} study plots, which is the most you can keep.`)
      : h('button', { class: 'big-btn', onclick: () => newPlot(host, paint) }, '➕ New study plot'));
  };
  paint();
  say(host.plots().length ? 'Here are your study plots!' : 'A study plot is a circle of ground you visit again and again.');
}

/** Name, size and place of a new plot. The place is where the explorer is, or a spot they show on the map. */
function newPlot(host: PlotHost, onChange: () => void): void {
  const { body, close } = openSheet({ title: 'New study plot', emoji: '🔬', className: 'walks plot-new' });
  let size = PLOT_SIZES[1];
  let at: { lat: number; lon: number } | null = host.here();
  let placedBy: 'here' | 'map' = 'here';

  const name = h('input', {
    class: 'text-in', maxlength: MAX_PLOT_NAME, placeholder: 'Like "Back garden" or "Pond edge"', 'aria-label': 'Name of this study plot', enterkeyhint: 'done',
  }) as HTMLInputElement;
  name.addEventListener('keydown', e => { if (e.key === 'Enter') name.blur(); });

  const sizes = h('div', { class: 'mini-choices tile-choices' });
  const paintSizes = () => sizes.replaceChildren(...PLOT_SIZES.map(s => h('button', {
    class: `mini-choice ${size.id === s.id ? 'on' : ''}`, 'aria-pressed': String(size.id === s.id),
    onclick: () => { size = s; sounds.pick(); say(`${s.label}. ${s.hint}.`); paintSizes(); },
  }, h('span', { class: 'mini-emoji' }, s.emoji), s.label, h('span', { class: 'hint' }, `${s.radiusM * 2} m across`))));
  paintSizes();

  const where = h('p', { class: 'hint center' });
  const paintWhere = () => {
    where.textContent = !at ? '📍 No place yet. Show it on the map.' : placedBy === 'map' ? '📍 Where you showed on the map' : '📍 Around where you are now';
  };
  paintWhere();

  const save = h('button', { class: 'big-btn', onclick: async () => {
    if (!at) { toast('Show where it is on the map first.'); say('Show where it is on the map first.'); return; }
    const plot: StudyPlot = { id: uid(), name: name.value.trim().slice(0, MAX_PLOT_NAME), lat: at.lat, lon: at.lon, radiusM: size.radiusM, createdAt: new Date().toISOString() };
    try {
      await host.save([...host.plots(), plot]);
      sounds.save();
      toast('🔬 Study plot saved');
      say('Study plot saved! Now find something inside it.');
      close();
      onChange();
    } catch {
      toast('That did not save.');
    }
  } }, '✅ Save my plot');

  body.append(
    crewSays('owl', { text: 'Pick a place you can come back to. Small is easiest to look at closely!', pose: 'point' }),
    h('h3', { class: 'describe-head' }, '🏷️ What is it called?'), name,
    h('h3', { class: 'describe-head' }, '⭕ How big?'), sizes,
    h('h3', { class: 'describe-head' }, '📍 Where is the middle?'), where,
    h('div', { class: 'ask-row' },
      h('button', { class: 'big-btn soft', onclick: () => {
        const here = host.here();
        if (!here) { toast('I do not know where you are yet.'); return; }
        at = here; placedBy = 'here'; sounds.pick(); paintWhere();
      } }, '📍 Where I am'),
      h('button', { class: 'big-btn soft', onclick: async () => {
        const picked = await host.pickOnMap(at ?? undefined);
        if (picked) { at = picked; placedBy = 'map'; paintWhere(); }
      } }, '🗺️ Show on the map')),
    save,
  );
  say('New study plot. Give it a name, pick a size, and say where it is.');
}

function visitCard(host: PlotHost, v: PlotVisit<Seen>, label: string): HTMLElement {
  const grid = h('div', { class: 'plot-finds' });
  for (const s of v.finds) {
    const b = h('button', { class: 'plot-find', type: 'button', 'aria-label': findName(s.find), onclick: () => host.openFind(s.id) });
    b.append(pictureOf(s.find, b, 'plot-find-pic'), h('span', { class: 'plot-find-name' }, findName(s.find)));
    grid.append(b);
  }
  return h('div', { class: 'plot-visit' },
    h('p', { class: 'plot-visit-head' }, h('strong', {}, label), ` · ${dayWords(v.day)} · ${plural(v.finds.length, 'find')}`), grid);
}

/** One plot: what it holds, two visits side by side, the species seen there. Deleting it deletes no finds. */
export function openPlot(host: PlotHost, id: string, onChange?: () => void): void {
  const i = host.plots().findIndex(p => p.id === id);
  const plot = host.plots()[i];
  if (!plot) return;
  const together = host.profile.mode === 'together';
  const { body, close } = openSheet({ title: plotTitle(plot, i), emoji: '🔬', className: 'detail plot-detail' });
  const title = body.parentElement?.querySelector('.sheet-head h1');
  const all = seen(host.finds());
  const visits = plotVisits(plot, all);
  const st = plotStats(plot, all);

  const name = h('input', {
    class: 'text-in', maxlength: MAX_PLOT_NAME, placeholder: 'Give it a name', 'aria-label': 'Name of this study plot', value: plot.name, enterkeyhint: 'done',
  }) as HTMLInputElement;
  name.addEventListener('change', async () => {
    const v = name.value.trim().slice(0, MAX_PLOT_NAME);
    if (v === plot.name) return;
    try {
      plot.name = v;
      await host.save(host.plots().map(p => (p.id === plot.id ? { ...p, name: v } : p)));
      if (title) title.textContent = `🔬 ${plotTitle(plot, i)}`;
      sounds.pick();
      onChange?.();
    } catch {
      toast('That name did not save.');
    }
  });
  name.addEventListener('keydown', e => { if (e.key === 'Enter') name.blur(); });

  const size = sizeOf(plot.radiusM);
  const facts = [
    h('li', {}, `⭕ ${size.label}: ${plot.radiusM * 2} m across`),
    h('li', {}, `🕒 Made ${whenWords(plot.createdAt).toLowerCase()}`),
    h('li', {}, st.finds ? `🔎 ${plural(st.finds, 'find')} on ${plural(st.visits, 'day')}` : '🔎 Nothing found here yet'),
  ];
  if (st.species) facts.push(h('li', {}, `📚 ${plural(st.species, 'named species', 'named species')}`));
  if (together) facts.push(h('li', {}, `📍 ${plot.lat.toFixed(5)}, ${plot.lon.toFixed(5)}`));

  body.append(crewSays('owl', {
    text: !visits.length ? 'Nothing here yet. Go to your plot and tap "I found something!" inside the circle.'
      : visits.length === 1 ? 'One visit so far. Come back another day and look again. What changed?'
      : `You have been here on ${visits.length} days. Look at the first visit and the newest one. What changed?`,
    pose: visits.length > 1 ? 'excited' : 'point',
  }), h('ul', { class: 'detail-facts' }, ...facts));

  if (visits.length === 1) body.append(visitCard(host, visits[0], 'Your visit'));
  if (visits.length > 1) {
    // Then and now: any two visits, starting with the first and the newest.
    let a = 0;
    let b = visits.length - 1;
    const pair = h('div', { class: 'plot-pair' });
    const diff = h('ul', { class: 'detail-facts plot-diff' });
    const chooser = (get: () => number, set: (n: number) => void, label: string) => {
      const sel = h('select', { class: 'text-in plot-day', 'aria-label': label }) as HTMLSelectElement;
      visits.forEach((v, k) => sel.append(h('option', { value: String(k) }, dayWords(v.day))));
      sel.value = String(get());
      sel.addEventListener('change', () => { set(Number(sel.value)); paintPair(); });
      return sel;
    };
    const paintPair = () => {
      const [early, late] = a <= b ? [visits[a], visits[b]] : [visits[b], visits[a]];
      pair.replaceChildren(visitCard(host, early, 'Then'), visitCard(host, late, 'Now'));
      const c = compareVisits(early, late);
      const rows: HTMLElement[] = [];
      if (c.fresh.length) rows.push(h('li', {}, `🆕 New this time: ${c.fresh.join(', ')}`));
      if (c.both.length) rows.push(h('li', {}, `🔁 Both times: ${c.both.join(', ')}`));
      if (c.gone.length) rows.push(h('li', {}, `👀 Not found this time: ${c.gone.join(', ')}`));
      diff.replaceChildren(...rows);
      diff.hidden = !rows.length;
    };
    body.append(
      h('h3', { class: 'describe-head' }, '🔁 Then and now'),
      h('div', { class: 'ask-row plot-days' }, chooser(() => a, n => { a = n; }, 'The earlier visit'), chooser(() => b, n => { b = n; }, 'The later visit')),
      pair, diff,
      h('p', { class: 'hint center' }, 'Not finding something does not mean it is gone. It may be hiding, or you may have looked at a different time.'));
    paintPair();
  }

  const sp = speciesIn(plot, all);
  if (sp.length) {
    body.append(h('h3', { class: 'describe-head' }, '📚 Species seen here'),
      h('ul', { class: 'detail-facts' }, ...sp.map(s => h('li', {},
        `${s.name} · ${s.times === 1 ? dayWords(s.first) : `${s.times} times, ${dayWords(s.first)} to ${dayWords(s.last)}`}`))));
  }

  const del = h('button', { class: 'text-btn danger', onclick: async () => {
    const ok = together
      ? await askYesNo('Delete this study plot? Your finds stay.', '🗑️ Delete', 'Keep it')
      : await askGrownUp('Deleting a study plot cannot be undone. The finds in it stay.');
    if (!ok) return;
    try {
      await host.save(host.plots().filter(p => p.id !== plot.id));
      toast('🗑️ Study plot deleted');
      close();
      onChange?.();
    } catch {
      toast('That did not delete.');
    }
  } }, '🗑️ Delete this study plot');

  body.append(
    h('h3', { class: 'describe-head' }, '🏷️ Name'), name,
    h('div', { class: 'ask-row' }, h('button', { class: 'big-btn soft', onclick: () => { closeSheets(); host.showOnMap(plot); } }, '🗺️ On the map')),
    del);
  say(`${plotTitle(plot, i)}. ${st.finds ? `${plural(st.finds, 'find')} on ${plural(st.visits, 'day')}.` : 'Nothing found here yet.'}`);
}
