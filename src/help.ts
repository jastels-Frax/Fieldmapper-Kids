import { h, openSheet } from './ui.ts';
import { say } from './speech.ts';
import { buddySays } from './buddyView.ts';
import type { GuideId } from './types.ts';
import { TOOLS } from './railTools.ts';

/** "How to use": short parts, each one tap to open, with a part for grown-ups at the end. */
const PARTS: { emoji: string; title: string; lines: string[] }[] = [
  { emoji: '✨', title: 'Saving a find', lines: [
    'Tap "I found something!" at the bottom of the map.',
    'Take a photo, pick one from your photos, or draw it.',
    'Then say what it is: a plant, an animal, a mushroom, a lichen or a habitat (a place). Each one opens its kinds: a fern, a houseplant, a frog, a shelf mushroom, a crusty lichen, a wetland… Something else, or not sure what it is? Tap 🧩 Other.',
    'Type its name to search every species. If it turns out to be a different kind (you picked Plant and it is a Turkey Tail), OZONE Kids asks if you want to change it. Do not know its name? Tap 🤷 Not sure and go on.',
    'A habitat asks what kind of place it is instead: type it, or pick one like Softwood forest, Bog or Salt marsh.',
    'Named a rare species? The crew throws a party! Rare means S1 to S3 on the provincial list, or on a list of species at risk. Leave it just as you found it, and tell a grown-up.',
    'Tap ✨ Save now any time, or keep going: give it a name, its colours and size, and record voice notes.',
    'Hold your finger on the map to save a find right at that spot.',
  ] },
  { emoji: '📸', title: 'Quick finds', lines: [
    'Turn them on in 🔧 My buttons. Pick up to three, like Plant, Animal or Mushroom, or let OZONE Kids show the things you find most.',
    'A quick find is saved as Plant or Animal… Make it a fern or a frog later: open it in My Finds and tap ✏️ Change it.',
    'They sit in a row above "I found something!".',
    'Tap one, take a photo, and it is saved where you are standing. Add more about it later in My Finds.',
  ] },
  { emoji: '🔬', title: 'Study plots', lines: [
    'For Naturalists and Surveyors. A study plot is a circle of ground you visit again and again.',
    'Tap 🔬 Plots on the map (or 🔬 Study plots in 📖 My Finds), then ➕ New study plot. Give it a name, pick a size, and say where it is.',
    'Every find you save inside the circle counts. Open the plot to see each visit, then and now.',
  ] },
  { emoji: '📷', title: 'Photo spots', lines: [
    'Tap 📷 Photo on the map. Stand still, point your tablet at a view, and tap Take the picture.',
    'OZONE Kids reads the compass as you tap, so your map shows a camera dot with a wedge pointing the way you looked. Not right? Tap an arrow, or ? if you are not sure.',
    'Tap a photo spot on the map to see it. Come back another day, in another season, and tap 🔁 Take it again: then and now!',
    'Watch where you step while you aim, and stay where your grown-up can see you.',
  ] },
  { emoji: '✏️', title: 'Your drawings and paths', lines: [
    'Tap a line, a shape or a path on your map to see how long or how big it is.',
    'Give it a name, tap ✏️ Change it to move its dots (drag them), or 🗑️ Delete it.',
    'A path shows where you really walked, so it can be named but not changed.',
  ] },
  { emoji: '🗺️', title: 'The map buttons', lines: [
    ...TOOLS.map(t => `${t.emoji} ${t.word}: ${t.what}${t.id === 'plots' ? ' (Naturalists and Surveyors)' : ''}.`),
    'Choose your buttons in 🔧 My buttons: the two beside "I found something!" (📖 My Finds and 📷 Photo to start) and the ones down the side, in your order.',
    'Put a button beside "I found something!" and the one there swaps places with it, so no button is lost.',
    'The arrow at the top folds the side buttons away.',
  ] },
  { emoji: '📖', title: 'My finds, badges and hunts', lines: [
    '📖 My Finds is your sticker book. Tap a find to see it, listen to it, or change it.',
    'Tap ❤️ Favourite on any find, yours or another explorer\'s on this tablet. Your favourites show on your card in "Who\'s exploring?", and ❤️ in My Finds shows just them.',
    '🏅 Badges are earned by finding things. ⭐ at the top shows today\'s challenges: tap one to go and find it. It ticks itself when you save a find that fits.',
    '🔎 Hunts are scavenger hunts: find everything on the list to win a trophy. When you save a find, OZONE Kids asks which things on the list it counts for. A thing it cannot count for (a squirrel is not a bug) is greyed.',
    "More than one explorer on this tablet? Their finds are on your map too, each pin with its finder's picture. Tap one to look at it; only its finder can change it. Just want yours? Turn off 🗺️ Map ▸ Everyone's finds.",
    'In My Finds, tap 👫 Everyone or an explorer to see whose finds you want.',
    "Pins too busy? 🗺️ Map ▸ On each pin chooses what they show: the picture, the kind, who found it, or any mix.",
  ] },
  { emoji: '🔬', title: 'Naturalists and Surveyors', lines: [
    'After "What does it look like?" comes a page of field notes: the weather, where it was, what it was doing, how many you counted, how big it was with a ruler, and how sure you are of its name. Skip any you like.',
    '📋 My data sheet, at the foot of 📖 My Finds, shows your finds as a table. Tap a heading to sort. 📄 saves the table as a file for a spreadsheet.',
  ] },
  { emoji: '🐻', title: 'Staying safe', lines: [
    'Stay where your grown-up can see you, and stay with a grown-up near water.',
    'Look at mushrooms, but never eat one. Look at scat, but never touch it.',
    'Look at plants with your eyes: some, like poison ivy, make skin itchy.',
    'Watch wild animals from far away. Never touch or feed them.',
    'When you are done exploring, tap 🏠 Done for a tick check.',
  ] },
  { emoji: '🔒', title: 'For grown-ups', lines: [
    'Finds, photos, voice notes, paths and places stay on this device: no accounts, no uploads, no analytics.',
    'The map pictures come from the internet: the map services see roughly where the map is looking (around the explorer when the map follows them), as any web map does.',
    'Reading aloud uses the voices built into this device. OZONE Kids never uses an internet voice unless a grown-up picks one.',
    'The 🔒 grown-up corner has the settings, the explorers, reading aloud, species lists, saving all finds to a file, and deleting.',
    'Save a backup there now and then: 💾 Save a backup makes one file with everything in it, and 📥 Bring back a backup puts it on a new tablet or phone.',
    'OZONE Kids works offline once it has been opened online. The map shows the places already looked at with a signal.',
    'On an iPhone or iPad, add OZONE Kids to the Home Screen so its data is kept.',
    'Together mode shows exact places and relaxes the locks: use it when you are beside the explorer.',
  ] },
];

export function openHelp(guide: GuideId): void {
  const { body } = openSheet({ title: 'How to use OZONE for Kids', emoji: '❓', className: 'help' });
  body.append(
    buddySays(guide, { text: 'Tap a part to read about it, or take the tour and the crew will show you around!', pose: 'point' }),
    // The guided tour (tour.ts), from wherever How to use was opened: App goes back to the map and runs it.
    h('button', { class: 'big-btn tour-start', onclick: () => window.dispatchEvent(new Event('scout-tour')) }, '🧭 Take the tour'),
  );
  for (const part of PARTS) {
    const d = h('details', { class: 'help-part' },
      h('summary', {}, h('span', { class: 'help-emoji', 'aria-hidden': 'true' }, part.emoji), part.title),
      h('ul', {}, ...part.lines.map(l => h('li', {}, l))));
    d.addEventListener('toggle', () => { if (d.open) say(`${part.title}. ${part.lines.join(' ')}`); });
    body.append(d);
  }
}
