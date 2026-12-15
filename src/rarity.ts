import type { SpeciesStatus } from './types.ts';

/**
 * Is a species rare? A find named as one gets the big celebration (screens.ts `celebrate`). The rule is Field
 * Mapper's: `inventory/conservationStatus.consStatusOf`, which its `inventoryCore.isSoCI`, its inventory report and
 * its map's species-at-risk ring all use. Keep the two in step. A species is rare when ANY of these says so:
 *   - a provincial S-rank of S3 or rarer (S1, S2, S3; a range or a seasonal part after it counts by its first part:
 *     S3S4, S2?B, S1B,S4N);
 *   - a listing under the province's own act (Endangered, Threatened, Vulnerable, Special Concern, Extirpated,
 *     Extinct; Not at Risk and Data Deficient are not listings);
 *   - any status under Canada's Species at Risk Act (endangered, threatened, special concern, extirpated);
 *   - a COSEWIC assessment that it is at risk (the national committee's finding, which comes before a SARA listing).
 * A status given population by population (`E,SC`) counts when any part does. The statuses come from ACCDC through
 * Field Mapper's species lists, and are kept on the find when the species is picked (`SpeciesPick.status`), the way
 * Field Mapper keeps a species record by value on an observation. Pure.
 */

const SARA_LISTED = /^(E|T|SC|X|XT|Endangered|Threatened|Special Concern|Extirpated)$/i;
const PROVINCIAL_LISTED = /^(Endangered|Threatened|Vulnerable|Special Concern|Extirpated|Extinct)$/i;
const COSEWIC_AT_RISK = /^(E|T|SC|X|XT|Endangered|Threatened|Special Concern|Extirpated|Extinct)$/i;
const RARE_RANK = /^S[123]($|[^0-9])/;

/** The parts of a status (`E,SC` → E and SC), trimmed. */
function parts(v?: string): string[] {
  return (v ?? '').split(/[,;/]/).map(p => p.trim()).filter(Boolean);
}

/** The first part of a status that a pattern accepts. */
function firstOf(v: string | undefined, re: RegExp): string | undefined {
  return parts(v).find(p => re.test(p));
}

/** Field Mapper's `isSoCI` (via `consStatusOf`): rank, provincial listing, SARA or COSEWIC, as above. */
export function isSoCI(rank?: string, provincial?: string, sara?: string, cosewic?: string): boolean {
  return RARE_RANK.test(rank || '') || !!firstOf(provincial, PROVINCIAL_LISTED) || !!firstOf(sara, SARA_LISTED) ||
    !!firstOf(cosewic, COSEWIC_AT_RISK);
}

/** A national status code (SARA or COSEWIC) in words: endangered, threatened… */
function nationalWords(code: string): string {
  switch (code.toUpperCase()) {
    case 'E': case 'ENDANGERED': return 'endangered';
    case 'T': case 'THREATENED': return 'threatened';
    case 'SC': case 'SPECIAL CONCERN': return 'of special concern';
    case 'EXTINCT': return 'extinct: gone for good';
    default: return 'extirpated: gone from the wild in Canada';
  }
}

/** A Species at Risk Act status in words, or undefined when there is none (Not at Risk and Data Deficient are none). */
export function saraWords(code?: string): string | undefined {
  const c = firstOf(code, SARA_LISTED);
  return c ? nationalWords(c) : undefined;
}

/** A COSEWIC assessment in words, or undefined when it does not say at risk (Not at Risk, Data Deficient, Candidate). */
export function cosewicWords(code?: string): string | undefined {
  const c = firstOf(code, COSEWIC_AT_RISK);
  return c ? nationalWords(c) : undefined;
}

/** Is a picked species rare? A name the explorer typed themselves carries no status, so never is. */
export function isRare(s?: SpeciesStatus): boolean {
  return !!s && isSoCI(s.rank, s.prov, s.sara, s.cosewic);
}

/** What a list species carries into a pick: its statuses, or undefined when it has none. */
export function statusOf(sp: { r?: string; p?: string; f?: string; a?: string; w?: string }): SpeciesStatus | undefined {
  const s: SpeciesStatus = {
    ...(sp.r ? { rank: sp.r } : {}),
    ...(sp.p ? { prov: sp.p } : {}),
    ...(sp.f ? { sara: sp.f } : {}),
    ...(sp.a ? { cosewic: sp.a } : {}),
    ...(sp.w ? { where: sp.w } : {}),
  };
  return s.rank || s.prov || s.sara || s.cosewic ? s : undefined;
}

/**
 * Why a find is rare, in a child's words: one line for the rank, one for each list it is on. Each is true of its
 * source, and nothing is claimed that the lists do not say (no "protected by law": what a listing protects depends on
 * the species and the land). `where` is the province the list's ranks are for; a list a grown-up imported may be
 * another province's, so its finds say "this province".
 */
export function rareLines(s: SpeciesStatus): string[] {
  const where = s.where ?? 'this province';
  const Where = where[0].toUpperCase() + where.slice(1);
  const lines: string[] = [];
  const rank = s.rank ?? '';
  if (/^S[123]($|[^0-9])/.test(rank)) {
    // Every part of the rank that is ranked at all (S1–S5; SU and SNA say nothing). The rarest digit says how rare.
    const parts = rank.split(',').map(p => p.trim()).filter(p => /^S[1-5]/.test(p));
    const rare = parts.filter(p => /^S[123]/.test(p));
    const digit = Math.min(...rare.map(p => Number(p[1])));
    const few = digit === 1 ? 'Very few' : digit === 2 ? 'Only a few' : 'Not many';
    // Rare in one season only (S1B,S4N: rare as a breeder, common on the way through): say which season.
    const season = rare.length < parts.length ? /^S[123](?:S[1-5])?\??([BNM])/.exec(rare[0])?.[1] : undefined;
    if (season === 'B') lines.push(`${few} of these breed in ${where}.`);
    else if (season === 'N') lines.push(`${few} of these stay in ${where} outside the breeding season.`);
    else if (season === 'M') lines.push(`${few} of these pass through ${where} on migration.`);
    else if (digit === 1) lines.push(`One of the rarest living things in ${where}.`);
    else if (digit === 2) lines.push(`Rare in ${where}: only a few places have it.`);
    else lines.push(`Uncommon in ${where}: not many places have it.`);
  }
  const prov = firstOf(s.prov, PROVINCIAL_LISTED)?.toLowerCase();
  if (prov) {
    const word = prov === 'extirpated' ? `extirpated: thought to be gone from ${where}`
      : prov === 'extinct' ? 'extinct: gone for good'
      : prov === 'special concern' ? 'of special concern' : prov;
    lines.push(`${Where}'s list of species at risk says it is ${word}.`);
  }
  const sara = saraWords(s.sara);
  if (sara) lines.push(`Canada's list of species at risk says it is ${sara}.`);
  // COSEWIC's finding is said only where SARA says nothing: two lines saying the same thing is one too many.
  const cosewic = sara ? undefined : cosewicWords(s.cosewic);
  if (cosewic) lines.push(`Canada's wildlife experts say it is ${cosewic}.`);
  return lines;
}

/** Bramble's line under every rare find: what to do now. */
export const RARE_CARE = 'Leave it just as you found it, and tell a grown-up about it.';
