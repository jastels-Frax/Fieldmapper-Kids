# Age tiers: Sprout · Explorer · Naturalist · Surveyor

**Status (3.0.0):** Phase 1 is built. Of Phase 2, the Sprout's three-screen capture and the first species drawings are built; of Phase 3, the measure tool, the field-notes questions and the data sheet (3.2.0); of Phase 5, study plots and their badges (3.3.0). The teen tier, **Surveyor**, is recorded and chosen (§10). Everything else in phases 2–5 is planned. Scout grows with the child: the same app, the same finds, but what it asks,
how it says it and which tools it offers change as they get older — the way a family of nature
magazines moves a reader from pictures to field notes.

## 1. The one rule

**A tier changes what is asked, how it is said and which tools are offered — never what is stored.**
Every tier writes the same `Find`. A child who moves up keeps every sticker, badge, path and trophy, and a
find made as a Sprout opens perfectly well as a Naturalist (its unasked questions are simply blank — blank
is not zero). Moving back down loses nothing either.

## 2. The tiers

| | 🌱 Sprout | 🧭 Explorer | 🔬 Naturalist |
|---|---|---|---|
| Roughly | 4–6, pre-readers | 7–9, early readers | 10–12, confident readers |
| Reading | Everything spoken; words are labels on pictures | Short sentences, read aloud by default | Full sentences; read aloud optional |
| Typing | None | Optional (a name, a search) | Expected (notes, measurements) |
| "I found something!" | 3 taps: picture → what is it (the group only: plant, animal, mushroom, lichen, habitat) → done (place automatic) | Today's flow (a group, then a kind in it) | Today's flow + field-notebook questions |
| Naming species | Big picture buttons for ~20 familiar species, no search | Familiar buttons + search (today) | Search with scientific names, look-alikes, provincial rank explained |
| Place | Automatic GPS; no choice shown | GPS / tap the map / none (today) | Plus accuracy in metres, coordinates, compass bearing |
| Map | Me and my stickers; no style switch | Today's map | Plus measure-a-distance, coordinates readout, study plots |
| Hunts | 3–4 picture items, always auto-ticked | Today's hunts | Longer hunts, counts ("find 5 different birds"), timed surveys |
| Badges | Few, generous, celebrated big | Today's 30 | Science-skill badges (a 10-minute bird count, a monthly visit) |
| Field guide | One spoken line and a picture | Facts, tracks, "where it lives" | ID features, look-alikes, tracks and scat keys, status |
| Safety | Bramble's tick check as a song-like checklist | Today's tick check | Today's plus the grown-up how-to in their own words |
| Default mode | Together (they can still explore on their own) | On my own | On my own |
| Default look | Bigger text, Bubbly, Lively | Today's default | Plain font, Flat buttons |

## 3. Naming: modes vs. tiers

"Explorer" was also the name of a **mode** (a child alone, as opposed to with a grown-up). **The modes are now
called "On my own" and "Together"** (`tiers.MODE_WORDS`). The stored value is unchanged (`mode: 'explorer' |
'together'`), so only the words changed and no data moved.

## 4. Moving up

- **A grown-up sets the tier** on the explorer's card (behind the grown-up gate). The welcome asks for an
  age band to suggest one. **No birthday or age is stored** — only the tier — because a child's age is
  personal data the app does not need.
- **Scout suggests, never forces.** When an explorer shows they're ready (for example, a Sprout with 25
  finds and 6 badges, or an Explorer who has named 15 species), their guide says so and offers a
  "Try Naturalist?" button that a grown-up confirms. Moving back is always one tap for a grown-up.
- **Moving up is a celebration**: a new badge ("Grew a level!"), the guide's congratulations, and the new
  tools introduced one at a time over the next few outings rather than all at once.

## 5. What each tier needs that does not exist yet

**Sprout**
- A capture flow of three screens (`capture.ts` takes its step list from the tier instead of building it).
- Picture buttons for familiar species. Needs drawings or photos we are allowed to ship — the crew's art
  style could be extended, which avoids licensing third-party photos.
- Targets of at least 72 px, no small text buttons, no typing anywhere (`html[data-tier="sprout"]`).
- Lines written for listening: every bubble short enough to hear in one breath (a third column of
  `buddyLines`).

**Naturalist**
- New, optional fields on `Find`, each asked only at this tier (absence = not asked, so no `DB_VERSION`
  bump): `habitat` (forest · wetland · field · shore · stream · town), `weather` + temperature,
  `measure` (length / height in cm), exact `countN`, `behaviour` (feeding · flying · singing · resting…),
  `confidence` (sure · I think so · not sure).
- A data-sheet view of their own finds (a table) and an export of just their finds.
- Map tools: measure a distance, coordinates, and **study plots** — the same tree, pond or patch visited
  again and again, with every visit's finds side by side (a child-sized monitoring program).
- Science badges and challenges: a 10-minute bird count, one species seen in three seasons, a plot visited
  every month.

**All tiers**
- The field guide (Nova Scotia animals first, then plants and lichens) with **depth by tier**: the same
  species entry carries a Sprout line, Explorer facts and Naturalist ID notes.
- Badges, challenges and hunts tagged by tier, so each tier sees a fitting set.

## 6. Build plan

| Phase | What | Size |
|---|---|---|
| 1 ✅ | `tiers.ts` (pure catalogue of per-tier switches) · `Profile.tier` (absence = Explorer, today's app) · tier picker on the card and in the welcome · modes renamed "On my own" / "Together" | Small |
| 2 | Sprout: three-step capture, `data-tier` CSS for big targets, listening-length lines, picture species buttons (drawings in the crew's style) | Medium + art |
| 3 | Naturalist: the optional field-notebook questions, data sheet, own-finds export (no gate), measure tool | Medium |
| 4 | Field guide with per-tier depth, track and scat keys | Large (content) |
| 5 | Study plots, science badges and challenges, "ready to move up" suggestions | Medium |

Phase 1 changes nothing for anyone already using Scout: every existing explorer reads as an Explorer.

## 7. Decisions

1. **Age bands**: Sprout about 4–6, Explorer about 7–9, Naturalist about 10–12. Agreed.
2. **Sprout is not Together-only.** It starts in Together; a Sprout can still explore on their own.
3. **A Naturalist may export their own finds without a grown-up.** (Every other tier: export stays behind the gate.)
4. **Wording and field-guide content are reviewed by the project owner** before they ship.
5. **Sprout picture buttons are drawings** in the crew's style — no licensed photos.

## 8. Sprout drawings so far

`src/sproutArt.ts` holds them. Each is a drawing in the crew's style that names the list species it stands for,
plus a one-line "how to tell it" for the grown-up. They are already used at every tier: picture buttons first in
the species step, on the find page, and as a find's picture when it has none.

| Drawing | Species | How to tell it |
|---|---|---|
| Red maple leaf | Red Maple | Three big points, small teeth all round, V-shaped gaps; red stalk |
| Sugar maple leaf | Sugar Maple | Five broad points, few big teeth, round U-shaped gaps |

## 9. What Phase 1 built

- `src/tiers.ts`: the catalogue (`TIERS`, `tierOf` — absence reads as Explorer — and `MODE_WORDS`).
- `Profile.tier`, chosen in the welcome ("How old is the explorer?", which also sets the starting mode and
  look) and on the explorer's card (changing it asks for a grown-up). The tier shows on the explorer's card
  and in the Grown-up corner, and is stamped as `data-tier` on `<html>` for the later phases. Changing the tier
  later does not change the explorer's look or mode; those are theirs.

## 10. Surveyor: the teen tier (added in 3.0.0)

About 13 and up. Closer to the full Fraxinus OZONE, still simplified, still with no account and nothing uploaded.
The same finds and the same device: a Naturalist who moves up keeps their whole book.

**Built (3.0.0):** the tier in `tiers.ts` (`surveyor`), chosen in the welcome and on the explorer's card. It starts
with Plain letters, Flat buttons and Calm motion, has every map tool, and shows "Environmental Observations" under
the logo where the other tiers show "Environmental Adventures". In everything else it works as a Naturalist does.

**Planned, in this order** (each builds on the Naturalist work, so that comes first):

| Step | What |
|---|---|
| S1 | The data sheet as the main view of finds (a table: sort, filter), shared with the Naturalist |
| S2 | Coordinates (latitude/longitude and UTM) and GPS accuracy on every record; scientific names, ranks and Species at Risk statuses shown plainly |
| S3 | Their own record types: a child-sized version of OZONE's feature templates (a name, a colour, a few fields) |
| S4 | Survey methods: a timed point count, a transect walk, repeat-visit plots (built on photo spots and the path recorder) |
| S5 | Map layers: contours or a hillshade, and a GeoJSON or KML file brought in (a school's study area) |
| S6 | An export a GIS opens: finds with every attribute, for the full OZONE or QGIS. A file, never a connection |

**Kept out:** accounts, sync, any request to OZONE's backend; wetland delineation, WESP-AC, reports and the
analysis toolbox, which stay in OZONE.

**Decisions still open** (the project owner's):

1. The grown-up gate for a Surveyor: proposed, deletes and export of their own records without it, device-wide
   settings still behind it.
2. Whether Scout guides a Surveyor all the time or only now and then, and whether the crew and confetti show.
3. Home use or a class: a teacher gathering 25 students' data into one file is a different export.

## 11. Next, outside the tiers

**Backup and restore: built in 3.1.0** (`backup.ts`). A grown-up saves one file with everything in it and
brings it back on any device; a restore only adds what is missing.

**Field notes and the data sheet: built in 3.2.0** (`fieldNotes.ts`, `dataSheet.ts`): weather and temperature,
where it was, behaviour, an exact count, a measurement and how sure the name is; the explorer's own finds as a
sortable table and a CSV they save themselves, with rough places. The wording is a first draft for the project
owner to review (decision 4).

**Built in 3.3.0 (Phase 5):** study plots (a named circle, visits derived from the finds inside it, two visits side
by side) and three plot badges, for the Naturalist and the Surveyor.

**Still to come:** the field guide (Phase 4, set aside for now), then the Surveyor's own steps (§10).
