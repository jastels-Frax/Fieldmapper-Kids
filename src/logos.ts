import { OZONE, ADVENTURES, OBSERVATIONS, FOR_KIDS, type Lettering } from './logoPaths.ts';

/**
 * The OZONE for Kids logo, as our own constant SVG markup (the only kind that may go through innerHTML, as the
 * buddies do). Two variants, one per default-able look: `ozone` — Scout the Survey Squirrel in Fraxinus OZONE's
 * sun-and-hills badge over the OZONE wordmark — and `journal`, the Field Journal's paper label. Both carry a
 * subtitle chosen by age tier (`subtitleFor`). The badge alone is the app icon (`scripts/gen-icons.mjs`).
 * Colours are OZONE's (sampled from GPS2026felt's `ozone_logo_splash.png` and wordmark); the lettering is outlines
 * (`logoPaths.ts`). Pure.
 */
export type LogoId = 'ozone' | 'journal';
export type Subtitle = 'adventures' | 'observations';

const FUR = '#c9722e', FUR_DARK = '#9c5220', CREAM = '#f8e6c4', INK = '#3a2414';
const CAP = '#8b5a2b', CAP_RIM = '#a9733a', CAP_INK = '#6a4420';
const VEST = '#f47b20', VEST_EDGE = '#c75a10', STRIPE = '#d3e14a';
const TEAL = '#0b5160', LIME = '#a0cc3f', LEAF = '#65962b';
const SERIF = `'Iowan Old Style','Palatino Linotype',Palatino,'Book Antiqua',Georgia,serif`;

/** The scales of the acorn cap: two sets of slanted lines, clipped to the cap. */
function capScales(): string {
  let d = '';
  for (let x = 20; x <= 190; x += 11) d += `M${x} 36 l-34 60 M${x - 10} 36 l34 60 `;
  return d;
}

/**
 * Scout the Survey Squirrel, head and shoulders, in a 200 × 200 box: the acorn-cap helmet and the orange field vest
 * he wears in the storybook. Drawn flat for a logo; the painted Scout is scoutArt.ts. `uid` keeps the clip id unique.
 */
export function scoutBust(uid: string): string {
  return `<g>
  <path d="M132 200 C 190 200, 216 150, 206 108 C 199 78, 170 58, 150 68 C 137 75, 136 92, 147 98 C 160 92, 172 108, 166 134 C 160 160, 146 184, 124 200 Z" fill="${FUR_DARK}"/>
  <path d="M189 110 C 194 140, 182 170, 158 192" fill="none" stroke="#b96a2c" stroke-width="9" stroke-linecap="round"/>
  <path d="M52 200 C 52 160, 74 146, 100 146 C 126 146, 148 160, 148 200 Z" fill="${FUR}"/>
  <path d="M80 200 C 80 172, 88 156, 100 156 C 112 156, 120 172, 120 200 Z" fill="${CREAM}"/>
  <path d="M54 200 C 54 166, 68 151, 88 148 L 99 188 L 99 200 Z" fill="${VEST}"/>
  <path d="M146 200 C 146 166, 132 151, 112 148 L 101 188 L 101 200 Z" fill="${VEST}"/>
  <path d="M71 200 C 71 180, 75 165, 83 154 M129 200 C 129 180, 125 165, 117 154" fill="none" stroke="${STRIPE}" stroke-width="8"/>
  <path d="M88 148 L 99 188 V 200 M112 148 L 101 188 V 200" fill="none" stroke="${VEST_EDGE}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M46 112 C 40 84, 66 62, 100 62 C 134 62, 160 84, 154 112 C 162 126, 150 150, 128 154 C 112 162, 88 162, 72 154 C 50 150, 38 126, 46 112 Z" fill="${FUR}"/>
  <ellipse cx="78" cy="110" rx="15" ry="16" fill="#e9b271"/>
  <ellipse cx="122" cy="110" rx="15" ry="16" fill="#e9b271"/>
  <path d="M66 133 C 66 117, 84 113, 100 119 C 116 113, 134 117, 134 133 C 134 148, 118 156, 100 156 C 82 156, 66 148, 66 133 Z" fill="${CREAM}"/>
  <ellipse cx="79" cy="110" rx="8.5" ry="10.5" fill="${INK}"/>
  <ellipse cx="121" cy="110" rx="8.5" ry="10.5" fill="${INK}"/>
  <circle cx="82" cy="105.5" r="3.2" fill="#fff"/>
  <circle cx="124" cy="105.5" r="3.2" fill="#fff"/>
  <path d="M92 122 C 96 119, 104 119, 108 122 C 107 128, 103 131, 100 131 C 97 131, 93 128, 92 122 Z" fill="${INK}"/>
  <path d="M100 131 V 138 M100 138 C 96 144, 89 144, 86 140 M100 138 C 104 144, 111 144, 114 140" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
  <clipPath id="${uid}-cap"><path d="M54 86 C 50 38, 150 38, 146 86 C 122 94, 78 94, 54 86 Z"/></clipPath>
  <path d="M96 46 C 95 37, 98 30, 105 27 L 110 32 C 105 35, 104 40, 104 46 Z" fill="${CAP_INK}"/>
  <path d="M54 86 C 50 38, 150 38, 146 86 C 122 94, 78 94, 54 86 Z" fill="${CAP}"/>
  <path d="${capScales()}" clip-path="url(#${uid}-cap)" fill="none" stroke="${CAP_INK}" stroke-width="1.5"/>
  <path d="M44 82 C 44 75, 53 74, 56 78 C 80 87, 120 87, 144 78 C 147 74, 156 75, 156 82 C 156 94, 130 100, 100 100 C 70 100, 44 94, 44 82 Z" fill="${CAP_RIM}"/>
  <path d="M46 80 C 34 58, 40 36, 50 26 C 62 38, 70 58, 70 78 C 62 84, 52 84, 46 80 Z" fill="${FUR}"/>
  <path d="M51 74 C 45 60, 47 46, 52 38 C 58 48, 62 60, 62 74 Z" fill="${FUR_DARK}"/>
  <path d="M154 80 C 166 58, 160 36, 150 26 C 138 38, 130 58, 130 78 C 138 84, 148 84, 154 80 Z" fill="${FUR}"/>
  <path d="M149 74 C 155 60, 153 46, 148 38 C 142 48, 138 60, 138 74 Z" fill="${FUR_DARK}"/>
</g>`;
}

/** The inside of the badge on a 360 × 360 field: OZONE's rising sun and layered hills, with Scout in front of the sun. */
function badgeScene(uid: string): string {
  return `<rect width="360" height="360" fill="#07628c"/>
  <circle cx="180" cy="176" r="176" fill="#1f7f9e"/>
  <circle cx="180" cy="176" r="148" fill="#3c9eaf"/>
  <circle cx="180" cy="176" r="122" fill="#7fbcb8"/>
  <circle cx="180" cy="176" r="98" fill="#b7d5c1"/>
  <circle cx="180" cy="176" r="78" fill="#fce5b0"/>
  <circle cx="180" cy="176" r="58" fill="#fdf3dc"/>
  <path d="M0 172 C 40 150, 78 146, 112 170 C 150 196, 200 200, 236 178 C 276 154, 320 160, 360 184 V 360 H 0 Z" fill="#7fa53a"/>
  <path d="M196 196 C 236 160, 290 156, 360 186 V 360 H 190 Z" fill="#a7bb35"/>
  <path d="M0 196 C 50 176, 110 190, 150 214 C 190 236, 240 228, 360 200 V 360 H 0 Z" fill="#3f7339"/>
  <g transform="translate(55 26) scale(1.25)">${scoutBust(uid)}</g>
  <path d="M0 268 C 60 244, 130 250, 190 272 C 250 294, 310 280, 360 262 V 360 H 0 Z" fill="#0b5747"/>
  <path d="M0 300 C 70 280, 140 292, 200 310 C 260 326, 320 316, 360 300 V 360 H 0 Z" fill="#0a5f7a"/>
  <path d="M0 330 C 80 314, 160 326, 220 338 C 280 348, 330 342, 360 334 V 360 H 0 Z" fill="#02487c"/>`;
}

/**
 * The badge on its own (viewBox 360): the round `disc`, or for app icons the scene filling a `rounded` square or the
 * whole `square` (a maskable icon, and iOS's, which rounds the corners itself).
 */
export function badgeSvg(uid = 'lg', shape: 'disc' | 'rounded' | 'square' = 'disc'): string {
  const clip = shape === 'disc' ? '<circle cx="180" cy="180" r="172"/>' : `<rect width="360" height="360" rx="${shape === 'rounded' ? 79 : 0}"/>`;
  return `<svg viewBox="0 0 360 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="OZONE for Kids: Scout the squirrel in front of a rising sun over green hills">
  <clipPath id="${uid}-disc">${clip}</clipPath>
  <g clip-path="url(#${uid}-disc)">${badgeScene(uid)}</g>
</svg>`;
}

/** An acorn, where the OZONE wordmark has its lime dot: the cap sits on the rule and the nut hangs under it. */
function acorn(x: number, y: number, s: number): string {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-11 -2 C -11 12, -5 20, 0 23 C 5 20, 11 12, 11 -2 Z" fill="${LIME}"/>
    <path d="M-13 -3 C -13 -12, 13 -12, 13 -3 C 8 0, -8 0, -13 -3 Z" fill="${LEAF}"/>
    <path d="M0 -10 C 0 -14, 3 -16, 5 -17" fill="none" stroke="${LEAF}" stroke-width="2.4" stroke-linecap="round"/>
  </g>`;
}

/** The wordmark's rule: teal at the ends through green to yellow-lime at the middle, thin at the tips. `w` wide, centred on y. */
function rule(uid: string, x: number, y: number, w: number): string {
  const k = w / 760;
  const stops = [[0, '#16738b'], [0.16, '#258c86'], [0.26, '#5db073'], [0.37, '#9eca4b'], [0.46, '#dbdf3a'], [0.54, '#e2e135'], [0.63, '#b3d245'], [0.74, '#7fc064'], [0.84, '#32917c'], [1, '#146b83']];
  return `<linearGradient id="${uid}-rule" x1="0" y1="0" x2="1" y2="0">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>
  <path transform="translate(${x} ${y}) scale(${k})" d="M0 0 C 60 -3.6, 150 -4.2, 380 -4.2 C 610 -4.2, 700 -3.6, 760 0 C 700 3.6, 610 4.2, 380 4.2 C 150 4.2, 60 3.6, 0 0 Z" fill="url(#${uid}-rule)"/>`;
}

/** Lettering scaled by k, centred on x, with its baseline (for OZONE, its top) at y. */
function letters(l: Lettering, x: number, y: number, k: number, fill: string): string {
  // The traced wordmark's counters are separate outlines (even-odd); a font's overlapping strokes must not be.
  const rule = l === OZONE ? ' fill-rule="evenodd"' : '';
  return `<path transform="translate(${(x - (l.w * k) / 2).toFixed(1)} ${y}) scale(${k})" d="${l.d}" fill="${fill}"${rule}/>`;
}

const SUBTITLES: Record<Subtitle, { text: string; path: Lettering }> = {
  adventures: { text: 'Environmental Adventures', path: ADVENTURES },
  observations: { text: 'Environmental Observations', path: OBSERVATIONS },
};

/** What the subtitle says for an age tier: Observations for the teen tier, Adventures for everyone else. */
export function subtitleFor(tier: string | undefined): Subtitle {
  return tier === 'surveyor' ? 'observations' : 'adventures';
}

export function subtitleText(sub: Subtitle): string {
  return SUBTITLES[sub].text;
}

/** The OZONE look's logo: the badge over the OZONE wordmark, "for Kids" and the subtitle. viewBox 520 × 478. */
function ozoneLogo(sub: Subtitle): string {
  const s = SUBTITLES[sub];
  return `<svg viewBox="0 0 520 478" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="OZONE for Kids. ${s.text}">
  <clipPath id="lg-disc"><circle cx="180" cy="180" r="172"/></clipPath>
  <g transform="translate(155 0) scale(0.5833)"><g clip-path="url(#lg-disc)">${badgeScene('lg')}</g></g>
  ${letters(OZONE, 260, 226, 520 / 760, TEAL)}
  ${rule('lg', 0, 352, 520)}
  ${acorn(260, 351, 1.15)}
  ${letters(FOR_KIDS, 260, 426, 50 / 60, '#3f7339')}
  ${letters(s.path, 260, 468, 21 / 20, TEAL)}
</svg>`;
}

/** The Field Journal's logo: a paper label in OZONE ink, Scout beside the name. viewBox 560 × 330. */
function journalLogo(sub: Subtitle): string {
  const s = SUBTITLES[sub];
  return `<svg viewBox="0 0 560 330" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="OZONE for Kids. ${s.text}">
  <linearGradient id="lg-paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7efd9"/><stop offset="1" stop-color="#eadbb4"/></linearGradient>
  <rect x="8" y="8" width="544" height="314" rx="24" fill="url(#lg-paper)" stroke="${TEAL}" stroke-width="5"/>
  <rect x="21" y="21" width="518" height="288" rx="15" fill="none" stroke="${TEAL}" stroke-width="1.6" stroke-dasharray="7 6"/>
  <g transform="translate(36 46) scale(1.05)">${scoutBust('lg')}</g>
  <path d="M40 256 H 520" fill="none" stroke="${TEAL}" stroke-width="2.4" stroke-linecap="round"/>
  ${letters(OZONE, 394, 58, 248 / 760, TEAL)}
  ${rule('lg', 270, 134, 248)}
  ${acorn(394, 133, 0.9)}
  <text x="394" y="212" text-anchor="middle" font-family="${SERIF}" font-style="italic" font-size="46" fill="#4a3826">for Kids</text>
  ${letters(s.path, 280, 291, 1, TEAL)}
</svg>`;
}

export const LOGOS: Record<LogoId, { label: string; svg: (sub: Subtitle) => string }> = {
  ozone: { label: 'OZONE', svg: ozoneLogo },
  journal: { label: 'Field Journal', svg: journalLogo },
};

/** The logo the opening screen shows for a look: the journal's label in the Field Journal, the OZONE badge otherwise. */
export function logoFor(theme: string): LogoId {
  return theme === 'journal' ? 'journal' : 'ozone';
}
