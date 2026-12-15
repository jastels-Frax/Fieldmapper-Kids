/**
 * The app's versions, newest first (it was called Scout before 3.0.0, and the older notes still say so): what each one brought, in words for the family (CHANGELOG.md has the detail).
 * The newest entry is the version package.json carries — a test holds the two together, so a release cannot ship
 * with the app saying an old number. Pure.
 */
export interface Release {
  version: string;
  date: string;
  title: string;
  notes: string[];
}

export const RELEASES: Release[] = [
  {
    version: '3.4.1', date: '2026-12-15', title: 'More rare finds',
    notes: ['🌟 A few more species count as rare finds: ones Canada\'s wildlife experts say are at risk.'],
  },
  {
    version: '3.4.0', date: '2026-12-08', title: 'A Plots button',
    notes: [
      '🔬 Naturalists and Surveyors get a Plots button on the map for their study plots.',
      '🔎 A Surveyor\'s map starts without Hunts. Want it back? Add it in 🔧 My buttons.',
    ],
  },
  {
    version: '3.3.0', date: '2026-12-08', title: 'Study plots',
    notes: [
      '🔬 Naturalists and Surveyors can make a study plot: a circle of ground to visit again and again. Find it under 📖 My Finds.',
      '🔁 Open a plot to see two visits side by side. What is new? What was not found this time?',
      '🏅 Three new badges for plot keepers.',
    ],
  },
  {
    version: '3.2.1', date: '2026-12-08', title: 'More than one weather',
    notes: ['🌬️ Windy and raining? Field notes can now hold more than one kind of weather.'],
  },
  {
    version: '3.2.0', date: '2026-12-08', title: 'Field notes',
    notes: [
      '📓 Naturalists and Surveyors get a page of field notes: the weather, where it was, what it was doing, how many, how big.',
      '📋 My data sheet shows your finds as a table. Tap a heading to sort, and save it for a spreadsheet.',
    ],
  },
  {
    version: '3.1.0', date: '2026-12-08', title: 'Backups',
    notes: [
      '💾 Grown-ups can save a backup: one file with every explorer, find, photo and voice note.',
      '📥 Bring a backup back on a new tablet or phone, from the grown-up corner or the very first screen.',
    ],
  },
  {
    version: '3.0.0', date: '2026-12-08', title: 'Scout is now OZONE for Kids',
    notes: [
      '🌄 A new name: Scout is now OZONE for Kids. Everything you saved is still here.',
      '🐿️ A new logo, with Scout the Survey Squirrel in his acorn hat and orange field vest.',
      '🎨 A new look called OZONE, in teal and green. Liked the storybook? Pick Field Journal in My look.',
      '📐 A new age for teenagers, called Surveyor.',
    ],
  },
  {
    version: '2.20.0', date: '2026-11-12', title: 'Everyday names',
    notes: ['🐞 Type the name you know: "ladybug", "groundhog", "starfish" or "butterfly" finds what it stands for.'],
  },
  {
    version: '2.19.0', date: '2026-11-12', title: 'Spell it your way',
    notes: ['🔤 Spelled it a bit wrong? Scout still finds it: "elefant" finds Elephant, "lobstr" finds American Lobster.'],
  },
  {
    version: '2.18.0', date: '2026-11-08', title: 'Begonias',
    notes: ['🪴 Lots of begonias to name: Angel Wing, Ferox, Iron Cross, Eyelash, Peacock and more.'],
  },
  {
    version: '2.17.0', date: '2026-11-08', title: 'Houseplant varieties',
    notes: [
      '🪴 Name houseplant varieties too, like Thai Constellation Monstera, Pink Princess Philodendron and Marble Queen Pothos.',
    ],
  },
  {
    version: '2.16.0', date: '2026-11-07', title: 'Lobsters and houseplants',
    notes: [
      '🦀 Sea animal is a kind of animal now: name a lobster, a crab, a sea star or a jellyfish. Put them back gently!',
      '🪴 Houseplants have names to pick from, like Spider Plant, Snake Plant and Monstera.',
    ],
  },
  {
    version: '2.15.0', date: '2026-11-07', title: 'Kangaroos, dogs and cows',
    notes: [
      '🦘 Name animals that do not live wild here: zoo animals like a kangaroo, and pets and farm animals like a dog or a cow.',
    ],
  },
  {
    version: '2.14.0', date: '2026-11-07', title: 'Bigger buttons, houseplants',
    notes: [
      'Bigger buttons for a find\'s colours, size and how many.',
      '🪴 Houseplant is a kind of plant now. Look and smell, but never taste one!',
    ],
  },
  {
    version: '2.13.0', date: '2026-11-04', title: 'A tour with the crew',
    notes: [
      'A guided tour: your guide and the crew show you around. Take it again any time from ❓ How to use.',
      'Scout no longer stops with "could not start" or "check there is space" after the tablet has been asleep.',
      'Hunts: ✨ Save now asks which hunt things your find counts for, and things it cannot count for say why.',
      "Tap a challenge or a hunt thing to go and find it. A finished challenge shows the find that did it.",
      'The tick check counts the 10 places on you, and your pet has its own spot.',
    ],
  },
  {
    version: '2.12.0', date: '2026-10-31', title: 'Your buttons, your bar',
    notes: [
      'Choose the two buttons beside I found something! in 🔧 My buttons. 📷 Photo is there now, beside 📖 My Finds.',
      '🏅 Badges moved to the side buttons.',
    ],
  },
  {
    version: '2.11.0', date: '2026-10-29', title: 'Rare finds',
    notes: ['Found a rare species? The crew throws a party and Hoot tells you why it is rare.'],
  },
  {
    version: '2.10.0', date: '2026-10-29', title: 'Favourites and places',
    notes: [
      "❤️ Favourite anyone's finds. Your favourites show on your card in Who's exploring?",
      "Everyone's finds are on the map from the start. Turn them off in 🗺️ Map.",
      'Not sure what it is? Pick 🧩 Other. Not sure of its name? Tap 🤷 Not sure.',
      'Found a habitat? Say what kind of place: a softwood forest, a bog, a salt marsh…',
    ],
  },
  {
    version: '2.9.0', date: '2026-10-29', title: 'Tidier pins',
    notes: ["Choose what pins show in 🗺️ Map ▸ On each pin: the picture, the kind, who found it, or any mix."],
  },
  {
    version: '2.8.0', date: '2026-10-29', title: 'Who found what',
    notes: [
      "With Everyone's finds on, every pin shows who found it.",
      'My Finds can show Everyone, or one explorer at a time. Each sticker says who found it.',
    ],
  },
  {
    version: '2.7.0', date: '2026-10-29', title: 'Name anything',
    notes: [
      "Search every species from any kind. Picked one of another kind? Scout asks if you want to change it.",
      'New: 🧩 Other, three sizes of pins (🗺️ Map), and a coral fungus for "Another shape".',
      'Quick finds are Plant, Animal, Mushroom… Make them a fern or a frog later.',
    ],
  },
  {
    version: '2.6.0', date: '2026-10-29', title: "Everyone's finds",
    notes: [
      "More than one explorer on this tablet? Turn on 🗺️ Map ▸ Everyone's finds to see each other's finds on the map.",
      "Their pins wear their picture. Tap one to look; only its finder can change it.",
    ],
  },
  {
    version: '2.5.1', date: '2026-10-29', title: 'Finds by name',
    notes: ['Stickers in My Finds show what you found, like "Red Maple", instead of just "Plant".'],
  },
  {
    version: '2.5.0', date: '2026-10-29', title: 'Plants, animals, mushrooms, lichens and places',
    notes: [
      'Pick Plant, Animal, Mushroom, Lichen or Habitat first, then the kind: a fern, a frog, a shelf mushroom, a crusty lichen, a wetland…',
      'Sprouts just pick the group.',
      'Two new badges, Lichen Looker and Habitat Explorer, and lichens and ferns in the Forest Hunt.',
    ],
  },
  {
    version: '2.4.3', date: '2026-10-29', title: 'Photo spots, mapper style',
    notes: ['A photo spot is a camera dot with a wedge, so it never looks like a find.'],
  },
  {
    version: '2.4.2', date: '2026-10-29', title: 'New photo spot pictures',
    notes: ['A photo spot is now your photo in a circle, with a beam showing which way you looked.'],
  },
  {
    version: '2.4.1', date: '2026-10-28', title: 'Tidier photo spots',
    notes: ['Photo spots get smaller as you zoom out, so they no longer cover the map.'],
  },
  {
    version: '2.4.0', date: '2026-10-28', title: 'Photo spots',
    notes: [
      'Tap 📷 Photo to take a picture of a view. Your map shows which way you looked.',
      'Come back another day and take it again: then and now!',
      'Two new badges: Photo Spotter and Then and Now.',
    ],
  },
  {
    version: '2.3.1', date: '2026-10-28', title: 'A steadier map',
    notes: ['The map loads the same way on every kind of web host.'],
  },
  {
    version: '2.3.0', date: '2026-10-28', title: 'Safer for explorers',
    notes: [
      'Reading aloud only uses voices on this device.',
      'A grown-up is asked before a saved photo or voice note is removed.',
      'Scout works with the tablet or phone held sideways.',
    ],
  },
  {
    version: '2.2.0', date: '2026-10-28', title: 'Tap your drawings',
    notes: [
      'Tap a line, shape or path on your map to see how long or big it is.',
      'Name it, change it by dragging its dots, or delete it.',
    ],
  },
  {
    version: '2.1.3', date: '2026-10-28', title: 'Tidier on a computer',
    notes: [
      'Scout\'s own arrows and close buttons.',
      'On a computer, every screen stays in one tidy column.',
    ],
  },
  {
    version: '2.1.2', date: '2026-10-28', title: 'Easier to move through a find',
    notes: [
      'Go back and forward through a find with the arrows at the top.',
      'Writing boxes are easier to spot in the Field Journal look.',
    ],
  },
  {
    version: '2.1.1', date: '2026-10-25', title: 'More room for finding',
    notes: [
      'The find steps have a slimmer top, so the buttons come first.',
      'The storybook pictures show Scout\'s whole face.',
    ],
  },
  {
    version: '2.1.0', date: '2026-10-25', title: 'Your own quick finds',
    notes: [
      'Quick finds are off until you turn them on in My buttons.',
      'Pick up to three kinds of things for your quick-find buttons.',
      'Words now stay inside their buttons.',
    ],
  },
  {
    version: '2.0.0', date: '2026-10-25', title: 'Scout 2.0',
    notes: [
      'A new opening screen: pick who is exploring, then Start adventure.',
      'Draw lines and shapes on your map, and measure how far and how big.',
      'Choose your own map buttons in My buttons.',
      'Storybook pictures for your card, and a different picture on the map if you like.',
      'A How to use guide.',
    ],
  },
  {
    version: '1.2.0', date: '2026-10-25', title: 'Quicker finds',
    notes: [
      'Save a find straight after picking what it is.',
      'Quick-find buttons: one tap, one photo, saved.',
      'Type your own name for what you found.',
      'Record as many voice notes as you like.',
      'Path only tracks when you turn it on.',
    ],
  },
  {
    version: '1.1.0', date: '2026-10-24', title: 'The Field Journal',
    notes: [
      'The storybook look, with Scout the Survey Squirrel as your guide.',
      'Mushrooms, and an arrow that shows which way you face.',
      'Hold your finger on the map to put a find right there.',
      'Every character has a voice of their own.',
    ],
  },
  {
    version: '1.0.0', date: '2026-10-23', title: 'Scout',
    notes: [
      'Save finds on a map with photos, drawings and voice notes.',
      'Badges, challenges and scavenger hunts.',
      'Explorers with their own guide, look and finds.',
      'Record the path you walk, and do a tick check at the end.',
    ],
  },
];

export const CURRENT = RELEASES[0];
