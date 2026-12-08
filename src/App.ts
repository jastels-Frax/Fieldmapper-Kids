import { icon } from './icons.ts';
import type { Find, FullFind, PhotoSpot, Profile, Settings, Sketch, SpotMedia, SpotShot } from './types.ts';
import {
  allCustomHunts, allFinds, allHuntRuns, allProfiles, deleteAllFinds, deleteCustomHunt, deleteFind, deleteProfile,
  loadSettings, migrateToProfiles, saveCustomHunt, saveFind, saveHuntRun, saveProfile, saveSettings,
  allWalks, saveWalk, deleteWalk, allSketches, saveSketch, deleteSketch, getFullFind, getFindMedia, saveFindInfo,
  allSpots, saveSpot, deleteSpot, getSpotMedia,
} from './storage.ts';
import { PathRecorder } from './recorder.ts';
import { closeOrphan, distanceWords, durationWords, segmentsAtGaps, walkDurationMs, walkLengthM, type Walk, type WalkPoint } from './walk.ts';
import { finishWalk, openWalks, type WalkHost } from './walkScreens.ts';
import type { BadgeExtras } from './badges.ts';
import { MapView, type Face } from './mapView.ts';
import { mapPicture } from './avatarArt.ts';
import { artUrl } from './avatars.ts';
import { fixProblem, knownFix, lastFix, onFix, refreshFix, startGps, steadiedFix, steadyNow } from './gps.ts';
import { addToTrail, loadToday, trailLengthM } from './trail.ts';
import { askYesNo, h, toast, uid } from './ui.ts';
import { say, setNarrator, setReadAloud, setVoice, setVoiceMode } from './speech.ts';
import { setSounds, sounds } from './sound.ts';
import { startCapture } from './capture.ts';
import { requestTour, type TourHost } from './tour.ts';
import { FINDS_CHANGED, celebrate, openCrew, openBadges, openBook, openChallenges, openFind, todaysChallenges, type ScreenHost } from './screens.ts';
import { newlyEarned, toBadgeFind } from './badges.ts';
import { askGrownUp } from './gateView.ts';
import { openGrownUps } from './grownUps.ts';
import { welcome } from './welcome.ts';
import { BuddyDock, setGuideName } from './buddyView.ts';
import { greet, tip } from './buddyLines.ts';
import { huntProgress, openItems, tick, type Hunt, type HuntRun } from './hunts.ts';
import { activeRun, openHunts, type HuntHost } from './huntScreens.ts';
import { openTickCheck } from './tickScreen.ts';
import { recordCheck } from './tickGuide.ts';
import { localDay } from './geo.ts';
import { guideName, normalizeGuide } from './guides.ts';
import { openProfiles, profileFace, type ProfileHost } from './profiles.ts';
import { pickOnMap } from './mapPicker.ts';
import { applyLook } from './lookApply.ts';
import { tierOf } from './tiers.ts';
import { openLook } from './lookScreen.ts';
import { openMyButtons } from './buttonsScreen.ts';
import { openLaunch } from './launch.ts';
import { openHelp } from './help.ts';
import { openMapSheet } from './basemapPicker.ts';
import { Compass } from './compass.ts';
import { setKeepAwake, wakeLockSupported } from './wakeLock.ts';
import { compassWord, norm, smoothHeading } from './heading.ts';
import { closeSpotTool, openSpotTool, spotToolOpen, type SpotToolHost, type TakeAgain } from './photoSpotTool.ts';
import { openSpot, openSpots, type SpotHost } from './spotScreens.ts';
import { openPlot, openPlots, type PlotHost } from './plotScreens.ts';
import { normalizePlots, plotExtras, type StudyPlot } from './studyPlots.ts';
import { keepsFieldNotes } from './fieldNotes.ts';
import { addShot, newestShot, removeShot, repeatedSpots } from './photoSpots.ts';
import { MAX_QUICK, quickFace, quickFor, quickKinds } from './quickFinds.ts';
import { closeDrawTool, openDrawTool, type DrawHost, type DrawMode } from './drawTool.ts';
import { closeShapeCard, openShapeCard } from './shapeCard.ts';
import { SHAPE_TAP_PX, metresPerPixel, pickShape } from './mapShapes.ts';
import { TOOLS, barFor, railFor, toolOf, toolOffered, type RailTool, type ToolId } from './railTools.ts';
import { categoryOf } from './categories.ts';
import { mapFinds, observerOf } from './findModel.ts';
import { favouriteFinds, isFavourite, lovedBy, migrateFavourites, toggleFavourite } from './favourites.ts';
import { pinParts, type PinParts } from './pinFace.ts';
import { kindIcon } from './kindIcon.ts';
import { downscale } from './image.ts';
import { meetsRule } from './hunts.ts';

export class App {
  private settings!: Settings;
  private profiles: Profile[] = [];
  private profile!: Profile;
  /** Every explorer's finds; `finds` is the active explorer's. */
  private everyFind: Find[] = [];
  private finds: Find[] = [];
  private everyRun: HuntRun[] = [];
  private runs: HuntRun[] = [];
  private custom: Hunt[] = [];
  private map = new MapView();
  private hello!: HTMLElement;
  private starBtn!: HTMLElement;
  private gpsNote!: HTMLElement;
  private walkNote!: HTMLElement;
  private huntChip!: HTMLElement;
  private dock!: BuddyDock;
  private recBtn!: HTMLElement;
  private recChip!: HTMLElement;
  private recTimer: number | undefined;
  private recorder = new PathRecorder();
  private compass = new Compass();
  private meBtn!: HTMLElement;
  private quickRow!: HTMLElement;
  private facingDeg: number | null = null;
  private everyWalk: Walk[] = [];
  private walks: Walk[] = [];
  private everySketch: Sketch[] = [];
  private sketches: Sketch[] = [];
  /** Every map button, made once; `paintRail` seats the explorer's own choice of them on the rail and in the bar. */
  private toolBtns = new Map<ToolId, HTMLElement>();
  private railBody!: HTMLElement;
  /** The bottom bar: the explorer's two chosen buttons with "I found something!" between them (`paintRail`). */
  private bottomBar!: HTMLElement;
  private foundBtn!: HTMLElement;
  private drawing: DrawMode | null = null;
  /** The drawing being changed in ✏️ Draw: left off the map while its dots are drawn as the draft (paintSketches). */
  private editingSketchId: string | null = null;
  private everySpot: PhotoSpot[] = [];
  private spots: PhotoSpot[] = [];
  /** The compass was started for 📷 Photo (not by the facing-arrow switch), so it stops when the card closes. */
  private compassForSpot = false;

  async init(): Promise<void> {
    this.settings = await loadSettings();
    this.profiles = await migrateToProfiles();
    if (!this.profiles.length) this.profiles = await allProfiles();
    // Re-read: the migration rewrote the settings record.
    this.settings = await loadSettings();
    this.everyFind = await allFinds();
    await this.moveOldFavourites();
    this.everyRun = await allHuntRuns();
    this.custom = await allCustomHunts();
    // A path that was recording when the app closed ends at its last point.
    this.everyWalk = await Promise.all((await allWalks()).map(async w => {
      if (w.endedAt) return w;
      const closed = closeOrphan(w);
      await saveWalk(closed);
      return closed;
    }));
    this.everySketch = await allSketches();
    this.everySpot = await allSpots();
    this.applyAudio();
    this.applyPinSize();
    const first = this.profiles.find(p => p.id === this.settings.activeProfileId) ?? this.profiles[0];
    this.profile = first ?? { id: '', name: '', avatar: '🦊', mode: 'explorer', guide: 'frog', createdAt: '' };
    this.scopeToProfile();
    this.buildChrome();
    // Before the opening screen: its How to use can ask for the tour.
    window.addEventListener('scout-tour', () => this.takeTour());
    await this.map.mount(document.getElementById('map')!, this.mapFace(), this.settings.basemap);
    this.map.onFindTap = id => this.openFindFromMap(id);
    // Press and hold the map: a find already placed on that spot. Not while a spot is being picked for a find.
    this.map.onLongPress = at => {
      if (document.body.classList.contains('picking') || document.querySelector('.sheet') || spotToolOpen()) return;
      say('Ooh, right here! What did you find?');
      void this.capture(undefined, at);
    };
    // Dragging the map to look around stops following (see meTap).
    this.map.onUserPan = () => { if (this.settings.follow) void this.setFollow(false); };
    // A tap on a drawing or a path opens its card; a tap on empty map closes it.
    this.map.onMapTap = at => this.tapShape(at);
    this.map.onSpotTap = id => { closeShapeCard(); openSpot(this.spotHost(), id); };
    this.paintFinds();
    this.paintSketches();
    this.paintSpots();
    this.map.onPlotTap = id => { closeShapeCard(); openPlot(this.plotHost(), id); };
    this.paintPlots();
    if (!first) {
      const w = await welcome();
      const p = await saveProfile(w.profile);
      this.profiles = [p];
      // The grown-up's choice in the welcome, kept as a deliberate one (readAloudChosen), like the corner's switch.
      this.settings = { ...this.settings, readAloud: w.readAloud, readAloudChosen: true };
      this.applyAudio();
      await this.switchTo(p.id);
    } else {
      // The opening screen, once per launch (a page load); never on coming back from another app.
      await openLaunch({
        profiles: () => this.profiles,
        active: () => this.profile,
        switchTo: id => this.switchTo(id),
        addExplorer: () => openProfiles(this.profileHost()),
        openFinds: () => openBook(this.screenHost()),
        openBadges: () => openBadges(this.screenHost()),
        openLook: () => openLook(this.profile, p => this.profileHost().save(p)),
        openButtons: () => openMyButtons(this.profile, p => this.profileHost().save(p), () => quickKinds(this.finds, MAX_QUICK), id => this.toolOffered(id)),
        openHelp: () => openHelp(this.profile.guide),
        openGrownUps: () => void this.openGrownUpCorner(),
      });
    }
    if (this.map.offline) toast('🌧️ No internet, so the map is plain today. Your finds still work!', 4500);
    this.startLocation();
    // Scout is on screen and working from here: what is left is extras, and one that fails must not put "Scout could
    // not start" over an app that did (2.12 did, on the first tap after the opening screen).
    try {
      const t = await loadToday();
      this.map.setTrail(t.points, this.settings.trail);
      this.paintWalk(t.points.length ? trailLengthM(t) : 0);
    } catch (err) {
      console.error(err);
    }
    this.drawWalks();
    const hi = greet(this.profile.guide);
    this.dock.speak({ ...hi, text: this.profile.name ? `Hi ${this.profile.name}! ${hi.text}` : hi.text });
    // The guided tour: an explorer who has not had it gets it on the map (the first explorer straight after the
    // welcome; everyone else after the opening screen). How to use asks for it again (`scout-tour`).
    requestTour(() => this.tourHost());
  }

  private tourHost(): TourHost {
    return { profileId: this.profile.id, name: this.profile.name, guide: this.profile.guide };
  }

  /** "Take the tour" (How to use): back to the map — the screens closed, the opening screen started — and the whole tour. */
  private takeTour(): void {
    for (const s of [...document.querySelectorAll<HTMLElement>('.sheet')].reverse()) {
      if (s.classList.contains('capture')) continue;
      s.querySelector<HTMLButtonElement>('.close-btn')?.click();
    }
    window.dispatchEvent(new Event('scout-launch-start'));
    requestTour(() => this.tourHost(), { all: true });
  }

  /**
   * Favourites became each explorer's own (favourites.ts): a find's old favourite flag moves onto its finder's list,
   * once. Nothing to move on every launch after.
   */
  private async moveOldFavourites(): Promise<void> {
    const fallback = this.settings.activeProfileId ?? this.profiles[0]?.id;
    if (!fallback) return;
    const moved = migrateFavourites(this.everyFind, this.profiles, fallback);
    for (const p of moved.profiles) {
      const saved = await saveProfile(p);
      this.profiles = this.profiles.map(x => (x.id === saved.id ? saved : x));
    }
    for (const f of moved.finds) {
      const saved = await saveFindInfo(f);
      this.everyFind = this.everyFind.map(x => (x.id === saved.id ? saved : x));
    }
  }

  /** The finds and hunts on screen are the active explorer's (old records with no owner count as theirs). */
  private scopeToProfile(): void {
    const mine = (x: { profileId?: string }) => !x.profileId || x.profileId === this.profile.id;
    this.finds = this.everyFind.filter(mine);
    this.runs = this.everyRun.filter(mine);
    this.walks = this.everyWalk.filter(mine);
    this.sketches = this.everySketch.filter(mine);
    this.spots = this.everySpot.filter(mine);
    this.profile.guide = normalizeGuide(this.profile.guide);
    setGuideName(this.profile.guide, guideName(this.profile.guide, this.profile.guideName));
    setNarrator(this.profile.guide);
  }

  private async switchTo(id: string): Promise<void> {
    const p = this.profiles.find(x => x.id === id);
    if (!p) return;
    this.profile = p;
    this.settings = { ...this.settings, activeProfileId: id };
    await saveSettings(this.settings);
    closeDrawTool();
    closeShapeCard();
    closeSpotTool();
    this.scopeToProfile();
    this.applySettingsToChrome();
    this.refresh();
    window.dispatchEvent(new Event('scout-profiles-changed'));
    // A new explorer gets the tour when they start exploring (it waits for the screens to close).
    requestTour(() => this.tourHost());
  }

  /**
   * Explorer <-> Together, any time. Going to Together relaxes the locks and
   * shows exact places, so it asks for a grown-up; going back to Explorer does not.
   */
  private async toggleMode(): Promise<void> {
    const toTogether = this.profile.mode === 'explorer';
    if (toTogether && !(await askGrownUp('Exploring together is for when a grown-up is beside you.'))) return;
    const p: Profile = { ...this.profile, mode: toTogether ? 'together' : 'explorer' };
    await this.profileHost().save(p);
    sounds.pick();
    toast(toTogether ? '👨‍👧 Exploring together with a grown-up' : '🧒 Exploring on my own');
    say(toTogether ? 'Exploring together! Stay with your grown-up.' : 'Exploring on my own!');
  }

  /** How big pins and photo spots are drawn (the Map card's "Size of pins"): one attribute, read by the CSS. */
  private applyPinSize(): void {
    document.documentElement.dataset.pinSize = this.settings.pinSize ?? 'medium';
  }

  private applyAudio(): void {
    setReadAloud(this.settings.readAloud);
    setSounds(this.settings.sounds);
    setVoice(this.settings.voiceURI, this.settings.voiceCloudOk);
    setVoiceMode(this.settings.voiceMode);
  }


  // ── Which way am I facing? ────────────────────────────────────

  /** Turns the facing arrow on or off. On iPhones and iPads the compass asks permission, so this must run from a tap. */
  private async toggleCompass(): Promise<void> {
    sounds.tap();
    if (this.settings.compass) {
      this.stopCompass();
      this.settings = { ...this.settings, compass: false };
      await saveSettings(this.settings);
      say('Arrow off.');
      toast('🧭 Arrow off');
      return;
    }
    if (!(await this.startCompass())) {
      say('This device will not share its compass.');
      toast('🧭 No compass here. A grown-up can allow motion and orientation in the settings.');
      return;
    }
    this.settings = { ...this.settings, compass: true };
    await saveSettings(this.settings);
    say('Now the arrow shows which way you are facing! Turn around and watch it.');
    toast('🧭 The arrow shows which way you face');
    // A laptop has no compass but still says yes: tell the explorer rather than show nothing.
    setTimeout(() => {
      if (this.settings.compass && this.compass.running && !this.compass.hasReading) toast('🧭 Hmm, this device does not seem to have a compass.');
    }, 3500);
  }

  private async startCompass(): Promise<boolean> {
    this.compass.onHeading = deg => {
      this.facingDeg = smoothHeading(this.facingDeg, deg);
      this.map.setFacing(this.facingDeg);
    };
    return this.compass.start();
  }

  private stopCompass(): void {
    this.compass.stop();
    this.facingDeg = null;
    this.map.setFacing(null);
  }

  /**
   * At launch. Where the compass asks permission (iOS) it can only be asked from a tap, so a
   * remembered "on" waits for the explorer's first touch anywhere — Field Mapper keeps it armed
   * until the next tap of its button; here any tap will do.
   */
  private resumeCompass(): void {
    if (!this.settings.compass) return;
    if (!Compass.needsPermission()) { void this.startCompass(); return; }
    const once = () => { void this.startCompass(); };
    document.addEventListener('pointerup', once, { once: true });
  }

  /**
   * The 📍 Me button is Field Mapper's Locate and Follow in one (`#btn-locate` + `#btn-follow`), because a child's
   * screen has room for few buttons: a tap goes to the explorer AND keeps the map on them as they walk; a tap while
   * following, or dragging the map away (the departure from Field Mapper, whose map fights a pan back to the GPS
   * position — a child panning to look around reads that as the map being broken), stops it.
   */
  private async meTap(): Promise<void> {
    if (this.settings.follow) {
      sounds.tap();
      await this.setFollow(false);
      say('OK, the map stays put.');
      toast('📍 Not following you');
      return;
    }
    await this.setFollow(true);
    say('I will keep the map on you.');
    toast('📍 Following you');
    await this.findMe();
  }

  /** The 🗺️ Map card: map style, plus the switches set once and left (facing arrow, keep the screen on). */
  private openMapCard(): void {
    sounds.tap();
    openMapSheet(this.settings.basemap, async b => {
      this.settings = { ...this.settings, basemap: b };
      this.map.setBasemap(b);
      await saveSettings(this.settings);
    }, [
      {
        emoji: '🧭', label: 'Facing arrow',
        text: () => this.settings.compass && this.facingDeg != null ? `You are facing ${compassWord(this.facingDeg)}` : 'Shows which way you are facing',
        on: () => this.settings.compass, toggle: () => this.toggleCompass(),
      },
      {
        emoji: '💡', label: 'Keep the screen on',
        text: () => wakeLockSupported() ? 'Uses more battery' : 'This device cannot',
        on: () => this.settings.wakeLock, toggle: () => this.toggleWakeLock(),
      },
      // Only where there is someone else to see: the explorers on this tablet. Nothing leaves the device.
      ...(this.profiles.length > 1 ? [{
        emoji: '👫', label: "Everyone's finds",
        text: () => {
          const names = this.profiles.filter(p => p.id !== this.profile.id).map(p => p.name || 'Explorer');
          const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];
          return this.everyoneOnMap() ? `Showing finds by ${list} too` : `Just yours. Turn on to see finds by ${list} too`;
        },
        on: () => this.everyoneOnMap(), toggle: () => this.toggleEveryone(),
      }] : []),
    ], {
      now: () => this.settings.pinSize ?? 'medium',
      pick: async size => {
        this.settings = { ...this.settings, pinSize: size };
        this.applyPinSize();
        await saveSettings(this.settings);
      },
    }, [
      // What each pin shows (pinFace.ts): any of the three, each once.
      { emoji: '🖼️', label: 'Picture', text: () => 'The photo or drawing', on: () => pinParts(this.settings.pinShow).picture, toggle: () => this.togglePinPart('picture') },
      { emoji: '🌿', label: 'Kind', text: () => 'What it is: plant, bird…', on: () => pinParts(this.settings.pinShow).kind, toggle: () => this.togglePinPart('kind') },
      ...(this.profiles.length > 1 ? [{
        emoji: '👫', label: 'Who found it',
        text: () => (this.everyoneOnMap() ? 'Their picture' : "When Everyone's finds is on"),
        on: () => pinParts(this.settings.pinShow).finder, toggle: () => this.togglePinPart('finder'),
      }] : []),
    ]);
  }

  private async setFollow(on: boolean): Promise<void> {
    if (this.settings.follow === on) return;
    this.settings = { ...this.settings, follow: on };
    this.paintFollow();
    await saveSettings(this.settings);
  }

  /**
   * The screen stays on while the 💡 switch is on, or while a path records and the grown-ups left "keep the
   * screen on while a path records" ticked. One holder (wakeLock.ts), as Field Mapper's `toggleWakeLock` learned.
   */
  private applyWakeLock(): void {
    setKeepAwake(this.settings.wakeLock || (this.recorder.recording && this.settings.keepAwake));
  }

  /** Field Mapper's Wake Lock button (`#btn-wakelock`), the same switch as the grown-up corner's. */
  private async toggleWakeLock(): Promise<void> {
    sounds.tap();
    if (!wakeLockSupported()) {
      say('This device cannot keep the screen on.');
      toast('💡 This device cannot keep the screen on.');
      return;
    }
    this.settings = { ...this.settings, wakeLock: !this.settings.wakeLock };
    await saveSettings(this.settings);
    this.applyWakeLock();
    if (this.settings.wakeLock) {
      say('The screen will stay on. It uses more battery.');
      toast('💡 Screen stays on');
    } else {
      say('OK, the screen can sleep.');
      toast('💡 Screen can sleep');
    }
  }

  private paintFollow(): void {
    const on = this.settings.follow;
    this.meBtn.classList.toggle('on', on);
    this.meBtn.setAttribute('aria-pressed', String(on));
    this.meBtn.setAttribute('aria-label', on ? 'Following me. Tap to stop' : 'Where am I? Tap to find me and follow me');
    railWord(this.meBtn, on ? 'Following' : 'Me');
  }


  // ── Recording a path ──────────────────────────────────────────

  private async toggleRecording(): Promise<void> {
    if (this.recorder.recording) {
      const w = await this.recorder.stop();
      clearInterval(this.recTimer);
      this.paintRecording();
      if (w) {
        this.upsertWalk(w);
        finishWalk(this.walkHost(), w);
      }
      return;
    }
    if (!lastFix()) say('I am still looking for where you are. I will start the path as soon as I find you.');
    await this.recorder.start(this.profile.id);
    sounds.pick();
    say("Recording your path! Tap Stop when you're done.");
    this.recTimer = window.setInterval(() => this.paintRecording(), 15000);
    this.paintRecording();
  }

  private paintRecording(): void {
    const w = this.recorder.walk;
    const on = this.recorder.recording;
    this.recBtn.classList.toggle('recording', on);
    railLabel(this.recBtn, on ? '⏹️' : '👣', on ? 'Stop' : 'Path');
    this.recBtn.setAttribute('aria-label', on ? 'Stop recording my path' : 'Record my path');
    this.recChip.hidden = !on;
    if (on && w) this.recChip.textContent = `⏺ ${distanceWords(walkLengthM(w.points))} · ${durationWords(walkDurationMs(w))}`;
    this.drawWalks();
  }

  private drawWalks(): void {
    const line = (pts: WalkPoint[]) => pts.map(p => [p.lon, p.lat] as [number, number]);
    // Broken where the GPS went quiet, never bridged with a straight line (segmentsAtGaps).
    const saved = this.settings.walksOnMap ? this.walks.filter(w => w.endedAt).flatMap(w => segmentsAtGaps(w.points).map(line)) : [];
    const live = this.recorder.recording && this.recorder.walk ? segmentsAtGaps(this.recorder.walk.points).map(line) : null;
    this.map.setWalks(saved, live);
  }

  private upsertWalk(w: Walk): void {
    this.everyWalk = [w, ...this.everyWalk.filter(x => x.id !== w.id)];
    this.scopeToProfile();
  }

  /** `without` leaves one path out: what the badges were before it was kept. */
  private badgeExtras(without?: string): BadgeExtras {
    const done = this.walks.filter(w => w.endedAt && w.id !== without);
    return {
      huntsCompleted: this.huntsDone(),
      tickChecks: this.tickCount(),
      walks: done.length,
      longestWalkM: Math.max(0, ...done.map(w => walkLengthM(w.points))),
      photoSpots: this.spots.length,
      spotsRetaken: repeatedSpots(this.spots),
      // The plot badges are listed for explorers who can make a plot, and for anyone who already has one.
      science: this.canPlot() || this.plots().length > 0,
      ...plotExtras(this.plots(), this.finds.map(f => ({ id: f.id, createdAt: f.createdAt, lat: f.lat, lon: f.lon }))),
    };
  }

  /** The explorer's study plots (they live on the profile; studyPlots.ts). */
  private plots(): StudyPlot[] {
    return normalizePlots(this.profile.plots);
  }

  /** Study plots are a Naturalist's and a Surveyor's (docs/AGE_TIERS.md, Phase 5). */
  private canPlot(): boolean {
    return keepsFieldNotes(tierOf(this.profile.tier).id);
  }

  /** Whether a map button is this explorer's to have (railTools.toolOffered). */
  private toolOffered(id: ToolId): boolean {
    return toolOffered(id, tierOf(this.profile.tier).id, this.plots().length > 0);
  }

  private paintPlots(): void {
    this.map.setPlots(this.plots());
  }

  private plotHost(): PlotHost {
    return {
      profile: this.profile,
      plots: () => this.plots(),
      finds: () => this.finds,
      save: async plots => {
        const before = this.badgeExtras();
        const p = await saveProfile({ ...this.profile, plots: plots.length ? plots : undefined });
        this.profile = p;
        this.profiles = this.profiles.map(x => (x.id === p.id ? p : x));
        this.paintPlots();
        this.announceBadges(before);
      },
      here: () => { const f = lastFix(); return f ? { lat: f.lat, lon: f.lon } : null; },
      pickOnMap: start => pickOnMap(this.map, start, 'Move the map until the pin is on the middle of your plot. You can tap a spot too!'),
      showOnMap: plot => this.map.flyTo(plot.lat, plot.lon),
      openFind: id => openFind(this.screenHost(), id),
    };
  }

  /** Toasts and says each badge earned since `before` (badges are derived: nothing is stored). */
  private announceBadges(before: BadgeExtras, delayMs = 1200): void {
    for (const b of newlyEarned([], [], undefined, before, this.badgeExtras())) {
      setTimeout(() => { sounds.badge(); toast(`${b.emoji} New badge: ${b.title}!`, 4000); say(`You earned the ${b.title} badge!`); }, delayMs);
    }
  }

  private walkHost(): WalkHost {
    return {
      profile: this.profile,
      walks: () => this.walks,
      save: async w => {
        const before = this.badgeExtras(w.id);
        await saveWalk(w);
        this.upsertWalk(w);
        this.drawWalks();
        this.announceBadges(before);
      },
      remove: async w => {
        await deleteWalk(w.id);
        this.everyWalk = this.everyWalk.filter(x => x.id !== w.id);
        this.scopeToProfile();
        this.drawWalks();
      },
      show: w => {
        this.drawWalks();
        this.map.fitLine(w.points.map(p => [p.lon, p.lat] as [number, number]));
      },
    };
  }

  private buildChrome(): void {
    const app = document.getElementById('app')!;
    this.hello = h('button', { class: 'hello', 'aria-label': "Who's exploring?", onclick: () => { say(this.helloText()); openProfiles(this.profileHost()); } });
    this.starBtn = h('button', { class: 'pill star', 'aria-label': "Today's challenges", onclick: () => openChallenges(this.screenHost()) });
    this.gpsNote = h('div', { class: 'gps-note', hidden: true });
    this.walkNote = h('div', { class: 'walk-note', hidden: true });
    this.huntChip = h('button', { class: 'pill hunt-pill', hidden: true, onclick: () => this.openHuntsScreen() });
    this.dock = new BuddyDock(this.profile.guide, () => {
      const run = activeRun(this.runs);
      if (run && Math.random() < 0.5) {
        const next = openItems(run, this.liveIds())[0];
        if (next) return { text: `Hunt time! Can you find ${next.text.toLowerCase()}?`, pose: 'point' };
      }
      return tip(this.profile.guide);
    });
    const lock = h('button', { class: 'round-btn lock', 'aria-label': 'Grown-up corner', onclick: () => void this.openGrownUpCorner() }, '🔒');
    const act: Record<ToolId, () => void> = {
      me: () => void this.meTap(),
      map: () => this.openMapCard(),
      photo: () => this.toggleSpotTool(),
      draw: () => this.toggleDraw('sketch'),
      measure: () => this.toggleDraw('measure'),
      path: () => void this.toggleRecording(),
      hunts: () => this.openHuntsScreen(),
      plots: () => openPlots(this.plotHost()),
      finds: () => openBook(this.screenHost()),
      badges: () => openBadges(this.screenHost()),
      done: () => void this.endAdventure(),
    };
    for (const t of TOOLS) this.toolBtns.set(t.id, railButton(t.emoji, t.word, t.what, act[t.id], `${t.id}-btn`));
    this.recBtn = this.toolBtns.get('path')!;
    this.recChip = h('button', { class: 'rec-chip', hidden: true, 'aria-label': 'Recording my path. Tap to stop', onclick: () => void this.toggleRecording() });
    this.recorder.onChange = () => { this.paintRecording(); this.applyWakeLock(); };
    this.meBtn = this.toolBtns.get('me')!;
    this.quickRow = h('div', { class: 'quick-row', role: 'group', 'aria-label': 'Quick finds: take a photo and save' });
    window.addEventListener('resize', () => fitQuickWords(this.quickRow));
    this.foundBtn = h('button', { class: 'found-btn', onclick: () => void this.capture() }, h('span', { class: 'found-emoji' }, '✨'), h('span', {}, 'I found something!'));
    // "I found something!" between the explorer's two chosen buttons (railTools.barFor; paintRail seats them).
    this.bottomBar = h('nav', { class: 'bottom-bar' }, this.foundBtn);
    app.append(
      h('div', { id: 'map' }),
      h('header', { class: 'top-bar' }, this.hello, this.starBtn, this.huntChip, lock),
      this.recChip,
      // Each button with its word, as Field Mapper's rail labels every button (`tool-btn-label`); which buttons,
      // and in what order, is the explorer's own (railTools.ts, "My buttons").
      this.sideRail(),
      this.dock.el,
      this.gpsNote,
      this.walkNote,
      this.quickRow,
      this.bottomBar,
    );
    this.applySettingsToChrome();
    this.applyAudio();
    this.paintFollow();
    this.applyWakeLock();
    this.resumeCompass();
  }

  /**
   * 📍: straight to the last known spot (where the avatar is), then a fresh position from the phone, which
   * moves the map again only if it is somewhere else.
   */
  private async findMe(): Promise<void> {
    sounds.tap();
    const known = knownFix();
    if (known) { this.map.goToMe(known); say('Here you are!'); }
    else say('Looking for you…');
    const fresh = await refreshFix(known ? 8000 : 15000);
    if (fresh) {
      this.map.showMe(fresh);
      if (!known || Math.hypot(fresh.lat - known.lat, (fresh.lon - known.lon) * Math.cos(fresh.lat * Math.PI / 180)) * 111_000 > 15) {
        this.map.goToMe(fresh);
        if (!known) say('Here you are!');
      }
    } else if (!known) {
      const why = fixProblem() ?? 'I cannot find where you are yet. Outside, away from tall buildings, works best.';
      say(why);
      this.locationNote(why);
    }
  }

  /**
   * The ONE place the map says it cannot find the explorer: the note under the top bar, shown until a position
   * comes. Before 2.13 the 📍 button also put up a toast saying much the same just below it, so the screen showed
   * two location banners, one or none depending on what had happened when.
   */
  private locationNote(text: string | null): void {
    this.gpsNote.hidden = !text;
    this.gpsNote.textContent = text ? `📍 ${text}` : '';
  }

  /**
   * The map buttons down the right edge, folding away behind one caret like Field Mapper's right rail
   * (#btn-collapse-right): more map when they are not needed. Remembered on this device (`scout.rail`).
   */
  private sideRail(): HTMLElement {
    const KEY = 'scout.rail.collapsed';
    let folded = false;
    try { folded = localStorage.getItem(KEY) === '1'; } catch { /* private mode: start open */ }
    const body = h('div', { class: 'side-body', id: 'side-body' });
    this.railBody = body;
    const toggle = h('button', { class: 'round-btn rail-toggle', 'aria-controls': 'side-body' });
    // Field Mapper's fold caret, drawn in Scout's own inked line (icons.ts).
    toggle.append(icon('up'));
    const rail = h('div', { class: 'side-btns' }, toggle, body);
    const paint = () => {
      rail.classList.toggle('folded', folded);
      toggle.setAttribute('aria-expanded', String(!folded));
      toggle.setAttribute('aria-label', folded ? 'Show the map buttons' : 'Hide the map buttons');
    };
    toggle.addEventListener('click', () => {
      folded = !folded;
      try { localStorage.setItem(KEY, folded ? '1' : '0'); } catch { /* not remembered: fine */ }
      sounds.tap();
      paint();
    });
    paint();
    return rail;
  }

  /**
   * The explorer's own buttons: their two beside "I found something!" (absent: My Finds and Photo) and the rest of
   * theirs down the rail, in their order (absent: their tier's). Each is ONE element, moved between the two places,
   * so whatever lights it (following, recording, a tool open) lights it wherever it sits. Path also needs the
   * grown-ups' switch; in the bar its place is kept empty, so "I found something!" stays in the middle.
   */
  private paintRail(): void {
    if (!this.railBody) return;
    const allowed = (id: ToolId) => this.toolOffered(id) && (id !== 'path' || this.settings.pathRecording || this.recorder.recording);
    const bar = barFor(this.profile.bar);
    const ids = railFor(this.profile, tierOf(this.profile.tier).id).filter(allowed);
    for (const id of ids) seatTool(this.toolBtns.get(id)!, toolOf(id), false);
    const slot = (id: ToolId) => {
      if (!allowed(id)) return h('span', { class: 'nav-btn bar-gap', 'aria-hidden': 'true' });
      const b = this.toolBtns.get(id)!;
      seatTool(b, toolOf(id), true);
      return b;
    };
    this.bottomBar.replaceChildren(slot(bar[0]), this.foundBtn, slot(bar[1]));
    this.railBody.replaceChildren(...ids.map(id => this.toolBtns.get(id)!));
    this.railBody.dataset.count = String(ids.length);
    const shown = [...ids, ...bar.filter(allowed)];
    if (this.drawing && !shown.includes(this.drawing === 'sketch' ? 'draw' : 'measure')) closeDrawTool();
    if (spotToolOpen() && !shown.includes('photo')) closeSpotTool();
  }

  /** ✏️ Draw and 📏 Measure: one at a time; tapping the lit button again puts it away. */
  private toggleDraw(mode: DrawMode): void {
    sounds.tap();
    if (this.drawing === mode) { closeDrawTool(); return; }
    this.openDraw(mode);
  }

  /** Opens ✏️ Draw or 📏 Measure; `editing` opens Draw on a saved drawing, from its card. */
  private openDraw(mode: DrawMode, editing?: Sketch): void {
    closeShapeCard();
    closeSpotTool();
    closeDrawTool();
    this.drawing = mode;
    this.editingSketchId = editing?.id ?? null;
    this.paintDrawBtns();
    this.paintSketches();
    openDrawTool(this.drawHost(), mode, () => {
      if (this.drawing === mode) this.drawing = null;
      this.editingSketchId = null;
      this.paintSketches();
      this.paintDrawBtns();
    }, editing);
  }

  private drawHost(): DrawHost {
    return {
      map: this.map,
      profile: this.profile,
      sketches: () => this.sketches,
      save: sk => this.saveSketch(sk),
      remove: sk => this.removeSketch(sk),
    };
  }

  /** Saves a new drawing, or a changed one in its place. */
  private async saveSketch(sk: Sketch): Promise<void> {
    await saveSketch(sk);
    const at = this.everySketch.findIndex(x => x.id === sk.id);
    if (at >= 0) this.everySketch[at] = sk; else this.everySketch.unshift(sk);
    this.scopeToProfile();
    this.paintSketches();
  }

  private async removeSketch(sk: Sketch): Promise<void> {
    await deleteSketch(sk.id);
    this.everySketch = this.everySketch.filter(x => x.id !== sk.id);
    this.scopeToProfile();
    this.paintSketches();
  }

  /** The drawings on the map: every one of this explorer's, less the one being changed (drawn as the draft). */
  private paintSketches(): void {
    this.map.setSketches(this.editingSketchId ? this.sketches.filter(s => s.id !== this.editingSketchId) : this.sketches);
  }

  /**
   * A tap on the map with no tool on: the drawing or saved path under it opens its card (shapeCard.ts), as Field
   * Mapper's Identify answers a tap; a tap on empty map closes the card. Only what is drawn takes part — saved
   * paths only while they are shown, never the path recording now.
   */
  private tapShape(at: { lat: number; lon: number }): void {
    if (document.body.classList.contains('picking') || document.querySelector('.sheet') || spotToolOpen()) return;
    const walks = this.settings.walksOnMap ? this.walks.filter(w => w.endedAt) : [];
    const picked = pickShape(this.sketches, walks, at.lon, at.lat, SHAPE_TAP_PX * metresPerPixel(at.lat, this.map.zoom()));
    if (!picked) { closeShapeCard(); return; }
    const walkHost = this.walkHost();
    openShapeCard({
      map: this.map,
      profile: this.profile,
      saveSketch: sk => this.saveSketch(sk),
      removeSketch: sk => this.removeSketch(sk),
      saveWalk: w => walkHost.save(w),
      removeWalk: w => walkHost.remove(w),
      editSketch: sk => this.openDraw('sketch', sk),
    }, picked);
  }

  private paintDrawBtns(): void {
    for (const [id, mode] of [['draw', 'sketch'], ['measure', 'measure']] as const) {
      const b = this.toolBtns.get(id);
      b?.classList.toggle('on', this.drawing === mode);
      b?.setAttribute('aria-pressed', String(this.drawing === mode));
    }
  }

  // ── 📷 Photo spots ────────────────────────────────────────────

  /** 📷 Photo: tapping the lit button again puts the card away. */
  private toggleSpotTool(): void {
    sounds.tap();
    if (spotToolOpen()) { closeSpotTool(); return; }
    this.openSpotCard();
  }

  /**
   * Opens the photo spot card (photoSpotTool.ts), or `again` to take a saved spot again. The compass gives the way
   * the camera looks, so it starts here, inside the tap (iOS asks permission only from one), unless the facing
   * arrow already has it running; the arrow then shows on the map while the explorer aims.
   */
  private openSpotCard(again?: TakeAgain): void {
    closeShapeCard();
    closeDrawTool();
    closeSpotTool();
    if (!this.compass.running) {
      this.compassForSpot = true;
      void this.startCompass();
    }
    this.paintSpotBtn(true);
    openSpotTool(this.spotToolHost(), () => {
      this.paintSpotBtn(false);
      if (this.compassForSpot && !this.settings.compass) this.stopCompass();
      this.compassForSpot = false;
    }, again);
  }

  private paintSpotBtn(on: boolean): void {
    const b = this.toolBtns.get('photo');
    b?.classList.toggle('on', on);
    b?.setAttribute('aria-pressed', String(on));
  }

  private spotToolHost(): SpotToolHost {
    return {
      map: this.map,
      profile: this.profile,
      heading: () => (this.compass.hasReading && this.facingDeg != null ? norm(this.facingDeg) : null),
      pickOnMap: start => pickOnMap(this.map, start),
      saveNew: (spot, media) => this.saveNewSpot(spot, media),
      addPicture: (spot, shot, blob) => this.addSpotPicture(spot, shot, blob),
      openList: () => openSpots(this.spotHost()),
    };
  }

  private spotHost(): SpotHost {
    return {
      profile: this.profile,
      spots: () => this.spots,
      media: id => getSpotMedia(id),
      saveInfo: async spot => { this.putSpot(await saveSpot(spot)); },
      remove: async spot => {
        await deleteSpot(spot.id);
        this.everySpot = this.everySpot.filter(x => x.id !== spot.id);
        this.scopeToProfile();
        this.paintSpots();
      },
      removePicture: async (spot, shotId) => {
        const media = await getSpotMedia(spot.id);
        const next = removeShot(spot, shotId);
        const photos = media.photos.filter(p => p.id !== shotId);
        // The pin shows the newest picture: if that one went, the one before it takes its place.
        const newest = photos.find(p => p.id === newestShot(next)?.id);
        const thumb = newest ? await downscale(newest.blob, 240, 0.8).catch(() => spot.thumb) : spot.thumb;
        this.putSpot(await saveSpot({ ...next, thumb }, { photos }));
      },
      takeAgain: spot => this.openSpotCard({ spot, last: spot.thumb }),
      showOnMap: spot => typeof spot.lat === 'number' && this.map.flyTo(spot.lat, spot.lon!),
    };
  }

  private async saveNewSpot(spot: PhotoSpot, media: SpotMedia): Promise<void> {
    const before = this.badgeExtras();
    this.putSpot(await saveSpot(spot, media));
    this.announceBadges(before);
  }

  /** Taken again: the new picture joins the spot, which then opens to show then and now. */
  private async addSpotPicture(spot: PhotoSpot, shot: SpotShot, blob: Blob): Promise<void> {
    const before = this.badgeExtras();
    const media = await getSpotMedia(spot.id);
    const thumb = await downscale(blob, 240, 0.8).catch(() => spot.thumb);
    const stored = await saveSpot({ ...addShot(spot, shot), thumb }, { photos: [...media.photos, { id: shot.id, blob }] });
    this.putSpot(stored);
    sounds.save();
    toast('🔁 Then and now!');
    say('Then and now! Tap the pictures to see what changed.');
    this.announceBadges(before, 1800);
    openSpot(this.spotHost(), stored.id);
  }

  /** A new or changed spot, in its place (new ones first). */
  private putSpot(spot: PhotoSpot): void {
    const at = this.everySpot.findIndex(x => x.id === spot.id);
    if (at >= 0) this.everySpot[at] = spot; else this.everySpot.unshift(spot);
    this.scopeToProfile();
    this.paintSpots();
  }

  private paintSpots(): void {
    this.map.setSpots(this.spots);
  }

  private helloText(): string {
    const n = this.finds.length;
    const who = this.profile.name || 'Explorer';
    return n ? `Hi ${who}! You have found ${n} ${n === 1 ? 'thing' : 'things'}.` : `Hi ${who}! Let's go exploring!`;
  }

  private applySettingsToChrome(): void {
    document.documentElement.dataset.mode = this.profile.mode;
    // Read by later phases (docs/AGE_TIERS.md); nothing is styled by it yet.
    document.documentElement.dataset.tier = tierOf(this.profile.tier).id;
    applyLook(this.profile.look);
    const together = this.profile.mode === 'together';
    // The mode shows on the explorer's own chip (it switches in "Who's exploring?", one tap away), so the map
    // keeps its room for the buttons used on the move.
    this.hello.replaceChildren(profileFace(this.profile, 'face hello-face'), h('span', { class: 'hello-name' }, this.profile.name || 'Explorer'),
      h('span', { class: 'hello-mode', title: together ? 'Exploring together' : 'Exploring on my own' }, together ? '👨‍👧' : '🧒'));
    this.hello.setAttribute('aria-label', `Who's exploring? ${this.profile.name || 'Explorer'}, ${together ? 'exploring together' : 'exploring on my own'}`);
    this.map.setAvatar?.(this.mapFace());
    this.dock?.setGuide(this.profile.guide);
    setNarrator(this.profile.guide);
    this.paintRail();
    this.paintStar();
    this.paintHunt();
    if (this.recBtn) this.paintRecording();
    this.paintQuick();
  }

  /** The explorer on the map: their own map avatar, else their card picture (avatarArt.mapPicture). */
  private mapFace(): Face {
    return this.faceOf(this.profile);
  }

  private faceOf(p: Profile): Face {
    const pic = mapPicture(p);
    if (pic.kind === 'photo') return { emoji: p.avatar, photo: p.photo };
    if (pic.kind === 'art') return { emoji: p.avatar, art: artUrl(pic.art) };
    return { emoji: pic.emoji };
  }

  /** "Everyone's finds" counts only on a device with more than one explorer (the switch is shown only then). */
  private everyoneOnMap(): boolean {
    return this.profiles.length > 1 && this.profile.mapEveryone !== false;
  }

  /**
   * The finds on the map: the explorer's own and, with "Everyone's finds" on, every other explorer's
   * (findModel.mapFinds). While everyone's are shown, EVERY pin wears its finder's picture — the explorer's own too —
   * so who found what can be read off the map; the explorer's own sit on top.
   */
  private paintFinds(): void {
    const everyone = this.everyoneOnMap();
    const { mine, others } = mapFinds(this.everyFind, this.profile.id, everyone);
    const owners = new Map(this.profiles.map(p => [p.id, { name: p.name || 'Explorer', face: this.faceOf(p), mine: p.id === this.profile.id }] as const));
    this.map.setFinds([...others, ...mine], f => (everyone ? owners.get(observerOf(f, this.profile.id)) : undefined), pinParts(this.settings.pinShow));
  }

  /** A pin tapped: the explorer's own find opens as ever; another explorer's opens to look at (openFind's `owner`). */
  private openFindFromMap(id: string): void {
    if (this.finds.some(f => f.id === id)) return openFind(this.screenHost(), id, () => this.refresh());
    const f = this.everyFind.find(x => x.id === id);
    const who = f && this.profiles.find(p => p.id === f.profileId);
    if (!f || !who) return;
    openFind({ ...this.screenHost(), finds: () => [f] }, id, undefined, { name: who.name || 'Explorer', face: this.faceOf(who) });
  }

  /** Shows or hides one part of every pin (the Map card's "On each pin"), device-wide like the pin size. */
  private async togglePinPart(part: keyof PinParts): Promise<void> {
    const now = pinParts(this.settings.pinShow);
    this.settings = { ...this.settings, pinShow: { ...now, [part]: !now[part] } };
    await saveSettings(this.settings);
    sounds.pick();
    this.map.clearFinds();
    this.paintFinds();
  }

  /** Switches "Everyone's finds" for the explorer exploring now. */
  private async toggleEveryone(): Promise<void> {
    const on = !this.everyoneOnMap();
    await this.profileHost().save({ ...this.profile, mapEveryone: on });
    sounds.pick();
    say(on ? "Everyone's finds are on the map!" : 'Just your finds now.');
    this.map.clearFinds();
    this.paintFinds();
  }

  private liveIds(): Set<string> {
    return new Set(this.finds.map(f => f.id));
  }

  private paintHunt(): void {
    const run = activeRun(this.runs);
    if (!this.huntChip) return;
    this.huntChip.hidden = !run;
    if (!run) return;
    const p = huntProgress(run, this.liveIds());
    this.huntChip.textContent = `${run.hunt.emoji} ${p.done}/${p.total}`;
    this.huntChip.setAttribute('aria-label', `${run.hunt.title}: ${p.done} of ${p.total} found`);
  }

  private paintStar(): void {
    const { list, done } = todaysChallenges(this.finds);
    this.starBtn.textContent = `⭐ ${done.size}/${list.length}`;
    this.starBtn.classList.toggle('all-done', done.size === list.length);
  }

  private paintWalk(m: number): void {
    if (!this.settings.trail || m < 50) { this.walkNote.hidden = true; return; }
    this.walkNote.hidden = false;
    this.walkNote.textContent = `👣 ${m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km`} today`;
  }

  private startLocation(): void {
    onFix(async (fix, error) => {
      if (!fix) {
        if (error) this.locationNote(error);
        return;
      }
      this.locationNote(null);
      this.map.showMe(fix);
      // Not while a spot is being picked: the target sits at the map's centre, and following would move it.
      if (this.settings.follow && !document.body.classList.contains('picking')) this.map.follow(fix);
      if (this.settings.trail && (await addToTrail(fix))) {
        const t = await loadToday();
        this.map.setTrail(t.points, true);
        this.paintWalk(trailLengthM(t));
      }
    });
    startGps();
  }

  private async capture(existing?: Find, at?: { lat: number; lon: number }): Promise<void> {
    sounds.tap();
    closeShapeCard();
    closeSpotTool();
    // Changing a find works on its pictures too, which are read only now (Field Mapper's getFeature, hydrated).
    const full = existing ? await getFullFind(existing.id) : undefined;
    if (existing && !full) return;
    startCapture({
      settings: this.settings,
      profile: this.profile,
      hunt: () => {
        const run = activeRun(this.runs);
        return run ? { title: run.hunt.title, emoji: run.hunt.emoji, open: openItems(run, this.liveIds()) } : null;
      },
      save: (f, items) => this.saveNew(f, items),
      update: f => this.updateFind(f),
      pickOnMap: start => pickOnMap(this.map, start),
    }, full, at);
  }

  private tickCount(): number {
    return this.profile.tickChecks?.length ?? 0;
  }

  /** "Done exploring": what today held, then the tick check. */
  private async endAdventure(): Promise<void> {
    sounds.tap();
    const today = localDay(new Date().toISOString());
    const n = this.finds.filter(f => localDay(f.createdAt) === today).length;
    const t = await loadToday();
    const m = this.settings.trail ? trailLengthM(t) : 0;
    const walked = m >= 50 ? ` and walked ${m < 1000 ? `${Math.round(m / 10) * 10} metres` : `${(m / 1000).toFixed(1)} kilometres`}` : '';
    const summary = n ? `What an adventure! Today you found ${n} ${n === 1 ? 'thing' : 'things'}${walked}.` : walked ? `What an adventure! Today you${walked.replace(' and', '')}.` : '';
    this.openTickCheckScreen(summary);
  }

  private openTickCheckScreen(summary?: string): void {
    openTickCheck({
      settings: this.settings,
      done: async () => {
        const before = this.tickCount();
        this.profile = await saveProfile({ ...this.profile, tickChecks: recordCheck(this.profile.tickChecks, new Date().toISOString()) });
        this.profiles = this.profiles.map(p => (p.id === this.profile.id ? this.profile : p));
        const earned = newlyEarned([], [], undefined, { tickChecks: before }, { tickChecks: this.tickCount() });
        for (const b of earned) {
          setTimeout(() => { sounds.badge(); toast(`${b.emoji} New badge: ${b.title}!`, 4000); say(`You earned the ${b.title} badge!`); }, 1800);
        }
      },
    }, summary);
  }

  private huntsDone(): number {
    return this.runs.filter(r => r.status === 'done').length;
  }

  private async saveNew(full: FullFind, huntItems: string[]): Promise<void> {
    const before = this.finds.map(toBadgeFind);
    const huntsBefore = this.huntsDone();
    const challengesBefore = todaysChallenges(this.finds).done;
    const extrasBefore = this.badgeExtras();
    const f = await saveFind(full);
    this.everyFind.unshift(f);
    this.finds.unshift(f);

    let news = null;
    const run = activeRun(this.runs);
    if (run && huntItems.length) {
      // The capture screen pre-ticks what the find meets; what the explorer left ticked is the answer.
      const next = tick(run, huntItems, f.id, this.liveIds(), new Date().toISOString());
      await saveHuntRun(next);
      this.replaceRun(next);
      news = { run: next, ticked: run.hunt.items.filter(i => huntItems.includes(i.id)), completed: next.status === 'done' };
    }

    const earned = newlyEarned(before, this.finds.map(toBadgeFind), undefined, { ...extrasBefore, huntsCompleted: huntsBefore }, this.badgeExtras());
    const { list, done } = todaysChallenges(this.finds);
    const newly = list.filter(c => done.has(c.id) && !challengesBefore.has(c.id));
    this.paintFinds();
    this.paintStar();
    this.paintHunt();
    this.paintQuick();
    celebrate(this.screenHost(), f, earned, newly, typeof f.lat === 'number', news);
  }

  private async updateFind(full: FullFind): Promise<void> {
    this.replaceFind(await saveFind(full));
  }


  private replaceFind(f: Find): void {
    this.everyFind = this.everyFind.map(x => (x.id === f.id ? f : x));
    this.scopeToProfile();
    this.refresh();
  }

  private replaceRun(next: HuntRun): void {
    this.everyRun = this.everyRun.some(r => r.id === next.id) ? this.everyRun.map(r => (r.id === next.id ? next : r)) : [...this.everyRun, next];
    this.scopeToProfile();
  }

  private huntHost(): HuntHost {
    return {
      settings: this.settings,
      profile: this.profile,
      runs: () => this.runs,
      customHunts: () => this.custom,
      liveFindIds: () => this.liveIds(),
      start: async hunt => {
        const run: HuntRun = { id: uid(), profileId: this.profile.id, hunt, startedAt: new Date().toISOString(), found: {}, status: 'active' };
        await saveHuntRun(run);
        this.replaceRun(run);
        this.paintHunt();
      },
      stop: async (run, switching) => {
        const next: HuntRun = { ...run, status: 'stopped', finishedAt: new Date().toISOString() };
        await saveHuntRun(next);
        this.replaceRun(next);
        this.paintHunt();
        // Stopping a hunt usually means heading home; switching to another does not.
        if (!switching && this.settings.tickReminder && (await askYesNo('Done exploring? Let\'s do a tick check!', '🕷️ Tick check', 'Not now', 'go'))) {
          this.openTickCheckScreen();
        }
      },
      saveCustom: async hunt => {
        await saveCustomHunt(hunt);
        this.custom = [hunt, ...this.custom.filter(x => x.id !== hunt.id)];
      },
      deleteCustom: async id => {
        await deleteCustomHunt(id);
        this.custom = this.custom.filter(x => x.id !== id);
      },
      startCapture: () => void this.capture(),
    };
  }

  private openHuntsScreen(): void {
    sounds.tap();
    openHunts(this.huntHost());
  }

  /**
   * Quick finds, ported from Field Mapper's Quick Entry bar (`ui/QuickEntryBar.ts`: labelled pills that capture in one
   * tap): a small row above "I found something!", for an explorer who turned it on in My buttons (`quickFor`: the
   * kinds they picked, or the kinds they find most). A tap
   * opens the camera; the photo is saved as a find of that kind at the steadied GPS fix taken at the tap, with
   * nothing else asked — the rest can be added from the sticker book. One row, so it costs the map one row.
   */
  private paintQuick(): void {
    if (!this.quickRow) return;
    const kinds = quickFor(this.profile.quick, this.finds);
    const on = kinds.length > 0;
    this.quickRow.hidden = !on;
    document.documentElement.classList.toggle('has-quick', on);
    if (!on) return;
    this.quickRow.replaceChildren(
      h('span', { class: 'quick-label', 'aria-hidden': 'true' }, '📸'),
      ...kinds.map(id => {
        const q = quickFace(id);
        return h('button', { class: 'quick-chip', style: `--cat:${q.colour}`, 'aria-label': `Quick find: take a photo, saved as ${q.label}`, onclick: () => this.quickFind(id) },
          kindIcon(q, 'quick-emoji'), h('span', { class: 'quick-word' }, q.label));
      }),
    );
    requestAnimationFrame(() => fitQuickWords(this.quickRow));
  }

  private quickFind(category: Find['category']): void {
    sounds.tap();
    // The place is where the explorer was when they tapped (steadied while the camera is open), not where they are
    // after framing the shot.
    const atTap = steadyNow();
    const settled = atTap?.unsettled ? steadiedFix() : Promise.resolve(atTap);
    // The camera must open from inside the tap, or a phone refuses it.
    const input = h('input', { type: 'file', accept: 'image/*', capture: 'environment', hidden: true }) as HTMLInputElement;
    input.addEventListener('change', async () => {
      const file = input.files?.[0];
      input.remove();
      if (!file) return;
      try {
        const blob = await downscale(file, 1600);
        const fix = (await settled) ?? atTap;
        const full: FullFind = {
          id: uid(), profileId: this.profile.id, createdAt: new Date().toISOString(), category,
          colours: [], pictures: [{ id: uid(), kind: 'photo', blob }], voices: [],
          thumb: await downscale(blob, 240, 0.8).catch(() => undefined),
          ...(fix ? { lat: fix.lat, lon: fix.lon, accuracy: Math.round(fix.accuracy), placeBy: 'gps' as const } : {}),
        };
        // The hunt items it plainly meets count, as the capture screen would have ticked them.
        const run = activeRun(this.runs);
        const probe = toBadgeFind({ ...full, pictures: [{ id: '', kind: 'photo' }] } as unknown as Find);
        const items = run ? openItems(run, this.liveIds()).filter(i => meetsRule(i, probe)).map(i => i.id) : [];
        await this.saveNew(full, items);
      } catch {
        sounds.oops();
        toast('Oh no, that picture did not save. Try again?');
      }
    });
    document.body.append(input);
    input.click();
  }

  private refresh(): void {
    window.dispatchEvent(new Event(FINDS_CHANGED));
    this.paintQuick();
    this.map.clearFinds();
    this.paintFinds();
    this.paintSketches();
    this.paintSpots();
    this.paintPlots();
    if (this.recBtn) this.drawWalks();
    this.paintStar();
    this.paintHunt();
  }

  private screenHost(): ScreenHost {
    return {
      settings: this.settings,
      profile: this.profile,
      finds: () => this.finds,
      everyFind: () => this.everyFind,
      // The explorer exploring now first, then the others in the order they were added.
      explorers: () => [this.profile, ...this.profiles.filter(p => p.id !== this.profile.id)]
        .map(p => ({ id: p.id, name: p.name || 'Explorer', face: this.faceOf(p) })),
      everyoneOnMap: () => this.everyoneOnMap(),
      showOnMap: f => typeof f.lat === 'number' && this.map.flyTo(f.lat, f.lon!),
      remove: async f => {
        await deleteFind(f.id);
        this.everyFind = this.everyFind.filter(x => x.id !== f.id);
        this.scopeToProfile();
        this.refresh();
      },
      favourites: () => this.profile.favourites ?? [],
      lovedBy: id => lovedBy(this.profiles, id).map(p => ({ id: p.id, name: p.name || 'Explorer', face: this.faceOf(p) })),
      toggleFavourite: async id => {
        const p = await this.profileHost().save(toggleFavourite(this.profile, id));
        return isFavourite(p, id);
      },
      media: id => getFindMedia(id),
      editFind: f => void this.capture(f),
      startCapture: () => void this.capture(),
      openHunts: () => this.openHuntsScreen(),
      huntsCompleted: () => this.huntsDone(),
      tickChecks: () => this.tickCount(),
      badgeExtras: () => this.badgeExtras(),
      tickCheck: () => this.openTickCheckScreen(),
      openWalks: () => openWalks(this.walkHost()),
      openSpots: () => openSpots(this.spotHost()),
      openPlots: this.canPlot() || this.plots().length ? () => openPlots(this.plotHost()) : undefined,
    };
  }

  private profileHost(): ProfileHost {
    return {
      profiles: () => this.profiles,
      active: () => this.profile,
      findCount: id => this.everyFind.filter(f => (f.profileId ?? this.profiles[0]?.id) === id).length,
      favourites: p => favouriteFinds(p, this.everyFind),
      switchTo: id => this.switchTo(id),
      save: async p => {
        p = await saveProfile(p);
        this.profiles = this.profiles.some(x => x.id === p.id) ? this.profiles.map(x => (x.id === p.id ? p : x)) : [...this.profiles, p];
        if (p.id === this.profile.id) {
          this.profile = p;
          this.scopeToProfile();
          this.applySettingsToChrome();
        }
        window.dispatchEvent(new Event('scout-profiles-changed'));
        return p;
      },
      remove: async p => {
        await deleteProfile(p.id);
        this.profiles = this.profiles.filter(x => x.id !== p.id);
        this.everyFind = this.everyFind.filter(f => f.profileId !== p.id);
        this.everyRun = this.everyRun.filter(r => r.profileId !== p.id);
        this.everyWalk = this.everyWalk.filter(w => w.profileId !== p.id);
        this.everySketch = this.everySketch.filter(x => x.profileId !== p.id);
        this.everySpot = this.everySpot.filter(x => x.profileId !== p.id);
        if (this.profile.id === p.id && this.profiles[0]) await this.switchTo(this.profiles[0].id);
        else { this.scopeToProfile(); this.refresh(); }
      },
      openCrew: () => openCrew(this.screenHost()),
      toggleMode: () => this.toggleMode(),
      openLook: () => openLook(this.profile, p => this.profileHost().save(p)),
      openButtons: () => openMyButtons(this.profile, p => this.profileHost().save(p), () => quickKinds(this.finds, MAX_QUICK), id => this.toolOffered(id)),
      openHelp: () => openHelp(this.profile.guide),
    };
  }

  private async openGrownUpCorner(): Promise<void> {
    if (!(await askGrownUp('Settings, explorers, species lists, saving finds to a file and deleting them are in here.'))) return;
    openGrownUps({
      settings: this.settings,
      allFinds: () => this.everyFind,
      allWalks: () => this.everyWalk,
      allSketches: () => this.everySketch,
      allSpots: () => this.everySpot,
      profiles: this.profileHost(),
      applySettings: async s => {
        this.settings = s;
        await saveSettings(s);
        this.applyAudio();
        this.applyWakeLock();
        this.applySettingsToChrome();
        const t = await loadToday();
        this.map.setTrail(t.points, s.trail);
        this.paintWalk(s.trail ? trailLengthM(t) : 0);
        this.drawWalks();
      },
      deleteAll: async () => {
        await deleteAllFinds();
        this.everyFind = [];
        this.everyRun = [];
        this.everyWalk = [];
        this.everySketch = [];
        this.everySpot = [];
        this.scopeToProfile();
        this.refresh();
        this.map.setTrail([], false);
        this.paintWalk(0);
      },
    });
  }
}

/**
 * Seats a map button on the rail (a round button, its short word) or in the bottom bar (a bar button like the old
 * fixed ones, its whole word). Only the look changes: the element, its listener and its lit state stay.
 */
function seatTool(btn: HTMLElement, t: RailTool, inBar: boolean): void {
  btn.classList.toggle('round-btn', !inBar);
  btn.classList.toggle('rail-btn', !inBar);
  btn.classList.toggle('nav-btn', inBar);
  btn.classList.toggle('bar-btn', inBar);
  if (t.short) railWord(btn, inBar ? t.word : t.short);
}

/** A side-rail button: its picture and, under it, its word (Field Mapper's `tool-btn-label`). */
function railButton(emoji: string, word: string, label: string, onclick: () => void, cls = ''): HTMLElement {
  return h('button', { class: `round-btn rail-btn ${cls}`, 'aria-label': label, onclick },
    h('span', { class: 'rail-emoji', 'aria-hidden': 'true' }, emoji), h('span', { class: 'rail-word', 'aria-hidden': 'true' }, word));
}

function railLabel(btn: HTMLElement, emoji: string, word: string): void {
  btn.querySelector('.rail-emoji')!.textContent = emoji;
  railWord(btn, word);
}

function railWord(btn: HTMLElement, word: string): void {
  btn.querySelector('.rail-word')!.textContent = word;
}

/**
 * Quick-find words a size smaller, a step at a time down to 11 px, until each fits its chip: wide letters (Chunky,
 * Pixel's capitals) and a narrow phone would otherwise cut "Mushroom" short. The … is the last resort, not the first.
 */
function fitQuickWords(row: HTMLElement): void {
  const words = [...row.querySelectorAll<HTMLElement>('.quick-word')];
  words.forEach(w => { w.style.fontSize = ''; });
  if (row.hidden || !words.length) return;
  for (let size = 13; size >= 11; size--) {
    const over = words.filter(w => w.scrollWidth > w.clientWidth + 0.5);
    if (!over.length) return;
    over.forEach(w => { w.style.fontSize = `${size}px`; });
  }
}
