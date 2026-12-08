import type { Find, Profile } from './types.ts';
import { SHEET_COLUMNS, sheetCsv, sheetRows, sortRows, type SheetColumn } from './dataSheet.ts';
import { saveFile } from './exportData.ts';
import { crewSays } from './buddyView.ts';
import { h, openSheet, toast } from './ui.ts';
import { sounds } from './sound.ts';
import { say } from './speech.ts';

export interface DataSheetHost {
  profile: Profile;
  finds: () => Find[];
  openFind: (id: string) => void;
}

/**
 * 📋 My data sheet: a Naturalist's or Surveyor's own finds as a table (dataSheet.ts). A heading sorts by its
 * column, a row opens its find, and 📄 saves the table as a CSV — their own finds only, with rough places, so it
 * needs no grown-up (docs/AGE_TIERS.md, decision 3). Exact places show only in Together mode, as everywhere.
 */
export function openDataSheet(host: DataSheetHost): void {
  const { body } = openSheet({ title: 'My data sheet', emoji: '📋', className: 'datasheet' });
  let by: SheetColumn = 'date';
  let down = true;
  const wrap = h('div', { class: 'sheet-scroll', tabindex: '0', role: 'region', 'aria-label': 'My finds, as a table' });
  const paint = () => {
    const rows = sortRows(sheetRows(host.finds(), host.profile.mode === 'together'), by, down);
    const head = h('tr', {}, ...SHEET_COLUMNS.map(c => h('th', { scope: 'col', 'aria-sort': by === c.id ? (down ? 'descending' : 'ascending') : 'none' },
      h('button', { class: `sheet-sort ${by === c.id ? 'on' : ''}`, onclick: () => {
        // The newest and the biggest first on a first tap; the same heading again turns it round.
        down = by === c.id ? !down : c.id === 'date' || c.id === 'count' || c.id === 'size';
        by = c.id;
        sounds.tap();
        say(`Sorted by ${c.label}`);
        paint();
      } }, c.label, by === c.id ? (down ? ' ▼' : ' ▲') : ''))));
    wrap.replaceChildren(h('table', { class: 'sheet-table' },
      h('thead', {}, head),
      h('tbody', {}, ...rows.map(r => h('tr', { tabindex: '0', onclick: () => host.openFind(r.id), onkeydown: (e: Event) => { if ((e as KeyboardEvent).key === 'Enter') host.openFind(r.id); } },
        ...SHEET_COLUMNS.map(c => h('td', { class: c.id === 'scientific' ? 'latin' : '' }, r.cells[c.id] || '—')))))));
  };
  const n = host.finds().length;
  const save = h('button', { class: 'big-btn soft' }, '📄 Save my data sheet');
  save.addEventListener('click', async () => {
    try {
      const who = (host.profile.name || 'explorer').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'explorer';
      await saveFile(new Blob([sheetCsv(host.finds())], { type: 'text/csv' }), `ozone-kids-${who}-data-${new Date().toISOString().slice(0, 10)}.csv`);
    } catch {
      toast('Saving the file did not work.');
    }
  });
  body.append(
    crewSays('owl', { text: n ? `Hoot here! Your ${n} ${n === 1 ? 'find is' : 'finds are'} in a table: one row each. Tap a heading to sort.` : 'Hoot here! Your finds will fill this table, one row each.', pose: 'point' }),
    n ? wrap : h('p', { class: 'hint center' }, 'No finds yet.'),
    ...(n ? [save, h('p', { class: 'hint' }, 'The file is a table of your own finds for a spreadsheet. Its places are rounded to about 100 m, and it has no photos.')] : []),
  );
  if (n) paint();
}
