import { icon } from './icons.ts';
import { openHelp } from './help.ts';
import { openWhatsNew } from './launch.ts';
import type { Find, GuideId, Profile, Settings } from './types.ts';
import { askYesNo, h, openSheet, toast, uid } from './ui.ts';
import { buildExport, saveFile } from './exportData.ts';
import { restoreBackup, saveBackup } from './backupScreens.ts';
import { tickHowTo } from './tickScreen.ts';
import { profileFace, openProfileEditor, newProfile, type ProfileHost } from './profiles.ts';
import { GUIDE_INFO, guideName } from './guides.ts';
import { CRITTERS } from './critters.ts';
import { tierOf } from './tiers.ts';
import { SET_ORDER, SET_WORDS, parseFieldMapperList, parseSpeciesCsv } from './species.ts';
import { allSpeciesLists, deleteSpeciesList, getFindMedia, getSpotMedia, saveSpeciesList } from './storage.ts';
import { invalidateSpecies, loadSpecies } from './speciesStore.ts';
import { BUILT_IN } from './builtIns.ts';
import { photoCount } from './findModel.ts';
import type { Walk } from './walk.ts';
import { availableVoices, characterVoice, currentVoice, preview, previewCharacter } from './speech.ts';
import { englishVoices, isCloudVoice, voiceScore } from './voiceRank.ts';

export interface GrownUpHost {
  settings: Settings;
  /** Every explorer's finds. */
  allFinds: () => Find[];
  allWalks: () => Walk[];
  allSketches: () => import('./types.ts').Sketch[];
  allSpots: () => import('./types.ts').PhotoSpot[];
  profiles: ProfileHost;
  applySettings: (s: Settings) => Promise<void>;
  deleteAll: () => Promise<void>;
}

/** Settings, explorers, species lists, export and clean-up: everything a child should not stumble into. */
export function openGrownUps(host: GrownUpHost): void {
  const s: Settings = { ...host.settings };
  const { body, close } = openSheet({ title: 'Grown-up corner', emoji: '🔒', className: 'grownups' });
  const save = async () => { await host.applySettings({ ...s }); };

  // Explorers
  const people = h('div', { class: 'profile-list' });
  const paintPeople = () => {
    people.replaceChildren(...host.profiles.profiles().map(p => h('div', { class: 'maker-row profile-row' },
      profileFace(p, 'face row-face'),
      h('span', { class: 'maker-text' }, h('strong', {}, p.name || 'Explorer'), h('br'),
        h('span', { class: 'hint' }, `${tierOf(p.tier).emoji} ${tierOf(p.tier).label} · ${p.mode === 'together' ? 'together' : 'on my own'} · guide ${guideName(p.guide, p.guideName)} · ${host.profiles.findCount(p.id)} finds`)),
      h('button', { class: 'round-btn small', 'aria-label': `Change ${p.name}`, onclick: () => openProfileEditor(host.profiles, p, paintPeople) }, '✏️'),
    )));
  };
  paintPeople();

  const toggle = (key: 'readAloud' | 'sounds' | 'trail' | 'tickReminder' | 'pathRecording' | 'walksOnMap' | 'keepAwake' | 'wakeLock', label: string) => {
    const box = h('input', { type: 'checkbox' }) as HTMLInputElement;
    box.checked = s[key];
    box.addEventListener('change', async () => { s[key] = box.checked; if (key === 'trail') s.trailChosen = true; if (key === 'readAloud') s.readAloudChosen = true; await save(); });
    return h('label', { class: 'toggle' }, box, h('span', {}, label));
  };

  // Voice
  const voiceList = h('div', { class: 'profile-list' });
  const sample = "Hi! Let's go exploring and see what we can find!";
  const paintVoices = () => {
    // The device's own voices first; a cloud voice is listed last, marked, and asked about (voiceRank.isCloudVoice).
    const list = englishVoices(availableVoices()).sort((a, b) => Number(isCloudVoice(a)) - Number(isCloudVoice(b)) || voiceScore(b) - voiceScore(a));
    const now = currentVoice();
    const setMode = async (m: Settings['voiceMode']) => { s.voiceMode = m; await save(); paintVoices(); };
    const modeRow = (m: Settings['voiceMode'], emoji: string, title: string, hint: string) =>
      h('button', { class: `mode-card ${s.voiceMode === m ? 'on' : ''}`, 'aria-pressed': String(s.voiceMode === m), onclick: () => void setMode(m) },
        h('strong', {}, `${emoji} ${title}`), h('span', {}, hint));
    const modes = h('div', { class: 'mode-pick' },
      modeRow('characters', '🎭', 'Every character has their own voice', 'Hop, Pip, Scout and the crew each sound different. Uses the voices on this device, with their own pitch and pace.'),
      modeRow('one', '🗣️', 'One voice for everyone', 'Everyone speaks in the same voice. Pick it below.'));
    if (s.voiceMode === 'characters') {
      const who: GuideId[] = ['frog', 'rat', 'scout', ...CRITTERS];
      voiceList.replaceChildren(modes, ...who.map(g => h('div', { class: 'maker-row' }, h('span', { class: 'hunt-item-emoji' }, '🎭'),
        h('span', { class: 'maker-text' }, h('strong', {}, GUIDE_INFO[g].name), h('br'), h('span', { class: 'hint' }, characterVoice(g)?.name ?? 'The device voice')),
        h('button', { class: 'round-btn small', 'aria-label': `Hear ${GUIDE_INFO[g].name}`, onclick: () => previewCharacter(`Hi! I am ${GUIDE_INFO[g].name}. Let's go exploring!`, g) }, '▶️'))),
        list.length ? h('span') : h('p', { class: 'hint' }, 'This device has no English speech voices installed.'));
      return;
    }
    voiceList.replaceChildren(modes,
      h('div', { class: 'maker-row' }, h('span', { class: 'hunt-item-emoji' }, '✨'),
        h('span', { class: 'maker-text' }, h('strong', {}, 'Best voice on this device'), h('br'), h('span', { class: 'hint' }, now && !s.voiceURI ? `Using ${now.name}` : 'Picked automatically')),
        h('button', { class: `round-btn small ${!s.voiceURI ? 'on' : ''}`, 'aria-label': 'Use the best voice', onclick: async () => { s.voiceURI = undefined; s.voiceCloudOk = undefined; await save(); paintVoices(); speakSample(); } }, !s.voiceURI ? '✅' : '○')),
      ...list.slice(0, 12).map(v => h('div', { class: 'maker-row' }, h('span', { class: 'hunt-item-emoji' }, '🗣️'),
        h('span', { class: 'maker-text' }, h('strong', {}, v.name), h('br'), h('span', { class: `hint ${isCloudVoice(v) ? 'cloud-voice' : ''}` }, isCloudVoice(v) ? `${v.lang} · ☁️ sends the words over the internet` : `${v.lang} · on this device`)),
        // Hearing a cloud voice sends the sample sentence only; no child's words.
        h('button', { class: 'round-btn small', 'aria-label': `Hear ${v.name}`, onclick: () => preview(sample, v) }, '▶️'),
        h('button', { class: 'round-btn small', 'aria-label': `Use ${v.name}`, onclick: async () => {
          if (isCloudVoice(v) && !(await askYesNo(`${v.name} reads over the internet: every word OZONE Kids reads aloud, the explorers' names among them, goes to the company that runs it. Use it anyway?`, '☁️ Use it', '🔒 Keep a device voice'))) return;
          s.voiceURI = v.voiceURI; s.voiceCloudOk = isCloudVoice(v) || undefined; await save(); paintVoices();
        } }, s.voiceURI === v.voiceURI ? '✅' : '○'))),
      list.length ? h('span') : h('p', { class: 'hint' }, 'This device has no English speech voices installed.'),
    );
  };
  const speakSample = () => { const v = currentVoice(); if (v) preview(sample, v); };
  paintVoices();
  window.speechSynthesis?.addEventListener?.('voiceschanged', paintVoices);

  // Species lists
  const lists = h('div', { class: 'profile-list' });
  const paintLists = async () => {
    const [{ list, source }, imported] = await Promise.all([loadSpecies(), allSpeciesLists()]);
    lists.replaceChildren(
      h('div', { class: 'maker-row' }, h('span', { class: 'hunt-item-emoji' }, '🌲'),
        h('span', { class: 'maker-text' }, h('strong', {}, 'Nova Scotia (built in)'), h('br'), h('span', { class: 'hint' }, source || 'From Fraxinus Field Mapper'))),
      // Scout's own names (builtIns.ts), one row per set, said plainly as compiled for Scout rather than a published list.
      ...SET_ORDER.map(o => h('div', { class: 'maker-row' }, h('span', { class: 'hunt-item-emoji' }, SET_WORDS[o].emoji),
        h('span', { class: 'maker-text' }, h('strong', {}, `${SET_WORDS[o].list} (built in)`), h('br'),
          h('span', { class: 'hint' }, `${BUILT_IN.filter(sp => sp.o === o).length} everyday names, compiled for OZONE for Kids (not from a published list)`)))),
      ...imported.map(l => h('div', { class: 'maker-row' }, h('span', { class: 'hunt-item-emoji' }, '📄'),
        h('span', { class: 'maker-text' }, h('strong', {}, l.name), h('br'), h('span', { class: 'hint' }, `${l.species.length.toLocaleString()} species · imported ${l.importedAt.slice(0, 10)}`)),
        h('button', { class: 'round-btn small', 'aria-label': `Remove ${l.name}`, onclick: async () => {
          if (!(await askYesNo(`Remove the list "${l.name}"? Finds already named keep their names.`, 'Remove', 'Keep'))) return;
          await deleteSpeciesList(l.id);
          invalidateSpecies();
          void paintLists();
        } }, icon('close')))),
      h('p', { class: 'hint' }, `${list.filter(sp => !sp.o).length.toLocaleString()} species to choose from in all, and ${list.filter(sp => sp.o).length} of OZONE Kids' own names.`),
    );
  };
  void paintLists();
  const speciesFile = h('input', { type: 'file', accept: '.json,.csv,application/json,text/csv', hidden: true }) as HTMLInputElement;
  speciesFile.addEventListener('change', async () => {
    const f = speciesFile.files?.[0];
    speciesFile.value = '';
    if (!f) return;
    if (f.size > 20 * 1048576) return toast('That file is too big for a species list.');
    const text = await f.text();
    let parsed: ReturnType<typeof parseFieldMapperList>;
    if (/\.csv$/i.test(f.name)) parsed = parseSpeciesCsv(text);
    else {
      try { parsed = parseFieldMapperList(JSON.parse(text)); } catch { parsed = 'That file is not valid JSON.'; }
    }
    if (typeof parsed === 'string') return toast(parsed, 5000);
    await saveSpeciesList({ id: uid(), name: f.name.replace(/\.(json|csv)$/i, ''), importedAt: new Date().toISOString(), species: parsed });
    invalidateSpecies();
    toast(`📚 Added ${parsed.length.toLocaleString()} species from ${f.name}`);
    void paintLists();
  });

  // Finds
  const finds = host.allFinds();
  const photos = finds.reduce((n, f) => n + photoCount(f), 0);
  const voices = finds.reduce((n, f) => n + (f.voiceCount ?? (f.hasVoice ? 1 : 0)), 0);
  const storage = h('p', { class: 'hint' }, `${finds.length} finds · ${photos} photos · ${voices} voice notes`);
  void navigator.storage?.estimate?.().then(e => {
    if (e.usage) storage.textContent += ` · ${(e.usage / 1048576).toFixed(1)} MB used on this device`;
  });
  // What the file holds is said before it is made, and a file to share gets rough places (exportData.roughPlace).
  let rough = true;
  const roughRow = h('button', { type: 'button', class: 'edit-row switch-row on', 'aria-pressed': 'true' });
  const paintRough = () => {
    roughRow.classList.toggle('on', rough);
    roughRow.setAttribute('aria-pressed', String(rough));
    roughRow.replaceChildren(h('span', { class: 'switch-emoji' }, '📍'),
      h('span', { class: 'switch-text' }, h('strong', {}, 'Rough places (safer to share)'),
        h('small', {}, rough ? 'Places rounded to about 100 m; recorded paths left out.' : 'Exact places and every recorded path, with times.')),
      h('span', { class: 'switch-word' }, rough ? 'On' : 'Off'));
  };
  roughRow.addEventListener('click', () => { rough = !rough; paintRough(); });
  paintRough();
  const exportNote = h('p', { class: 'hint' }, 'The file holds every explorer\'s name and finds: their photos, voice notes, drawings and photo spots, with when and where each was made. Keep it somewhere private.');
  const exportBtn = h('button', { class: 'big-btn' }, '📦 Save all finds as a file');
  exportBtn.addEventListener('click', async () => {
    if (!finds.length && !host.allSpots().length) return toast('There is nothing to save yet.');
    exportBtn.setAttribute('disabled', '');
    exportBtn.textContent = '📦 Packing…';
    try {
      const blob = await buildExport(host.allFinds(), host.profiles.profiles(), host.allWalks(), getFindMedia, host.allSketches(), { rough, spots: { list: host.allSpots(), media: getSpotMedia } });
      await saveFile(blob, `ozone-kids-finds-${new Date().toISOString().slice(0, 10)}.zip`);
    } catch {
      toast('Saving the file did not work.');
    } finally {
      exportBtn.removeAttribute('disabled');
      exportBtn.textContent = '📦 Save all finds as a file';
    }
  });
  // A backup: the full copy, for a new device or a lost one (backup.ts). The file above is for other tools.
  const backupBtn = h('button', { class: 'big-btn soft' }, '💾 Save a backup');
  backupBtn.addEventListener('click', async () => {
    backupBtn.setAttribute('disabled', '');
    backupBtn.textContent = '💾 Packing…';
    try {
      await saveBackup();
    } catch {
      toast('Saving the backup did not work.');
    } finally {
      backupBtn.removeAttribute('disabled');
      backupBtn.textContent = '💾 Save a backup';
    }
  });
  const restoreBtn = h('button', { class: 'big-btn soft', onclick: () => void restoreBackup() }, '📥 Bring back a backup');
  const wipe = h('button', { class: 'text-btn danger' }, '🗑️ Delete every find, path, drawing and photo spot on this device');
  wipe.addEventListener('click', async () => {
    if (!finds.length && !host.allSpots().length && !host.allSketches().length && !host.allWalks().length) return;
    if (!(await askYesNo(`Delete all ${finds.length} finds, recorded paths, drawings and photo spots, of every explorer, with their photos and voice notes? This cannot be undone. Save a file first if you want to keep them.`, 'Delete everything', 'Cancel'))) return;
    await host.deleteAll();
    close();
    toast('All finds deleted.');
  });

  body.append(
    h('h2', { class: 'section-title' }, 'Explorers'),
    people,
    h('button', { class: 'big-btn soft', onclick: () => openProfileEditor(host.profiles, newProfile(), paintPeople, true) }, '➕ Add an explorer'),
    h('h2', { class: 'section-title' }, 'Sound and map'),
    toggle('readAloud', '🔊 Read words aloud as they appear (a tapped speech bubble is always read)'),
    toggle('sounds', '🎵 Happy sounds'),
    toggle('trail', '👣 Record today\'s walk automatically, even when Path is off'),
    toggle('tickReminder', '🕷️ Offer a tick check when a hunt ends'),
    h('p', { class: 'hint' }, 'The 🏠 Done button on the map starts a tick check any time. The 🗺️ Map button switches between streets, satellite and hybrid, and holds the facing arrow and Keep the screen on. 📸 Quick finds (one tap: a photo, saved) are off until an explorer turns them on in 🔧 My buttons.'),
    tickHowTo(),
    h('h2', { class: 'section-title' }, 'Recording paths'),
    toggle('pathRecording', '👣 Show the Record my path button'),
    toggle('walksOnMap', '🟣 Show saved paths on the map'),
    toggle('keepAwake', '💡 Keep the screen on while a path records'),
    toggle('wakeLock', '💡 Keep the screen on whenever OZONE Kids is open (also on the 🗺️ Map card)'),
    h('p', { class: 'hint' }, 'Phones and tablets stop reading the GPS when the screen goes off, so a path only records while OZONE Kids is open on the screen. Keeping the screen on uses more battery. Paths stay on this device like everything else.'),
    h('h2', { class: 'section-title' }, 'Voice'),
    h('p', { class: 'hint' }, 'OZONE Kids reads aloud with the voices built into this device, so the words are not sent anywhere. Some browsers also list voices that work over the internet (marked ☁️): OZONE Kids never uses one unless you pick it here. Tap ▶️ to hear one. For more natural voices, download an "Enhanced" or "Premium" English voice in the device settings (iPhone/iPad: Settings › Accessibility › Spoken Content › Voices; Android: Settings › Text-to-speech › Google › Install voice data), then come back here.'),
    voiceList,
    h('h2', { class: 'section-title' }, 'Species lists'),
    h('p', { class: 'hint' }, 'Explorers can name what they found from these lists. Add another Field Mapper species file (db-….json, e.g. another province) or a CSV of common name, scientific name, taxon.'),
    lists,
    h('button', { class: 'big-btn soft', onclick: () => speciesFile.click() }, '📥 Import a species list'),
    speciesFile,
    h('h2', { class: 'section-title' }, 'Finds'),
    storage, exportNote, roughRow, exportBtn,
    h('h2', { class: 'section-title' }, 'Backup'),
    h('p', { class: 'hint' }, 'A backup is a full copy of everything OZONE Kids keeps on this device: every explorer, find, photo, voice note, drawing, path and photo spot, with exact places. Use it to move to a new tablet or phone, or to get everything back if this one is lost. Keep the file somewhere private.'),
    backupBtn,
    h('p', { class: 'hint' }, 'Bringing a backup back only adds what is missing from this device. Nothing here is changed or removed.'),
    restoreBtn,
    wipe,
    h('h2', { class: 'section-title' }, 'Privacy'),
    h('p', { class: 'hint' },
      'Everything stays on this device: explorers, finds, photos, voices, location, walks and recorded paths. There is no account and OZONE Kids uploads nothing. ' +
      'The map pictures come from OpenFreeMap (OpenStreetMap data) and, for satellite views, Esri World Imagery; those services see the device\'s internet address and which part of the map is being looked at (around the explorer while the map follows them), as any web map does. ' +
      'Uninstalling the app or clearing the browser\'s site data deletes the finds, so save a file now and then.'),
    h('p', { class: 'hint' }, `OZONE for Kids ${__APP_VERSION__} · made by Fraxinus`),
    h('div', { class: 'ask-row' },
      h('button', { class: 'big-btn soft', onclick: () => openHelp(host.profiles.active()?.guide ?? 'frog') }, '❓ How to use'),
      h('button', { class: 'big-btn soft', onclick: () => { const me = host.profiles.active(); if (me) openWhatsNew(me); } }, "✨ What's new")),
  );
}

export type { Profile };
