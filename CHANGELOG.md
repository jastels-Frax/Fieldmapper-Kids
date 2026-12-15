# Changelog

OZONE for Kids' versions, newest first (the app was called Scout before 3.0.0; older entries keep that name). The version lives in `package.json`; `src/releaseNotes.ts` carries the same
releases in words for the family (shown as "What's new" on the opening screen), and `test/releaseNotes.test.ts`
holds the three together. **Every release bumps `package.json`, adds an entry here and one in `releaseNotes.ts`.**
Versions before 2.0.0 were numbered when 2.0 started tracking them, from the git history.

## 3.4.1 — 2026-12-15

- **The rare-find rule is Field Mapper's again** (`rarity.ts`), after Field Mapper widened its own
  (`inventory/conservationStatus.consStatusOf`, which its inventory report and its map's species-at-risk ring now
  share). A species is rare when its S-rank is S1–S3, OR the province's act lists it (now also Special Concern, NB's
  category, and Extinct; Not at Risk and Data Deficient are not listings), OR it has any SARA status, OR **COSEWIC
  assessed it as at risk** (E, T, SC, X, XT). A status given per population (`E,SC`) counts when any part does
  (`saraWords` read only the first part).
- The species list carries COSEWIC's assessment as `a` (Field Mapper's `nprot`; `ns.json` regenerated from Field
  Mapper f500af6, records otherwise unchanged and in the same order), and an imported Field Mapper file's `nprot` is
  kept too. A pick keeps it as `SpeciesStatus.cosewic`. In Nova Scotia this makes 13 more species rare (among them
  the three migratory bats, Snowy Owl, Cusk and Porbeagle Shark); none stops being rare.
- The celebration's words say "Canada's wildlife experts say it is …" for a COSEWIC finding, only where SARA says
  nothing. Finds saved before this keep the statuses they were saved with, so their rarity is unchanged.

## 3.4.0 — 2026-12-08

- **🔬 Plots is a map button** (`railTools.TOOLS`), chosen and ordered in My buttons like the others and opening
  the study plot list. It is on the default rail of the two older tiers: a Naturalist's gains it (nine buttons),
  and **a Surveyor's has it in place of 🔎 Hunts**, which a Surveyor can still switch on in My buttons. An explorer
  who already chose their own buttons keeps them and can add Plots there.
- The button is offered only to those tiers and to anyone who already has a plot (`toolOffered`): for everyone
  else it is neither drawn nor listed in My buttons. 🔬 Study plots stays at the foot of My Finds.
- A tour step by Hoot for the button, shown only where the button is on the map.

## 3.3.0 — 2026-12-08

- **Study plots for the Naturalist and the Surveyor** (`studyPlots.ts`, pure, tested; `plotScreens.ts`; Phase 5 of
  docs/AGE_TIERS.md). A plot is a circle of ground (Small 20 m, Medium 50 m or Big 100 m across) with a name, placed
  where the explorer is or at a spot shown on the map; up to 12 per explorer. Field Mapper's counterpart is its
  monitoring plot (`lib/plotGeometry.ts`); here it is a circle only, and **a visit is derived**: every day with a
  find inside the circle. A plot holds no finds, so finds saved before it was made count, and deleting a plot
  (behind the gate in "On my own" mode) deletes no finds.
- Reached from 🔬 Study plots at the foot of My Finds. The plot page shows what it holds, any two visits side by
  side ("Then" and "Now", starting with the first and the newest) with the named species that are new, in both, or
  not found the second time, and every species seen there. Hoot the owl speaks for it.
- On the map: a teal dashed circle, drawn round on the ground (`plotRing`), with a name label that opens the plot.
- **Stored on the profile** (`Profile.plots`, absent = none): no `DB_VERSION` bump, and backups carry them.
- **Three badges** — Plot Keeper, Back Again (one plot on 3 days), Season Watcher (one plot in 3 months) — listed
  only for explorers who can make a plot or already have one (`Badge.science`, `BadgeExtras.science`), so nobody's
  badge count changed.
- Export writes `study-plots.geojson` (circles with finds, days visited and named species; centres rounded when
  places are rough).

## 3.2.1 — 2026-12-08

- **The weather in field notes is any number of kinds** (windy and raining): `FieldNotes.weather` is a list, picked
  like "What was it doing?". A find saved by 3.2.0, which kept one word, is read as a list of one
  (`normalizeFieldNotes`). The export's `weather` column joins them with `;`.

## 3.2.0 — 2026-12-08

- **Field notes for the Naturalist and the Surveyor** (`fieldNotes.ts`, pure, tested; Phase 3 of
  docs/AGE_TIERS.md). One more screen in "I found something!", after "What does it look like?": the weather and
  temperature, where it was (forest, field, wetland, pond or stream, sea shore, yard, town), what it was doing, an
  exact count, a measurement in centimetres (long, tall or across) and how sure the explorer is of the name. Every
  part is optional, and only the questions that fit are asked (`questionsFor`): behaviour of an animal but not of
  its tracks, no "where was it" of a habitat find, "how sure" only once it has a name.
- Stored as `Find.field`, **absent when not asked or not answered** (no `DB_VERSION` bump): a blank box is no
  answer, never zero, and a box that is not a number in range says so and is not kept. A find whose kind or name
  changes drops the answers that no longer fit. Younger tiers are not asked, but a find that has notes keeps its
  row in Change it.
- The notes show on the find's page, and travel in the export (eight columns in `finds.csv` and `finds.geojson`)
  and in backups.
- **📋 My data sheet** (`dataSheet.ts`, pure, tested; `dataSheetScreen.ts`), at the foot of My Finds for those two
  tiers: the explorer's own finds as a table that sorts by any column (blank cells always last) and opens a find
  from its row. **📄 Save my data sheet** writes a CSV of their own finds with no grown-up gate (decision 3 of the
  plan), which is why its places are always rounded to about 100 m and it holds nobody else's finds. Coordinates
  show in the table only in Together mode.

## 3.1.0 — 2026-12-08

- **Backup and restore** (`backup.ts`, pure, tested; `backupScreens.ts`; `storage.dumpForBackup` /
  `restoreFromBackup`). Until now the export was the only way out and nothing read it back, so a lost or
  replaced tablet lost a child's book and badges. Grown-up corner ▸ Backup: **💾 Save a backup** writes
  `ozone-kids-backup-<date>.zip`, a full copy of every store — explorers, finds and their pictures and voice notes,
  drawings, photo spots, paths, trails, hunt runs, custom hunts, species lists and settings — with exact places,
  and which tour steps each explorer has seen. Pictures go in as the bytes that were stored, never re-encoded.
- **📥 Bring back a backup**, there and as "I have a backup to bring back" on the very first screen, so a new device
  can skip setting up. It states whose backup it is, from when and what it holds before anything is written, then
  **only adds**: a record whose key is already on the device is left exactly as it is, in one all-or-nothing
  transaction, so a restore cannot change or remove anything. The app starts again afterwards; a backup with
  nothing new says so and does not.
- A file is refused in words when it is not a backup, is damaged, or was made under a newer database than this
  build knows. Only the known stores are read, and only records that are objects with a key; a picture the file
  does not hold is left out and counted, never invented.
- A test holds `BACKUP_STORES` to the stores `storage.ts` creates, so a new store cannot be left out of backups.
- The export file is now named `ozone-kids-finds-<date>.zip`.

## 3.0.0 — 2026-12-08

- **Scout is now OZONE for Kids**, the children's edition of Fraxinus OZONE. The name changed everywhere a family
  sees it: the page title, the home-screen name ("OZONE Kids": iOS cuts a label at about 12 characters), the PWA
  manifest, the opening and welcome screens, How to use, the grown-up corner, the tour and the export README. In
  running text the app is "OZONE Kids"; read aloud it is said "Ozone" (`speech.ts`), since some voices spell out
  capitals. **Scout the Survey Squirrel keeps his name**, and nothing stored was renamed: the database is still
  `FieldMapperKids`, the keys still `scout.*`, the repo and package still `fieldmapper-kids`, so nobody's finds
  are orphaned. Release notes before this one still say Scout.
- **A new logo** (`logos.ts`, pure, tested), two variants: `ozone` — Scout in OZONE's sun-and-hills badge over the
  OZONE wordmark, with the wordmark's lime dot drawn as an acorn — and `journal`, a paper label in OZONE ink for
  the Field Journal look. Scout is drawn flat for it, in the acorn-cap helmet and orange field vest of the
  storybook. The lettering is outlines (`logoPaths.ts`: the wordmark traced from OZONE's own, the subtitle in
  Montserrat, "for Kids" in Fredoka), so it draws the same on every device with no web font. The three old Scout
  logos (Field Notes, Trail Badge, Playful) are gone.
- **The subtitle follows the age tier** (`subtitleFor`): "Environmental Adventures", and "Environmental
  Observations" for a Surveyor.
- **New icons**, written from the badge by `node scripts/gen-icons.mjs` so the icon and the opening screen cannot
  show two Scouts (a test holds the SVG icons to the badge).
- **OZONE is the default look** (`look.ts` `DEFAULT_LOOK`): a palette theme in OZONE's teal with the vest's orange
  and the wordmark's lime, in Round letters. An explorer who never chose a theme moves to it; the **Field Journal
  stays** as a choice, and one stored without letters keeps its Storybook ones. Scout guides in both looks
  (`scoutGuides`), so explorers on the default keep the guide they had.
- **A fourth age tier, Surveyor (13 and up)** (`tiers.ts`, docs/AGE_TIERS.md §10): recorded and chosen like the
  others. Until its own phases are built it works as a Naturalist does, with every map tool, Plain letters, Flat
  buttons and Calm motion to start.
- `docs/AGE_TIERS.md`: the status brought up to date, and the plan for the teen tier, backup and restore.

## 2.20.0 — 2026-11-12

- **Everyday nicknames** (`nicknames.ts`, pure, tested): 51 words people use that are not a species' common name,
  each pointing at the names it stands for. Ladybug and Ladybird (the lady beetles), Bumblebee, Honeybee, Butterfly
  (every butterfly and skipper, by element code IILEP — their own names never say "butterfly"), Dragonfly and
  Damselfly (IIODO, told apart by the damselflies' name endings: Jewelwing, Spreadwing, Dancer, Bluet, Forktail,
  Sprite, Damsel), Lightning Bug, June Bug, Woolly Bear (Isabella Tiger Moth), Daddy Longlegs (the harvestmen and
  the Harvestman Cellar Spider), Sow Bug, Groundhog and Whistle Pig (Woodchuck), Weasel (American Ermine), Bunny,
  Seagull, Red Eft, Garter Snake, Snapper, Minnow (the shiners, chubs and daces), Starfish, Jellyfish, Sea Anemone,
  Sand Flea, Christmas Tree (Balsam Fir), White Birch, Larch and Hackmatack (Tamarack), Dogberry and Rowan (mountain
  ashes), Mayflower (Trailing Arbutus), Fiddlehead (Ostrich Fern), Lily Pad, Lady Slipper, Reindeer Moss (the
  reindeer lichens), Old Man's Beard (*Usnea* and Methuselah's Beard Lichen), the pet and farm words (Kitten, Puppy,
  Hen, Rooster, Lamb, Cattle, Parakeet, Budgerigar) and houseplant names (Mother-in-law's Tongue, Devil's Ivy, Swiss
  Cheese Plant, Flamingo Flower, Succulent). Compiled for Scout from general knowledge.
- A nickname points at a species by name, or at a group by what the list records: a name ending, a genus, or an
  ACCDC element code. It never stands for something it is not: "pill bug" is left out because the list's woodlouse
  (*Porcellio scaber*) does not roll into a ball, while "sow bug" is in.
- **In the search** a nickname counts as a name. A group's nickname names its best-known members first (the
  Seven-spotted Lady Beetle for "ladybug", the Monarch and the familiar butterflies for "butterfly", the Common Green
  Darner for "dragonfly", the Herring Gull for "seagull"), and they come before the rest of the group. A real name
  match is never pushed down by a nickname. Nicknames are typo-matched too ("lady bug").
- **The result says which nickname found it** ("Also called Ladybug", `species.nicknameFound`, `.species-aka`), so a
  list of lady beetles is not a puzzle; a result found by its own name says nothing more.

## 2.19.0 — 2026-11-12

- **Misspelt names are found** (`typos.ts`, pure, tested), in the name search (`searchSpecies`) and the kind-of-place
  search (`searchHabitats`). A departure from Field Mapper, whose species search matches exact substrings only:
  Scout's explorers are still learning to spell. A typo is a letter added, left out, changed, or two neighbours
  swapped (optimal string alignment distance), counted after spelling by sound — "ph" is "f", "ck" is "k", a doubled
  letter is one — so "elefant" is Elephant, "racoon" Raccoon, "squirel" Squirrel. The typed words are matched
  against the start of any word of a name, and only as far as they were typed, so "prinsess" finds Pink Princess
  Philodendron and "thai constelation" the Thai Constellation Monstera. The scientific name counts too ("monstera
  delicosa").
- **How much is forgiven:** no typos under 4 letters (cat, bat and rat are different words), 1 up to 7 letters, 2
  from 8. A word is tried only when it starts with the search's first letter, or the first two swapped.
- **When and where they show:** only when the exact matches are fewer than 10 (`TYPO_WHEN_FEWER`), so a search that
  already works is unchanged. A name of the find's own kind one typo away comes after that kind's exact matches and
  before other kinds' ("robbin" on a Bird find is American Robin, then Robbins' Pondweed); other kinds' typo matches
  come last.
- **Speed:** each name is folded and prepared once and kept (`species.folded`, a WeakMap), so a search over the
  6,500-odd names costs about 4 ms a keystroke in Node on the build machine.
- Not covered: a different word for the same thing ("ladybug" for Seven-spotted Lady Beetle) is not a typo, and is
  not found.

## 2.18.0 — 2026-11-08

- **Begonias** (`houseplants.ts` `VARIETIES`): 16 more names beside Rex Begonia and Polka Dot Begonia, so the list is
  153. Species: Ferox (*Begonia ferox*), Iron Cross (*B. masoniana*), Eyelash (*B. bowerae*), Peacock (*B. pavonina*),
  Listada (*B. listada*), Palm-leaf (*B. luxurians*); hybrids: Beefsteak (*B. × erythrophylla*), Tuberous
  (*B. × tuberhybrida*); cultivars: Escargot, Fireworks, Gryphon, Marmaduke; groups of hybrids sold under one name,
  with the genus alone: Angel Wing, Wax, Dragon Wing. Strawberry Begonia is in too, and its scientific name says what
  it is: a saxifrage (*Saxifraga stolonifera*), not a begonia. Compiled for Scout from general knowledge, as the rest.
- `test/builtIns.test.ts`: a scientific name may be a hybrid (`×`); the begonias are found by "begonia" and by their
  own names.

## 2.17.0 — 2026-11-08

- **Named houseplant varieties** (`houseplants.ts` `VARIETIES`): 53 cultivars and close kin sold under their own
  names, so the list is 137. Monstera (Thai Constellation, Albo, Swiss Cheese Vine, Mini Monstera), pothos (Golden,
  Marble Queen, Neon, Manjula, Pearls and Jade, Cebu Blue), philodendron (Pink Princess, Brasil, Micans, Lemon Lime,
  Birkin, Prince of Orange), snake plant (Laurentii, Bird's Nest, Moonshine, Cylindrical), spider plant, peace lily,
  ZZ, rubber plant and fiddle-leaf fig, prayer plants and calatheas, hoyas, string plants, peperomias, begonia,
  Chinese evergreen, dumb cane, corn plant, elephant ears, succulents, Thanksgiving cactus and ferns.
- Each is named variety first, plant second ("Marble Queen Pothos"), so typing either word finds it. Its scientific
  name is its parent's with the variety in quotes where that is a registered cultivar name ("Monstera deliciosa 'Thai
  Constellation'"); a trade name that is not the cultivar name (Raven ZZ Plant) has the species alone; four whose
  classification is unsettled (Rattlesnake Plant, Peacock Plant, Medallion Calathea, String of Dolphins) have none.
  Compiled for Scout from general knowledge, as the rest of the list. They come after the plants, so the 24 big buttons
  are unchanged and the varieties are under ➕ More or found by typing.
- **Equal matches list the shorter name first** (`searchSpecies`), then A to Z, so a plant comes before its varieties:
  "spider" is Spider Plant, then Bonnie Spider Plant and Variegated Spider Plant.
- `test/builtIns.test.ts`: scientific names may carry `var.` and a quoted cultivar; names up to 30 letters (a chip
  wraps its words; checked at 320 px with the biggest words); varieties are found by variety or plant, the plant first.

## 2.16.0 — 2026-11-07

- **Lobster can be named.** The Nova Scotia list (ACCDC through Field Mapper) carries almost no sea animals — the only
  one was the Atlantic Mud-piddock — so "lobster" found nothing but the Lobster Mushroom. `seaLife.ts` adds 21 sea
  and shore animals: American Lobster, four crabs, a barnacle, the beach hopper, seven shelled animals (mussel, clam, scallop,
  oyster, periwinkle, whelk, moon snail), the sea star, urchin, sand dollar and sea cucumber, two jellyfish and an
  anemone. A scientific name is given only where the name is one species; European Green Crab and Common Periwinkle
  carry `x` (brought from Europe).
- **🦀 Sea animal, a new kind** (`sea`, in the Animal group between Fish and Snail or slug, `refines: 'animal'`, so
  it counts wherever an animal counts; short word "Sea"; hint "Crabs, shells, sea stars"). Its lines say to put
  animals back gently, that some jellyfish sting even on the beach, and to stay with a grown-up near water. A sea
  animal's kind comes from its record (`Species.k`), not its taxon, so a lobster is never offered as "a kind of bug"
  (`kindForSpecies`); picked for an Animal find it asks "Make this find Sea animal?". `CATEGORY_TAXA.sea` is
  Crustacean, Mollusc, Echinoderm and Cnidarian; `TAXON_KIND` gains Echinoderm and Cnidarian → sea.
- **Houseplants have names** (`houseplants.ts`): 84, commonest first, with a scientific name where it is certain, a
  genus where the name covers many plants (Peace Lily is Spathiphyllum), and none where the plant has moved between
  genera (African Violet, Calathea, Dragon Tree, Umbrella Plant). English Ivy stays the province's list's entry. The
  🪴 Houseplant kind now has its name step (`CATEGORY_TAXA.houseplant = ['Houseplant']`, `TAXON_KIND` Houseplant →
  houseplant): 24 big buttons and ➕ More for the rest, and typing finds any of them by name or scientific name.
- **Both lists were compiled for Scout from general knowledge**, not taken from a published list: the sources a list
  would be checked against (Wikipedia, RHS, Kew) could not be reached from the build environment. The grown-up corner
  and the export's README say so.
- **Scout's own names are one mechanism** (`builtIns.ts` → `BUILT_IN`, merged after the lists by `speciesStore`):
  `Species.o` names the set (`sea` · `home` · `away` · `pet`), and `species.SET_WORDS` how each is said (its tab, the
  emoji a name without one gets, the words beside a search result, its name in the grown-up corner, and how many big
  buttons before ➕ More). The name step's tabs cover every set whose names fit the find's kind — by taxon, or by a
  kind that is this one or a kind of it — so "Just an animal" has 🌲 Wild here · 🌊 Sea & shore · 🌍 Far away ·
  🐶 Pets & farm, "Just a plant" has 🌲 Wild here · 🪴 Houseplants, and a kind with only one set (Sea animal,
  Houseplant) shows its buttons with no tabs. `farAnimals.FAR_WORDS` went into `SET_WORDS`.
- Search ranks Scout's own names with the commonest species (`rankWeight`), so "lobster" lists American Lobster
  before Lobster Mushroom for an Animal find; for a Mushroom find the mushroom stays first.
- `test/builtIns.test.ts` replaces `test/farAnimals.test.ts` and covers every set: unique names, none on `ns.json`,
  a kind for each that can name it, no rank or status, scientific names shaped as a genus or a species.

## 2.15.0 — 2026-11-07

- **Animals that are not wild in Nova Scotia can be named** (`farAnimals.ts`, pure, tested). Ninety animals by their
  everyday names, not species: 60 wild somewhere else (Kangaroo, Elephant, Penguin, Crocodile, Axolotl, Clownfish,
  Tarantula…) and 30 pets and farm animals (Dog, Cat, Horse, Cow, Chicken, Budgie, Bearded Dragon, Guppy…). They are
  merged after the province's list and any imported list (`speciesStore.loadSpecies`), so search finds them under any
  kind and the usual question offers to change the kind (a Penguin picked for an Animal find asks to make it a Bird).
  Each carries `o` (`away` or `pet`), an emoji where one exists (`e`), `x: true`, and no scientific name, rank or
  status, so none is ever rare. None shares a name with `ns.json`, whose introduced animals (House Sparrow, Feral Cat,
  Red-eared Slider, Goldfish) stay the list's; animals whose wild range includes Nova Scotia or its waters (seals,
  whales, sharks, sea turtles) and those once wild here (wolf, caribou, cougar, walrus) are left out of "far away".
- **The species step has tabs** for an animal kind that has any of them: 🌲 Wild here (the familiar buttons, as
  before) · 🌍 Far away · 🐶 Pets & farm, each animal a chip with its picture (a 🐾 where no emoji draws it). A find
  already named as one opens on its tab. "Other" gets no tabs (it names anything: too many), and search still reaches
  them. A search result for one says "From far away" or "Pet or farm animal" in place of its taxon.
- **The very name typed comes first within the find's kind** (`searchSpecies`): "cat" lists Cat before Feral Cat,
  and "dog" lists Dog before Spreading Dogbane under "Other". It never jumps the find's own kind: a Shelf find typing
  "turkey" on the way to Turkey Tail still sees the mushroom first.
- The species count on the step and in the grown-up corner counts list species only, and the grown-up corner lists
  the built-in animals as their own list; the export's README names them as a source of species names.

## 2.14.0 — 2026-11-07

- **Bigger buttons on "What does it look like?"** The colours are 72 px circles with 13 px words (they were 50 px
  with 10 px words, `colour-grid roomy`), and size and count are tiles, a 38 px picture over 18 px words, at least
  92 px tall (`tile-choices`; they were 44 px chips). The rule that kept them chips in every look now keeps the
  other small chips (My buttons) as they were. Nothing runs past its box at 320 px with the biggest words.
- **🪴 Houseplant, a kind of plant** (`houseplant`, `refines: 'plant'`, short word "Indoor"), between Grass and
  "Just a plant" in "What kind of plant?". It counts wherever a plant counts (badges, challenges, hunts), and its
  cheer and facts say never to taste a houseplant. It has no name search yet: Scout's species list is Nova Scotia's
  wild species, and a list of houseplant names needs a source this build could not reach, so a houseplant goes from
  its kind straight to "What does it look like?"; its own name can be given on the save screen.

## 2.13.0 — 2026-11-04

- **A guided tour** (`tourSteps.ts`, pure and tested; `tour.ts`, the runner), Field Mapper's tour ported: the steps
  as data with a `rev` each, a spotlight that dims the rest, a card beside the target (a sheet on a phone), Back /
  Next / Skip, keys, every word through `textContent`. Scout's departure: each step has a SPEAKER — the explorer's
  guide shows the map (I found something!, holding the map, Me, the map buttons, Photo, Path) and each of the crew
  explains their own part: Acorn the sticker book, Hoot the facts, Maple the badges, Bandit the challenges, Fern the
  hunts, Bramble staying safe and the 🔒. Read aloud in the speaker's voice when reading aloud is on, with 🔊 on the
  card. It starts by itself for an explorer who has not had it (the first explorer straight after the welcome, a new
  explorer when they first start exploring, and every explorer once after this update), waiting while a screen, a
  question or a toast is up; ❓ How to use ▸ 🧭 Take the tour runs it all again from anywhere, the opening screen
  included. What each explorer has seen is kept per explorer (`localStorage` `scout.tour.<id>`), so a later release
  that bumps a step's `rev` shows only that step ("Some things are new!"). A map button the explorer took off the map
  is skipped (and stays unseen); a crew member's part is explained anyway, centred.
- **"Scout could not start" and "check there is space", fixed.** WebKit can drop a page's database connection while
  the app is asleep (WebKit bugs 197050, 235579, 273827); Scout kept the dead connection, and a failed open, for the
  life of the page, so every read and save failed until a reload. Now a connection that fails to open, is ended by
  the browser, or fails mid-request is forgotten and opened again, and the request runs again (`dbRetry.ts`, tested:
  twice more, after 250 ms and 1 s; only for a lost connection — UnknownError, InvalidStateError, AbortError — never
  for a real failure). A save that touches two stores is all-or-nothing (`writeAll` aborts on a thrown step), so a
  find is never left saved without its pictures. A failed save blames space only when the device IS full
  (QuotaExceededError); otherwise it says "Tap Save to try again", with the find still on screen. Once Scout is up,
  an extra that fails (today's trail) no longer puts "could not start" over a working app, and that screen, when it
  does show, says to close and reopen Scout rather than addressing whoever published the page.
- **Hunts.** ✨ Save now with a hunt on ticks what the find plainly counts for, and goes to the save screen first when
  the explorer could still tick something only they can say ("something soft"), so a fast find can count for a hunt
  (2.12 saved straight away and never credited one). On the save screen each item is judged against the find
  (`hunts.itemFit`, tested): ticked for them when it meets the rule; tickable when it has no rule; tickable when the
  find would meet it with something not described — ticking "Something red" for a squirrel with no colours adds red
  to the find, and unticking takes it back; and greyed, last, when it cannot count (another kind, or a size or count
  described otherwise): a tap says "That one needs a bug, so this find does not count for it." 2.12 credited a red
  squirrel for "A bug". A found item says "Found it!" on green with its tick on the picture's corner, instead of
  struck through, and long words wrap inside the box (the tick ran past it); tapping an item still to find starts
  "I found something!".
- **Today's challenges do something when tapped**: an open one starts "I found something!", a done one says which
  find did it and opens it. In 2.12 a tap only read the words aloud, which with reading aloud off (the default) was
  nothing. The challenges tick themselves when a fitting find is saved; a brown, huge tree completed "Find a tree"
  and "Find something brown" in Chromium both saved new and changed afterwards, so the 0/3 reported is most likely
  the failed saves above.
- **The tick check counts the 10 places on you** ("3 of 10 places on you checked, and your pet"), with the pet under
  its own heading, "Did a pet come along? Check them too." 2.12 said "0 of 10" over 11 boxes.
- **Where I was standing gives up.** With no position yet the Where step looks for 15 s, then says why ("Ask a
  grown-up to let this app use your location." or "I cannot find where you are yet…") with a tap to look again;
  2.12 said "Looking for where you are…" for as long as the screen was open. A late position no longer moves a find
  to GPS when the explorer chose another place meanwhile.
- **One location banner.** The map's note under the top bar is the one place that says the explorer cannot be found
  (`App.locationNote`); 📍 Me no longer adds a toast saying much the same just below it, and toasts show one at a
  time. The GPS error text no longer says "Looking for where you are…" after the search has stopped.

## 2.12.0 — 2026-10-31

- **The two buttons beside "I found something!" are the explorer's choice** (`Profile.bar`, left then right;
  `railTools.barFor`, tested). Absent a choice they are 📖 My Finds on the left and 📷 Photo on the right. Any map
  button can go there, and My Finds and Badges are now map buttons like the rest (`TOOLS` rows `finds`, `badges`), so
  either can go on the rail too. A button is in one place or the other, never both: the rail is the explorer's list
  less the bar's two (`railFor`).
- **Putting a button in the bar swaps out the one there** (`placeInBar`, tested): it takes the new one's spot on the
  rail, or the other side of the bar, or the end of the rail when the new one was in neither, so no button is lost.
  🔧 My buttons shows the bar as it looks on the map: tap a side, then the button to put there.
- **🏅 Badges moved to the rail in 📷 Photo's place**, in every tier's default (`TIER_TOOLS`). A rail an explorer chose
  before 2.12 (`Profile.tools`) is read with the same swap (`railFromOld`: Badges where Photo was, else at the end), so
  nothing that was on their screen leaves it; their next change in My buttons saves it the new way (`Profile.rail`) and
  drops the old field. "Back to the … buttons" resets the rail and the bar.
- **One element per button, moved between the two places** (`App.paintRail`, `seatTool`): it takes the bar's look in
  the bar and the round look on the rail, and whatever lights it (following, recording, a tool open) lights it in
  either. My Finds says "Finds" on the narrow rail. 👣 Path in the bar while the grown-ups have it off keeps its place
  empty, so "I found something!" stays in the middle.
- **The bar fits a 320 px phone with the biggest words and Chunky letters.** Zoomed 1.1, its right-hand button ran
  off the screen (Badges did in 2.11): below 380 px the bar's gaps, side padding and the buttons' least width give way,
  since "something!" cannot break. My buttons' copy of the bar shows the pill's ✨ alone on a phone.

## 2.11.0 — 2026-10-29

- **A rare find gets the crew's party** (`rarity.ts`, tested). A species picked from the list counts as rare when it is a
  species of conservation interest by Field Mapper's own rule (`inventorySurvey.isSoCI`, ported unchanged: an S-rank of
  S3 or rarer by the first part of the rank — S1, S2, S3, S3S4, S2?B, S1B,S4N — or a listing under the province's
  Endangered Species Act) or is listed under Canada's Species at Risk Act (endangered, threatened, special concern,
  extirpated). 1180 of the 6362 species in the Nova Scotia list qualify. The celebration then: a gold ring round the
  sticker; Fern, Maple, Bandit and Acorn hopping under "🌟 You found a rare species!" (less the explorer's guide if it is
  one of them); Hoot saying why it is rare in place of the usual fact; Bramble's "Leave it just as you found it, and tell
  a grown-up about it."; a second burst of confetti and a longer fanfare (`sounds.rare`); six seconds more before it
  goes back to the map. A calm look keeps it still.
- **The words come from the lists and claim nothing more** (`rareLines`): how rare by the rarest digit ("One of the
  rarest living things in Nova Scotia" · "Rare in Nova Scotia: only a few places have it" · "Uncommon in Nova Scotia: not
  many places have it"), the season when only one is rare ("Very few of these breed in Nova Scotia" for S1B,S4N), and
  "Nova Scotia's list of species at risk says it is vulnerable" / "Canada's list of species at risk says it is of
  special concern". No "protected by law": what a listing protects depends on the species and the land. A list a
  grown-up imported says "this province".
- **The statuses ride on the find** (`SpeciesPick.status`: rank, provincial and SARA status, and the province), kept by
  value when the species is picked, as Field Mapper keeps a species record on an observation. Finds named before 2.11
  carry none and are not marked. The species step's chosen card says "🌟 A rare one!", and the find's page gives the
  first reason.
- **The species list carries the two statuses**: `scripts/import-fieldmapper-species.mjs` now writes `p` (Field Mapper's
  `sprot`, the provincial Act) and `f` (`nprotSar`, SARA) beside the rank; `public/species/ns.json` regenerated from the
  same Field Mapper commit, with the same 6362 species. An imported Field Mapper list keeps them too
  (`parseFieldMapperList`). The loaded list knows its province (`Species.w`, set on load from the file's region).

## 2.10.0 — 2026-10-29

- **Favourites are each explorer's own** (`favourites.ts`, tested; `Profile.favourites`, find ids, absent = none): any
  find on the device can be a favourite, another explorer's too — ❤️ Favourite is now on the look-only page of
  someone else's find. A find's old `favourite` flag is moved once, at launch, onto its finder's list
  (`migrateFavourites`; a find from before profiles goes to the explorer exploring) and the flag is removed. The find
  page says who loves it ("❤️ Loved by", with their pictures); the sticker book's ❤️ shows the active explorer's
  favourites within whose finds are shown; **profile cards** ("Who's exploring?") show each explorer's ❤️ count and the
  last four finds they loved (`favouriteFinds`). The export's `favourite` column is `loved_by` (explorer names).
  `pictureOf` moved to `findPicture.ts` so the book and the cards draw a find alike.
- **Everyone's finds is on by default** (`Profile.mapEveryone`: absent now = shown, `false` = just theirs). An explorer
  who turned it off keeps it off.
- **"Not sure" left the first screen of "What is it?"**: 🧩 Other ("Something else or not sure") covers it, and it left
  the quick-find choices too. Finds saved as a mystery stay one (their book shelf is now called Mystery, and an edit
  lights Other). Bandit's "Find a mystery" challenge asks for an Other instead (an old mystery still counts). The lichen
  group's own kind is "Just a lichen" (it said "Not sure").
- **🤷 Not sure beside the species name box**: one tap goes on without a name. It replaces "I don't know yet" at the foot
  of the step.
- **Habitats ask "What kind of place?" instead of a species** (`habitats.ts`, tested; `Find.habitat`, `{ name, own? }`,
  absent = not said): every kind in the Habitat group — water too, whose species step (what lives in it) is gone; a fish
  or a frog is an animal find. The step mirrors the species step: the explorer's own words in the box, the places of
  Nova Scotia for that kind as picks, each with a line that tells it apart (Softwood forest · Hardwood forest ·
  Mixedwood forest · Bog · Fen · Marsh · Swamp · Salt marsh · Barrens · Blueberry field · Mudflat · Puffy clouds…, 63 in
  all), and a search over every kind of place by name or line ("cumulus" finds Puffy clouds). Picking one of another kind
  asks to change the find's kind ("Salt marsh is a kind of wetland. Make this find Wetland?"); everyday places
  (backyard, schoolyard, park) never ask. Water, wetland and beach finds carry Ranger Bramble's water safety line. The
  kind of place names the find (`findName`: name › species › place › kind), shows on its page with its line, is a row
  of Change it, and is exported (`habitat`, `habitat_own_name`).

## 2.9.0 — 2026-10-29

- **"On each pin"** (🗺️ Map card; `Settings.pinShow`, device-wide, a part absent = shown, `pinFace.pinParts`): three
  switches — 🖼️ Picture (the first photo or drawing), 🌿 Kind, 👫 Who found it (with more than one explorer; it shows
  while Everyone's finds is on). Each part switched on appears ONCE (`pinFace.pinLayout`, tested): the pin holds the
  first of picture › kind › finder that it has, and the rest stand as small badges. Nothing switched on leaves a plain
  pin in its kind's colour.
- **The badges stand in one column down the pin's right side.** In 2.8 a pin with a photo carried its kind in the top
  right and its finder in the top left, which read as a pair of ears. A finder no longer takes a corner of its own.

## 2.8.0 — 2026-10-29

- **Who found what, on the map**: while Everyone's finds is on, EVERY pin wears its finder's map picture, the
  explorer's own too (they were bare, so only the others' were marked); each pin's label says who found it. The
  explorer's own still sit on top.
- **"Whose finds?" in My Finds** (`openBook`), with more than one explorer on the device: 👫 Everyone, then each
  explorer (their picture, name and count), the one exploring first. It opens on the explorer's own finds, or on
  everyone's while the map shows everyone's. The kind chips and favourites filter within it. A sticker shows who found
  it whenever the book shows more than one explorer's finds (or someone else's), and another explorer's opens to look
  at, as from the map: no favourite, change or delete. Badges, hunts and Acorn's sticker count stay the explorer's own.
- `findModel.observerOf` (a find from before profiles counts as whoever is exploring) and `bookFinds` (tested) decide
  whose a find is, for the map and the book alike.

## 2.7.0 — 2026-10-29

- **Any species from any kind** (`species.searchSpecies`): the search reaches the whole list, not only the taxa of the
  find's kind. Within names starting with the words typed, the find's own kind comes first; each result says what kind
  it is (its emoji and taxon). **Picking one from another kind asks** (`speciesKind.kindToOffer`, Y/N): "Turkey Tail is a
  kind of shelf mushroom. Make this find Shelf mushroom?" Yes changes the kind (a track's clue is dropped, and that one
  asks with the safe answer first); No keeps both as they are. A mystery or "Other" that gets a name is asked too. The
  kind offered is the most particular one whose familiar species list names it (Red Maple → tree, Turkey Tail → shelf,
  Map Lichen → crusty), else the kind of its taxon (`TAXON_KIND`; a taxon not in it — an imported list's "Other" —
  asks nothing). Habitats, rock and sky still have no species step.
- **🧩 Other** (`other`), a top-level choice beside ❓ Not sure: something that is not a plant, an animal, a mushroom, a
  lichen or a place. It has a species step that searches everything, a shelf of its own in the sticker book, and is
  not in a group or in "One of Everything".
- **Three sizes of pins** (🗺️ Map ▸ Size of pins: Small · Medium · Big; `Settings.pinSize`, device-wide, absent =
  medium): finds' pins (34 / 46 / 62 px) and photo spots (42 / 56 / 74 px), every measure of both drawn from two CSS
  variables (`--pin`, `--spot`) set by `html[data-pin-size]`.
- **"Another shape" has a drawing: a coral fungus** (`kindArt` `coral`), with the hint "Coral, jelly or cups", so it
  no longer looks like Cap and stem. It is the `mushroom` kind's picture everywhere, so mushroom finds saved as plain
  "Mushroom" before 2.5 (and by a Sprout, who picks only the group) show the coral too.
- **Quick finds are the top of "What is it?" only** (`QUICK_CHOICES`: the five groups, Other and Not sure), saved as
  that and refined later with Change it. A pick stored before (Bird, Bug…) folds to its group (Animal), and the most-found
  choices count finds by group.

## 2.6.0 — 2026-10-29

- **Everyone's finds** (👫, the 🗺️ Map card): the map shows the finds of every explorer on THIS device, not just the
  one exploring. Shown only where there is more than one explorer; per explorer (`Profile.mapEveryone`, absent = just
  theirs), so each child chooses. Nothing leaves the device: these are profiles sharing one tablet, and no account,
  server or upload is involved. Seeing finds from other phones or tablets would need accounts and a server, which Scout's
  privacy rule does not allow; it was considered and left out.
- Another explorer's pin wears their map picture on its top-left and sits under the explorer's own pins; its label says
  who found it. Tapping it opens the find to LOOK at (`openFind`'s `owner`): "Found by Elliott" with the same picture,
  the pictures, facts and Show on map — no Favourite, no Change it, no Throw away.
- Badges, challenges, hunts, the sticker book and the export still count and hold only the explorer's own finds.
- The split is `findModel.mapFinds` (tested): a find saved before explorers had profiles counts as whoever is exploring,
  as it does everywhere else, so it is never shown as someone else's.

## 2.5.1 — 2026-10-29

- **A find is called by what it is** (`categories.findName`): its own name, else its species (picked from the list or
  the explorer's own words), else its kind — on the sticker-book stickers, the find's page title, a photo's alt text and
  the map pin's label. The kind's picture already sits beside it, so the sticker no longer repeats "Plant" under a 🌿.
- A sticker's name takes up to three lines before it gives way with …, for long species names ("Eastern Red-backed
  Salamander").

## 2.5.0 — 2026-10-29

- **"What is it?" is two steps: a GROUP, then a KIND** (`categories.GROUPS`): 🌿 Plant · 🐾 Animal · 🍄 Mushroom ·
  Lichen · 🏞️ Habitat, plus ❓ Not sure (the mystery). Each group opens its kinds, then the species screen:
  - Plant: tree, shrub, flower, fern, moss, grass, "just a plant";
  - Animal: bird, mammal, bug, frog or salamander, snake or turtle, fish, snail or slug, tracks & scat, "just an animal";
  - Mushroom (a SHAPE step): cap and stem, shelf, puffball, "another shape";
  - Lichen (a shape step): crusty, leafy, bushy, "not sure";
  - Habitat (places, and rock, water and sky): forest, meadow, wetland, water, beach, rock, sky, "another place".
  A short hint under a kind helps a child choose ("Flat like paint"). Going back to the step opens the group of the kind
  already picked; ⬅️ in the header and "Not a lichen?" go back to the groups. **A Sprout picks the group and stops
  there** (its own kind, e.g. `lichen`): three screens, as before.
- **The twelve kinds keep their ids and meaning**; each new kind names the older kind it is a kind of (`refines`: a fern
  is a `plant`, a shelf a `mushroom`, a mammal an `animal`) and everything that counts kinds asks `isKind`, so badges,
  daily challenges and hunt items written for the older kind still tick. No find is changed or migrated. A tree and a
  bird still do not count as "a plant" or "an animal", as before. "One of Everything" is unchanged.
- **Drawings for kinds no emoji says** (`kindArt.ts`, in the crew's sticker style): lichen, crusty, leafy and bushy
  lichens, moss, a shelf mushroom, a puffball and a wetland — on the choice buttons, map pins, stickers, the find page,
  quick-find chips and the My buttons picker (`kindIcon.ts`, sized in em so they stand where an emoji would).
- **Species narrowed by kind** (`CATEGORY_TAXA`): a fern searches ferns, moss mosses and liverworts, a snail molluscs, a
  shelf fungi, a crusty lichen lichens. Lichens left the plant search (they have their own group); molluscs left the bug
  search (snails and slugs have their own kind). Water now also searches birds and reptiles, which its own quick picks
  (ducks, turtles) already were. Familiar species for every new kind, each held by a test to be in its kind's taxa.
- **Two badges**: Lichen Looker (3 lichens) and Habitat Explorer (3 different kinds of place: forest, meadow, wetland,
  water, beach, or another place). **Two daily challenges** (find a lichen, find a fern): the pool is longer, so the
  challenges shown on the day of the update may change once. **Hunt items** for a lichen and a fern; the Forest Hunt has
  them (a hunt already started keeps its own list).
- The sticker book's chips are the groups. A find's page, sticker and pin name a kind in full ("Shelf mushroom",
  "Bushy lichen"); "You found…" reads "some water", "the sky" rather than "a water". The export has a `group` column.
- Fixed: the step dots in the find screens could push the ➡️ button off a 320 px screen; they now shrink to fit.

## 2.4.3 — 2026-10-29

- **Photo spots are Field Mapper's photo-point symbol** (`MapManager.drawPhotoPointIcon`, ported to `MapView.spotIcon`):
  an orange observer dot with a white edge, under a 70° view wedge at 75% with a white edge, pointing the way the camera
  looked — one fixed size like Field Mapper's `icon-size` (56 px here for a child's finger; Field Mapper's is about 27),
  with a small camera in the dot, kept upright while the wedge turns. **No photo on the map**: the round photo badge of
  2.4.2 read as one more find, and a find is a pin with its picture. The picture is on the spot's page.
- The zoom scaling of 2.4.1–2.4.2 is gone with it (`spotScale`, `beamOpacity`): a symbol the size of a find pin needs
  none, as in Field Mapper.
- While a spot is being saved its preview sits above the explorer's marker, so the wedge can be seen turning.

## 2.4.2 — 2026-10-29

- **Photo spots redrawn as ONE icon** (`MapView.spotIcon`): a round photo badge centred on the spot (white ring, orange
  edge, a small camera mark — our own `camera` icon, not the emoji), over a BEAM that is strongest at the badge and
  fades to nothing. It was a teardrop pin standing above the point beside a flat see-through wedge from its tip: two
  markers that scaled two different ways (the wedge halved per zoom level, the pin eased linearly), and the wedge turned
  to mud over satellite imagery. Now one marker scales as one piece (`photoSpots.spotScale`: full from zoom 18, 0.65 at
  zoom 14 and out), and the beam fades out between zoom 16 and 15 (`beamOpacity`), leaving the badge alone zoomed far
  out. The beam turns with `--brg` less the map's own bearing (`--map-brg`), so it stays true if the map is turned.
- **The explorer's marker lets taps through** (`.me-marker { pointer-events: none }`), so a spot or a find saved right
  where they stand still opens.
- A spot with no picture shows the camera in the badge; one with no known way has no beam.

## 2.4.1 — 2026-10-28

- **Photo spots scale with the map.** The wedge was drawn at one screen size at every zoom, so zoomed out it covered
  the places it pointed at. It now shrinks with the ground below zoom 18, as Field Mapper's metre-sized cone does
  (`photoSpots.wedgeScale`: half the size per zoom level out), stops growing at zoom 18 so it stays readable zoomed in,
  and is not drawn below an eighth of its size (about zoom 15). The pin eases from full size at zoom 18 to 0.6 at
  zoom 14 (`spotPinScale`). Both are CSS variables (`--spot-scale`, `--spot-pin-scale`) set on the map on every zoom.
- The full-size wedge is a little longer (140 px), so at the everyday zoom (17) one pointing north still shows past
  its pin. Saving a spot zooms to 18, where its wedge is full size.

## 2.4.0 — 2026-10-28

**Photo spots**, ported from Fraxinus Field Mapper's photo points (`PhotoPointData`, `PhotoCapturePanel`, the view cone
of `MapManager.buildPhotoPointCone`).

- **📷 Photo** on the map rail (in every tier's default buttons; an explorer who chose their own adds it in 🔧 My
  buttons) opens a card at the foot of the map. Its tap starts the compass (iOS asks permission only from a tap), so
  the facing arrow shows the way while the explorer aims. **📷 Take the picture** opens the camera and reads, at that
  tap, the compass heading and the steadied fix (`steadyNow`, as a quick find).
- After the picture: **which way were you looking?** — eight arrows and a **?**, the compass's arrow lit. A bearing is
  stored in whole degrees with `facingBy` `compass` or `chosen`; **?** keeps it blank (Field Mapper's bearing is a
  required number; here an unknown way draws no wedge rather than one pointing north). A name, and the place: where
  the explorer stands, or a spot tapped on the map. A photo's own EXIF location is never read.
- **On the map**: a round pin with the newest picture, over an orange wedge pointing the way (Field Mapper's colour and
  white edge), at screen size rather than 15 m of ground, so it reads at every zoom. The wedge is tappable too.
- **The spot page**: the picture, the date and way, every picture taken here in a strip, a name, 🔁 **Take it again**
  (the card shows last time's picture, the way to look and how far away the spot is; the new picture joins the spot
  without moving it), 🗺️ On the map, and deleting a picture or the spot (a grown-up asked in "On my own" mode).
  Exact coordinates only in Together mode.
- **My photo spots**: a list, from the card's 📋 and from My Finds.
- **Storage**: `DB_VERSION` 6 adds `photoSpots` (light: the shots and a thumbnail) and `spotMedia` (the pictures, as
  bytes), split as a find's are; both belong to a profile and go with it.
- **Badges**: 🖼️ Photo Spotter (3 photo spots) and 🔁 Then and Now (a spot taken again on another day).
- **Export**: `photo-spots.geojson` (a point per spot with its bearing, and Field Mapper's 15 m, 50° view wedge where
  the way is known; rough places round both) and every picture under `photo-spots/`.
- Deleting everything in the grown-up corner now also forgets the drawings on screen (they were cleared from the
  database but stayed drawn until a reload).

## 2.3.1 — 2026-10-28

- MapLibre's worker is emitted as `.js` (`vite.config.ts` `assetFileNames`), not `.mjs`: a module worker is refused
  unless served as JavaScript, and not every host types `.mjs` so. The precache pattern is back to `.js`.

## 2.3.0 — 2026-10-28

A safety pass, from a review of privacy, security, kid-friendliness and layout.

- **Reading aloud never sends words over the internet by itself** (`voiceRank.onDevice` / `isCloudVoice`): only
  device voices are ranked and cast ("online" left the natural-voice bonus). Edge had been picking "Microsoft …
  Online (Natural)" and Chrome "Google US English", which send every word read (the explorer's name among them)
  to Microsoft or Google. A grown-up can still pick a cloud voice: it is listed last, marked ☁️, and asked about;
  `Settings.voiceCloudOk` records the yes, and a cloud voice picked before this is not used until confirmed.
- **MapLibre 6.16** (critical advisory GHSA-jrc7-96c5-q579 in ≤ 6.4.0, an HTML-sanitizer bypass reachable through
  map attribution). v6 has no default export and finds its worker beside its own file, so `mapView.ts` hands it the
  worker Vite emits (`setWorkerUrl`), and `.mjs` joins the precache.
- **Content-Security-Policy and no referrer** in `index.html`: Scout, OpenFreeMap and Esri imagery, nothing else;
  scripts from Scout alone. The boot fallback left the page for `public/boot.js`, built with `textContent` (the
  reason it shows can carry an error message).
- **The gate**: a new sum after every wrong answer, and three misses in a row pause it for a minute, kept across a
  reload (`gate.afterMiss` / `readLock`, tested).
- **Removing a saved photo, drawing or voice note asks a grown-up in "On my own" mode** (it was possible through
  ✏️ Change it with no gate); a voice note is always asked about.
- **Yes / no questions put the safe answer first** (`askYesNo`, `kind` `'danger'` by default; the losing answer
  is second, quieter, in the new `--danger` token). Only the tick-check question is `'go'`.
- **Export** says what the file holds and offers **rough places** (on by default): finds and drawings rounded to
  about 100 m (`exportData.roughPlace`), recorded paths left out, the README saying which (tested).
- **Read aloud is asked in the welcome**, on by default for a Sprout (who cannot read yet).
- **Safety words**: water (the Water cheer, the Beach Hunt), plants (no "how does the leaf feel?"; poison ivy), wild
  animals (watch from far away, never touch or feed); "How to use" says them too.
- **Pictures**: the tick-check plate no longer shows a bear and cub (Scout with his clipboard instead); the
  challenges plate's "BREAKING ELLIOTT" poster title is covered with blank paper. Two stray screenshots left the
  repository root. A long press on a picture no longer offers iOS's Share / Save to Photos.
- **Privacy words** say what is true: the map services see the device's address and roughly where the map looks.
- **Layout**: a phone on its side gets the side buttons along the top (only two fitted down the side), a two-column
  opening screen and a scrolling gate; the installed app may turn any way (it was locked to portrait). Small round
  buttons are 48 px and the photo remove button 44 px. A notice over a screen sits at the foot, not over the
  guide's instructions.

## 2.2.0 — 2026-10-28

- **Tap a drawing or a saved path on the map** to open its card (`shapeCard.ts`): what it is, how long or big (in
  metres and kid words), when, a name box (kept as typed), 🔍 see all of it, ✏️ Change it (drawings) and 🗑️ Delete
  (the gate in "On my own" mode, as in the lists). A pale halo shows which one was tapped (`MapView.setPicked`); a
  tap on empty map closes the card. A recorded path can be named but not reshaped: it is where the explorer walked.
- **The pick is Field Mapper's**: `src/geometryHit.ts` is COPIED from Field Mapper's `lib/geometryHit.ts` with its
  test (a line measured to its segments, a tap inside a shape counts, ties to the smaller shape); `mapShapes.ts`
  (pure, tested) builds the pool from what is drawn and allows 22 px (Field Mapper: 14) for a child's finger.
- **✏️ Change it reopens ✏️ Draw on the drawing** (`openDrawTool(..., editing)`): its own dots, shape and colour;
  Save writes it back under the same id; ✖ with changes asks first. The drawing is left off the map while its dots
  are the draft (`App.paintSketches`).
- **Dots can be dragged**, in every drawing and measurement (`MapView.onDraftDrag`, Field Mapper's GeometryEditor
  vertex drag): a press within 24 px of a dot takes the gesture from the map's panning, and the click that ends the
  drag is swallowed.

## 2.1.3 — 2026-10-28

- **Scout's own icons** (`src/icons.ts`): close, back, forward, speaker and the rail's fold caret, drawn as one inked
  line in `currentColor` instead of the emoji font's ✖️ ⬅️ ➡️ 🔊 (which every system draws differently — Windows as
  blue tiles). Used in every sheet's ✖, the find steps' arrows, Next / Back on the welcome and the find steps, the
  small remove buttons, the speech bubbles' speaker and the rail. `test/icons.test.ts` holds them to the ink colour.
- **Desktop layout**: on a wide screen every sheet keeps to one centred 720 px column, its header included (the ✖ and
  arrows sat at the far edges of the window, and a text box, the describe headings and the microphone escaped the
  column). The name chip on the map no longer stretches across the window, and the bottom bar is centred.

## 2.1.2 — 2026-10-28

- **⬅️ and ➡️ at the top of the find steps**, either side of the progress (`paintNav` in `capture.ts`). Forward is
  offered once the step can be left (not before the kind is picked) and not on the save screen; back closes the
  drawing pad or the Where detour. Editing a find has ⬅️ back to its summary. Every "⬅️ Go back" / "⬅️ Back" button
  at the foot of a step is gone.
- **Text boxes in the Field Journal look have an inked edge**, a light page, an inset shadow and a clear ring while
  in use (they were a dashed line on transparent paper).

## 2.1.1 — 2026-10-25

- **The find steps' header is one slim row**: ✖ and the progress (`.sheet.slim-head`). "I found something!" is no
  longer shown on every step (it stays the sheet's accessible name); the guide's bubble says what each step wants.
  Editing a find keeps its "Change my find" title. Every sheet's header is a little thinner (46 px close button).
- **Storybook plates re-cropped from the book pages so Scout's face is in them**: the find steps now use the
  clipboard-by-the-stream page, whole, at the FOOT of the page under the buttons (the thin strip at the top cut his
  head off); the hunts plate is the winter tracking page; the challenges plate has the blue jay and Scout both.
  A plate may set `--plate-ratio` / `--plate-pos` to match its crop.
- **The guide's bubble has no name line in the Field Journal look** ("Field Note · Scout the Survey Squirrel"): it
  comes from his portrait, which says who is speaking. Crew bubbles keep theirs, which carry their job.

## 2.1.0 — 2026-10-25

- **Quick finds are per explorer and off by default** (`Profile.quick`, absent = off). Turned on in 🔧 My buttons,
  with the kinds to show: up to three picked (`pickedKinds` / `toggleQuickKind`), or none picked = the kinds the
  explorer finds most, as before. The device-wide `Settings.quickFinds` switch is retired and no longer read
  (every device had stored `true` from the old default); the grown-up corner says where the switch went.
- **Text stays inside its box**: the quick-find chips gave "Tracks & scat" a fixed share of the screen and let the
  word run past the chip's edge. Chips now share the row, the word shortens with … if it must, and a category can
  carry a short word for small buttons (`Category.short`: "Tracks"). Buttons and cards break a long word onto a new
  line rather than spill it (big text sizes and wide letters). On a phone the chips put the emoji above the word
  and the word steps down a size if it must; the name chip at the top tightens so a short name is never cut.
- "I'll pick" starts from the kinds already showing, so nothing changes until a kind is tapped.

## 2.0.0 — 2026-10-25

- **Opening screen** (`launch.ts`), once per launch (never on coming back from the background): a logo, the guide
  and crew welcoming the explorer by name, who's exploring, 🚀 Start adventure, My finds, Badges, My look,
  My buttons, How to use, the grown-up corner, and What's new with the version.
- **Logos** (`logos.ts`): Field Notes (the storybook label, shown in the Field Journal look), Trail Badge (shown in
  the other looks) and Playful.
- **How to use** (`help.ts`): the finding, the map buttons, badges and hunts, staying safe, and a part for grown-ups.
- **✏️ Draw and 📏 Measure** (`drawTool.ts`, `measure.ts`): tap points on the map for a line or a shape, as Field
  Mapper's MeasurePanel works; length and area in metres and in kid steps, bedrooms, tennis courts and soccer
  fields. Drawings are saved per explorer (IndexedDB `sketches`, `DB_VERSION` 5), listed in My drawings and
  exported as `drawings.geojson`.
- **My buttons** (`railTools.ts`, `buttonsScreen.ts`): each explorer chooses and orders their map buttons;
  absent a choice, their age tier's default (Sprout: Me · Draw · Hunts · Done; Explorer adds Map and Path;
  Naturalist adds Measure).
- **Storybook avatars** (`avatarArt.ts`, `avatars.ts`, `src/assets/avatars/`): eleven portraits from the
  "Scout the Survey Squirrel" pages for the card picture; the map marker can be the same picture or its own
  (`Profile.mapAvatar`).
- **Versions are tracked**: this changelog, `releaseNotes.ts`, and the version on the opening screen and in the
  grown-up corner.

## 1.2.0 — 2026-10-25

- The find flow, shortened: ✨ Save now after the kind; colours, size and count on one screen; Where asked only
  when the GPS cannot answer; voice notes and Save on one screen; the explorer's own words for a species; Sprouts
  get three screens.
- 📸 Quick finds, ported from Field Mapper's Quick Entry bar.
- Several voice notes per find, with a ➕.
- The celebration goes back to the map by itself.
- Reading aloud is off until a grown-up turns it on; a tapped speech bubble is always read.
- Tracking only when 👣 Path is on (the automatic daily trail is off unless a grown-up turns it on); paths break
  at GPS gaps.
- The side rail condensed to labelled buttons; 📍 Me is locate and follow in one; the Map card.
- ✖ closes screens.
- Field Mapper ports: the find photo store, the steadied GPS fix, the service-worker update policy, Follow, the
  wake lock.
- Photos from the library onto a find.

## 1.1.0 — 2026-10-24

- The Field Journal look (the default), with Scout the Survey Squirrel as the guide.
- Mushrooms as their own kind; the facing arrow (compass).
- A voice of their own for every character.
- Pictures stored as bytes, so Safari cannot lose them.
- Press and hold the map to place a find; the folding side rail; the profile photo from the library.

## 1.0.0 — 2026-10-23

- Finds on a map with photos, drawings and a voice note; species names from the ACCDC lists.
- Explorer profiles, any guide, Explorer and Together modes, age tiers.
- Badges, challenges, scavenger hunts, the tick check and the woodland crew.
- Record my path; My look; map styles; editing a find.
