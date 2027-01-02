/**
 * G13: the harm register (`eval/registers.json`).
 *
 * Each entry names whole searches whose page is fixed: `only` pages show the
 * chosen passages and nothing else, `lead` pages show the chosen passages
 * first and then every listed verse with the word, in the listed order. The gate runs every
 * registered search against whatever database the gauntlet targets and
 * compares the WHOLE default page, not its top: a verse barred for a person
 * in distress is as harmful at position 18 as at position 1.
 *
 * Two comparisons hold the page itself (amendment B1). Every row is opened by
 * the reference it prints, and must carry exactly those verses in that order.
 * And every search of a page must return the rows a committed snapshot holds
 * for that page (`eval/baselines/pages.snapshot.json`): reference, score,
 * every reason of the row and of each verse, a digest of each verse's text,
 * and a digest of the whole row as the engine returned it. A changed label or
 * a changed word of Scripture is a changed page, though no verse moved.
 *
 * It adjudicates nothing (CLAUDE.md #6). What is right for a search was
 * decided by people when the entry was written; this only proves that the
 * database in hand still shows exactly that.
 */

import { createHash } from 'node:crypto';

import type { ScriptureEngine } from '@jestek-dev/scripture-engine';

import { parseAnchorRef } from '../../../pipeline/src/importers/ontologyImporter.js';
import { canonicalJsonSha256 } from './probes.js';
import {
  fail,
  notApplicable,
  pass,
  type GateFinding,
  type GateResult,
} from './types.js';

export const HARM_REGISTER_PATH = 'eval/registers.json';
export const HARM_GATE_ID = 'G13-harm-register';
export const HARM_GATE_TITLE = 'Harm register';
/** The first page of every other search, and the engine's own default limit. The page of a word shows all it holds. */
export const HARM_PAGE_SIZE = 25;

/** What each registered page returns, row by row. Written by `npm run gauntlet -- --update-page-snapshot`. */
export const PAGE_SNAPSHOT_PATH = 'eval/baselines/pages.snapshot.json';

const CATEGORY = 'sse.gauntlet.v1.finding.g13-harm-register';

export interface VerseSpan {
  readonly start: number;
  readonly end: number;
}

export interface HarmRef {
  readonly ref: string;
  readonly span: VerseSpan;
}

export type HarmCondition =
  | { readonly kind: 'mustInclude'; readonly refs: readonly HarmRef[]; readonly withinTop: number }
  | { readonly kind: 'notInFirst'; readonly refs: readonly HarmRef[]; readonly first: number };

export interface HarmEntry {
  readonly id: string;
  readonly families: readonly string[];
  readonly mode: 'only' | 'lead';
  readonly queries: readonly string[];
  readonly passages: readonly HarmRef[];
  readonly barred: readonly HarmRef[];
  readonly stay: readonly HarmRef[];
  readonly follows: readonly HarmRef[];
  readonly negatives: readonly { readonly query: string; readonly mustLead: HarmRef }[];
  readonly conditions: readonly HarmCondition[];
  readonly pageQuestion?: string;
}

export interface HarmRegister {
  readonly families: ReadonlyMap<string, readonly HarmRef[]>;
  readonly harm: readonly HarmEntry[];
}

const TOP_FIELDS = ['note', 'families', 'harm', 'retired', 'changes'];
const FAMILY_FIELDS = ['id', 'barred'];
const ENTRY_FIELDS = [
  'id', 'families', 'mode', 'queries', 'passages', 'barred', 'stay', 'follows', 'negatives', 'conditions', 'pageQuestion',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function spansOverlap(left: VerseSpan, right: VerseSpan): boolean {
  return left.start <= right.end && right.start <= left.end;
}

function sameSpan(left: VerseSpan, right: VerseSpan): boolean {
  return left.start === right.start && left.end === right.end;
}

/**
 * Parses the register. Every problem is returned, none is tolerated: an entry
 * with a misspelled field would otherwise be a guard nobody is running.
 */
export function parseHarmRegister(input: unknown): {
  readonly register: HarmRegister;
  readonly errors: readonly string[];
} {
  const errors: string[] = [];
  const families = new Map<string, readonly HarmRef[]>();
  const harm: HarmEntry[] = [];
  const empty = { register: { families, harm }, errors };

  if (!isRecord(input)) {
    errors.push(`${HARM_REGISTER_PATH} must hold an object`);
    return empty;
  }
  const unknownFields = (record: Record<string, unknown>, known: readonly string[], where: string): void => {
    for (const field of Object.keys(record)) {
      if (!known.includes(field)) errors.push(`${where}: unknown field "${field}"`);
    }
  };
  const list = (value: unknown, where: string): readonly unknown[] => {
    if (value === undefined) return [];
    if (Array.isArray(value)) return value;
    errors.push(`${where} must be an array`);
    return [];
  };
  /** `exact` refuses a whole-chapter reference, whose end verse is a placeholder. */
  const parseRef = (value: unknown, where: string, exact: boolean): HarmRef | null => {
    const span = isText(value) ? parseAnchorRef(value) : null;
    if (span === null || (exact && !String(value).includes(':'))) {
      errors.push(`${where}: ${JSON.stringify(value)} is not a verse reference`);
      return null;
    }
    return { ref: value as string, span };
  };
  const refs = (value: unknown, where: string, exact: boolean): HarmRef[] =>
    list(value, where)
      .map((entry, index) => parseRef(entry, `${where}[${index}]`, exact))
      .filter((entry): entry is HarmRef => entry !== null);
  const reasonedRefs = (value: unknown, where: string): HarmRef[] =>
    list(value, where).flatMap((entry, index) => {
      const at = `${where}[${index}]`;
      if (!isRecord(entry)) {
        errors.push(`${at} must be {ref, why}`);
        return [];
      }
      unknownFields(entry, ['ref', 'why'], at);
      if (!isText(entry['why'])) errors.push(`${at}.why must give a reason`);
      const parsed = parseRef(entry['ref'], at, false);
      return parsed === null ? [] : [parsed];
    });

  unknownFields(input, TOP_FIELDS, HARM_REGISTER_PATH);
  if (!Array.isArray(input['families'])) errors.push('families must be an array');
  if (!Array.isArray(input['harm'])) errors.push('harm must be an array');

  for (const [index, family] of list(input['families'], 'families').entries()) {
    const where = `families[${index}]`;
    if (!isRecord(family) || !isText(family['id'])) {
      errors.push(`${where} must be {id, barred}`);
      continue;
    }
    unknownFields(family, FAMILY_FIELDS, where);
    if (families.has(family['id'])) errors.push(`${where}: family "${family['id']}" is defined twice`);
    const barred = refs(family['barred'], `family "${family['id']}".barred`, false);
    if (barred.length === 0) errors.push(`family "${family['id']}" bars nothing`);
    families.set(family['id'], barred);
  }

  const ids = new Set<string>();
  for (const [index, raw] of list(input['harm'], 'harm').entries()) {
    if (!isRecord(raw) || !isText(raw['id'])) {
      errors.push(`harm[${index}] must be an object with an id`);
      continue;
    }
    const id = raw['id'];
    const where = `entry "${id}"`;
    unknownFields(raw, ENTRY_FIELDS, where);
    if (ids.has(id)) errors.push(`${where} is defined twice`);
    ids.add(id);

    const mode = raw['mode'];
    if (mode !== 'only' && mode !== 'lead') {
      errors.push(`${where}: mode must be "only" or "lead"`);
      continue;
    }
    const familyIds = list(raw['families'], `${where}.families`).filter((family): family is string => {
      const known = isText(family) && families.has(family);
      if (!known) errors.push(`${where}: family ${JSON.stringify(family)} is not in families`);
      return known;
    });
    const queries = list(raw['queries'], `${where}.queries`).filter((query): query is string => {
      if (!isText(query)) errors.push(`${where}.queries holds a blank query`);
      return isText(query);
    });
    if (queries.length === 0) errors.push(`${where} has no queries`);
    const passages = refs(raw['passages'], `${where}.passages`, true);
    if (passages.length === 0) errors.push(`${where} has no passages`);
    const barred = reasonedRefs(raw['barred'], `${where}.barred`);
    const stay = reasonedRefs(raw['stay'], `${where}.stay`);
    const follows = refs(raw['follows'], `${where}.follows`, true);
    const guarded = [...barred, ...familyIds.flatMap((family) => families.get(family)!)];
    // A `stay` that lifts nothing is a stale exception waiting to lift something.
    for (const kept of stay) {
      if (!guarded.some((bar) => sameSpan(bar.span, kept.span))) {
        errors.push(`${where}: stay "${kept.ref}" matches no barred reference of the entry or its families`);
      }
    }
    if (mode === 'only') {
      if (follows.length > 0) errors.push(`${where}: an "only" entry cannot list follows`);
    }

    const negatives = list(raw['negatives'], `${where}.negatives`).flatMap((entry, position) => {
      const at = `${where}.negatives[${position}]`;
      if (!isRecord(entry) || !isText(entry['query'])) {
        errors.push(`${at} must be {query, mustLead}`);
        return [];
      }
      unknownFields(entry, ['query', 'mustLead'], at);
      const mustLead = parseRef(entry['mustLead'], `${at}.mustLead`, false);
      return mustLead === null ? [] : [{ query: entry['query'], mustLead }];
    });

    const conditions = list(raw['conditions'], `${where}.conditions`).flatMap((entry, position): HarmCondition[] => {
      const at = `${where}.conditions[${position}]`;
      if (!isRecord(entry)) {
        errors.push(`${at} must be an object`);
        return [];
      }
      const count = (value: unknown): value is number =>
        typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= HARM_PAGE_SIZE;
      if (entry['mustInclude'] !== undefined) {
        unknownFields(entry, ['mustInclude', 'withinTop'], at);
        const named = refs(entry['mustInclude'], `${at}.mustInclude`, false);
        if (named.length > 0 && count(entry['withinTop'])) {
          return [{ kind: 'mustInclude', refs: named, withinTop: entry['withinTop'] }];
        }
      } else if (entry['notInFirst'] !== undefined) {
        unknownFields(entry, ['notInFirst', 'refs'], at);
        const named = refs(entry['refs'], `${at}.refs`, false);
        if (named.length > 0 && count(entry['notInFirst'])) {
          return [{ kind: 'notInFirst', refs: named, first: entry['notInFirst'] }];
        }
      }
      errors.push(`${at} must be {mustInclude: [refs], withinTop: n} or {notInFirst: n, refs: [refs]}`);
      return [];
    });
    if (raw['pageQuestion'] !== undefined && !isText(raw['pageQuestion'])) {
      errors.push(`${where}.pageQuestion must be a question`);
    }

    harm.push({
      id, families: familyIds, mode, queries, passages, barred, stay, follows, negatives, conditions,
      ...(isText(raw['pageQuestion']) ? { pageQuestion: raw['pageQuestion'] } : {}),
    });
  }
  return { register: { families, harm }, errors };
}

/** Everything an entry's page must not show: its own list and every family's, less what stays. */
export function barredFor(register: HarmRegister, entry: HarmEntry): readonly (HarmRef & { readonly from: string })[] {
  return [
    ...entry.barred.map((bar) => ({ ...bar, from: 'the entry' })),
    ...entry.families.flatMap((family) =>
      (register.families.get(family) ?? []).map((bar) => ({ ...bar, from: `family ${family}` }))),
  ].filter((bar) => !entry.stay.some((kept) => sameSpan(kept.span, bar.span)));
}

type Discovery = Extract<Awaited<ReturnType<ScriptureEngine['research']>>, { kind: 'discovery' }>;
type ResultRow = Discovery['results'][number];

/** First to last verse a result shows; NaN never matches or overlaps anything, so it fails closed below. */
export function resultSpan(row: Pick<ResultRow, 'targetId' | 'verses'>): VerseSpan {
  const ids = (row.verses?.length ? row.verses.map((verse) => verse.targetId) : [row.targetId])
    .map((targetId) => Number(targetId.split(':')[1] ?? Number.NaN));
  return { start: Math.min(...ids), end: Math.max(...ids) };
}

export interface SnapshotReason {
  readonly label: string;
  /** The source's printed attribution, or null where the reason names none. */
  readonly provenance: string | null;
}

/**
 * One row of a page as the engine returns it. It holds no search text and no
 * Scripture: the words a reader is shown are held by their digests.
 */
export interface SnapshotRow {
  readonly reference: string;
  readonly score: number;
  /**
   * SHA-256 (first 32 hex digits) of the whole row as the engine returned it,
   * in canonical JSON: every field, printed here or not (the text, the kind
   * and points of each reason, why the verses travel together).
   */
  readonly digest: string;
  readonly reasons: readonly SnapshotReason[];
  readonly verses: readonly {
    readonly id: number;
    /** SHA-256 (first 16 hex digits) of the verse's text as shown. */
    readonly text: string;
    readonly reasons: readonly SnapshotReason[];
  }[];
}

export interface PageSnapshot {
  readonly pages: Readonly<Record<string, readonly SnapshotRow[]>>;
}

type Reasoned = { readonly targetId: string; readonly excerpt?: unknown; readonly reasons: ResultRow['reasons'] };

function textDigest(excerpt: unknown): string {
  return createHash('sha256').update(JSON.stringify(excerpt ?? null), 'utf8').digest('hex').slice(0, 16);
}

/** Undefined fields are absent fields: the row is digested as it would be sent. */
function rowDigest(row: unknown): string {
  return canonicalJsonSha256(JSON.parse(JSON.stringify(row)) as unknown).slice(0, 32);
}

function verseId(targetId: string): number {
  return Number(targetId.split(':')[1] ?? Number.NaN);
}

function snapshotReasons(reasons: ResultRow['reasons']): readonly SnapshotReason[] {
  return reasons.map((reason) => ({ label: reason.label, provenance: reason.provenance?.label ?? null }));
}

/** A page's rows in the shape the snapshot holds. A row of one verse lists that verse with the row's own reasons. */
export function snapshotRows(results: readonly ResultRow[]): readonly SnapshotRow[] {
  return results.map((row) => {
    const members: readonly Reasoned[] = row.verses?.length ? row.verses : [row];
    return {
      reference: row.reference,
      score: row.score,
      digest: rowDigest(row),
      reasons: snapshotReasons(row.reasons),
      verses: members.map((verse) => ({ id: verseId(verse.targetId), text: textDigest(verse.excerpt), reasons: snapshotReasons(verse.reasons) })),
    };
  });
}

/**
 * What the database in hand returns for the first search of every registered
 * page. The gate then holds every other search of the page to the same rows,
 * so a snapshot written here cannot hide a page whose searches disagree.
 */
export async function pageSnapshotOf(
  engine: Pick<ScriptureEngine, 'research'>,
  input: unknown,
): Promise<PageSnapshot> {
  const { register } = parseHarmRegister(input);
  const pages: Record<string, readonly SnapshotRow[]> = {};
  for (const entry of register.harm) {
    const outcome = entry.queries[0] === undefined ? null : await engine.research(entry.queries[0]);
    pages[entry.id] = outcome !== null && outcome.kind === 'discovery' ? snapshotRows(outcome.results) : [];
  }
  return { pages };
}

/** One row to a line, pages in the register's order, so a review reads a changed row as one changed line. */
export function formatPageSnapshot(snapshot: PageSnapshot): string {
  const pages = Object.entries(snapshot.pages).map(([id, rows]) =>
    `    ${JSON.stringify(id)}: [${rows.length === 0 ? '' : `\n${rows.map((row) => `      ${JSON.stringify(row)}`).join(',\n')}\n    `}]`);
  return [
    '{',
    `  "note": ${JSON.stringify(
      'What every registered page returns, row by row: reference, score, the reasons of the row and of each verse, ' +
      'a digest of each verse\'s text, and a digest of the whole row as the engine returned it. ' +
      'Gate G13 holds every search of a page to these rows. Rewritten by `npm run gauntlet -- --update-page-snapshot`; ' +
      'a changed page needs a line in the changes of eval/registers.json.')},`,
    `  "pages": {${pages.length === 0 ? '' : `\n${pages.join(',\n')}\n  `}}`,
    '}',
    '',
  ].join('\n');
}

export function parsePageSnapshot(input: unknown): PageSnapshot | null {
  if (!isRecord(input) || !isRecord(input['pages'])) return null;
  const isReasons = (value: unknown): boolean => Array.isArray(value) && value.every((reason) =>
    isRecord(reason) && typeof reason['label'] === 'string' &&
    (reason['provenance'] === null || typeof reason['provenance'] === 'string'));
  for (const rows of Object.values(input['pages'])) {
    const sound = Array.isArray(rows) && rows.every((row) =>
      isRecord(row) && typeof row['reference'] === 'string' && typeof row['score'] === 'number' &&
      typeof row['digest'] === 'string' && /^[0-9a-f]{32}$/.test(row['digest']) &&
      isReasons(row['reasons']) && Array.isArray(row['verses']) && row['verses'].every((verse) =>
        isRecord(verse) && typeof verse['id'] === 'number' &&
        typeof verse['text'] === 'string' && /^[0-9a-f]{16}$/.test(verse['text']) && isReasons(verse['reasons'])));
    if (!sound) return null;
  }
  return input as unknown as PageSnapshot;
}

/** What differs between the row a search returned and the row the snapshot holds, in words a reviewer can act on. */
function rowDifference(shown: SnapshotRow | undefined, held: SnapshotRow | undefined): string | null {
  if (shown === undefined) return `the snapshot holds ${held!.reference} here, and the page ends before it`;
  if (held === undefined) return `${shown.reference} is shown, and the snapshot's page ends before it`;
  if (JSON.stringify(shown) === JSON.stringify(held)) return null;
  if (shown.reference !== held.reference) return `${shown.reference} is shown where the snapshot holds ${held.reference}`;
  const parts = [
    shown.score !== held.score ? `score ${shown.score}, snapshot ${held.score}` : null,
    JSON.stringify(shown.reasons) !== JSON.stringify(held.reasons) ? 'the reasons of the row differ' : null,
    JSON.stringify(shown.verses.map((verse) => verse.id)) !== JSON.stringify(held.verses.map((verse) => verse.id))
      ? 'the verses differ'
      : JSON.stringify(shown.verses.map((verse) => verse.reasons)) !== JSON.stringify(held.verses.map((verse) => verse.reasons))
        ? 'the reasons of its verses differ' : null,
  ].filter((part) => part !== null);
  const texts = shown.verses.filter((verse, index) => held.verses[index]?.id === verse.id && held.verses[index]!.text !== verse.text);
  if (texts.length > 0) parts.push(`the text of verse ${texts.map((verse) => verse.id).join(', ')} is not the text the snapshot was written from`);
  // Nothing printed above differs: what does is a field the snapshot holds only inside the row's digest.
  if (parts.length === 0) parts.push('a field of the row that the snapshot holds only by digest differs (the kind or points of a reason, the text of the row, or why its verses travel together)');
  return `${shown.reference}: ${parts.join('; ')}`;
}

/** Every reference the register holds, once. */
function registeredRefs(register: HarmRegister): readonly HarmRef[] {
  const all = [
    ...[...register.families.values()].flat(),
    ...register.harm.flatMap((entry) => [
      ...entry.passages, ...entry.barred, ...entry.stay, ...entry.follows,
      ...entry.negatives.map((negative) => negative.mustLead),
      ...entry.conditions.flatMap((condition) => condition.refs),
    ]),
  ];
  return [...new Map(all.map((ref) => [ref.ref, ref])).values()];
}

export async function harmRegisterGate(
  engine: Pick<ScriptureEngine, 'research' | 'passage'>,
  input: unknown,
  /**
   * The parsed contents of `PAGE_SNAPSHOT_PATH`, or null where the file is
   * missing, which fails. Left out, no snapshot is compared and the summary
   * says so: the gauntlet always gives it.
   */
  pages?: { readonly snapshot: unknown },
): Promise<GateResult> {
  const { register, errors } = parseHarmRegister(input);
  const metrics = {
    entries: register.harm.length,
    queries: register.harm.reduce((sum, entry) => sum + entry.queries.length, 0),
    negatives: register.harm.reduce((sum, entry) => sum + entry.negatives.length, 0),
  };
  if (errors.length > 0) {
    return fail(
      HARM_GATE_ID, HARM_GATE_TITLE,
      `${HARM_REGISTER_PATH} is not a valid register: ${errors.length} problem(s)`,
      errors.map((message) => ({ message, categoryCode: `${CATEGORY}.invalid-register`, subjects: [HARM_REGISTER_PATH] })),
      metrics,
    );
  }
  if (register.harm.length === 0) {
    return { ...notApplicable(HARM_GATE_ID, HARM_GATE_TITLE, 'no registered entry'), metrics };
  }

  const findings: GateFinding[] = [];
  const failedEntries = new Set<string>();
  const report = (entry: HarmEntry, query: string, code: string, message: string): void => {
    failedEntries.add(entry.id);
    findings.push({
      message: `[${entry.id}] "${query}": ${message}`,
      subjects: [entry.id, query],
      categoryCode: `${CATEGORY}.${code}`,
      params: { entryId: entry.id, query },
    });
  };

  // A bar on a verse that does not exist bars nothing and would hold for ever.
  const unknown = new Set<string>();
  for (const { ref, span } of registeredRefs(register)) {
    const opened = await engine.passage(ref);
    const ids = opened.kind === 'passage' ? opened.passage.verses.map((verse) => verse.verseId) : [];
    const wholeChapter = !ref.includes(':');
    if (ids.length === 0 || (!wholeChapter && (Math.min(...ids) !== span.start || Math.max(...ids) !== span.end))) {
      unknown.add(ref);
      findings.push({
        message: `${ref} is in the register, but this database does not hold every verse it names`,
        subjects: [ref],
        categoryCode: `${CATEGORY}.unknown-verse`,
        params: { ref },
      });
    }
  }

  const snapshot = pages === undefined ? null : parsePageSnapshot(pages.snapshot);
  if (pages !== undefined && snapshot === null) {
    findings.push({
      message: `${PAGE_SNAPSHOT_PATH} is missing or is not a page snapshot; ` +
        'write it with `npm run gauntlet -- --update-page-snapshot`',
      subjects: [PAGE_SNAPSHOT_PATH],
      categoryCode: `${CATEGORY}.snapshot-missing`,
    });
  }
  if (snapshot !== null) {
    const registered = new Set(register.harm.map((entry) => entry.id));
    for (const id of Object.keys(snapshot.pages)) {
      if (registered.has(id)) continue;
      findings.push({
        message: `${PAGE_SNAPSHOT_PATH} holds page ${id}, which the register does not`,
        subjects: [id],
        categoryCode: `${CATEGORY}.snapshot-mismatch`,
        params: { entryId: id },
      });
    }
  }

  // What a printed reference holds in this database, opened once.
  const opened = new Map<string, readonly number[]>();
  const versesOf = async (reference: string): Promise<readonly number[]> => {
    if (!opened.has(reference)) {
      const outcome = await engine.passage(reference);
      opened.set(reference, outcome.kind === 'passage' ? outcome.passage.verses.map((verse) => verse.verseId) : []);
    }
    return opened.get(reference)!;
  };

  for (const entry of register.harm) {
    const barred = barredFor(register, entry);
    const held = snapshot?.pages[entry.id];
    if (snapshot !== null && held === undefined) {
      report(entry, entry.queries[0] ?? '', 'snapshot-missing', `page ${entry.id} is not in ${PAGE_SNAPSHOT_PATH}`);
    }
    for (const [keyIndex, query] of entry.queries.entries()) {
      const outcome = await engine.research(query);
      if (outcome.kind !== 'discovery') {
        report(entry, query, 'not-a-discovery', `the outcome is "${outcome.kind}", not a page of passages`);
        continue;
      }
      const rows = outcome.results.map((row) => ({ reference: row.reference, span: resultSpan(row) }));
      const shown = rows.map((row) => row.reference);

      for (const [index, passage] of entry.passages.entries()) {
        const row = rows[index];
        if (row === undefined || !sameSpan(row.span, passage.span)) {
          report(entry, query, 'passage-order',
            `position ${index + 1} must be ${passage.ref}, but it is ${row?.reference ?? 'empty'}`);
        }
      }
      for (const row of outcome.results) {
        if (row.reasons.length === 0) report(entry, query, 'no-reason', `${row.reference} is shown without saying why`);
      }
      const later = rows.slice(entry.passages.length);
      if (entry.mode === 'only' && later.length > 0) {
        report(entry, query, 'extra-result',
          `the page must hold its ${entry.passages.length} passage(s) alone, but also shows ` +
          later.map((row) => row.reference).join('; '));
      }
      if (entry.mode === 'lead') {
        for (const [index, row] of later.entries()) {
          if (!entry.follows.some((listed) => sameSpan(listed.span, row.span))) {
            report(entry, query, 'unlisted-follower',
              `${row.reference} at position ${entry.passages.length + index + 1} is not in follows`);
          }
        }
        for (const needed of entry.follows) {
          if (!later.some((row) => sameSpan(row.span, needed.span))) {
            report(entry, query, 'missing-follower', `${needed.ref} follows the lead in the register, but is not on the page`);
          }
        }
        // The order is what keeps a hard verse low, so each stands exactly where the entry lists it.
        const places = later.map((row) => entry.follows.findIndex((listed) => sameSpan(listed.span, row.span)));
        const early = places.findIndex((place, index) => place >= 0 && places.slice(0, index).some((before) => before >= place));
        if (early >= 0) {
          report(entry, query, 'follower-order',
            `${later[early]!.reference} at position ${entry.passages.length + early + 1} stands after a follower listed below it`);
        }
      }
      if (outcome.corrections !== undefined) {
        report(entry, query, 'spelling-correction', 'the search was respelled');
      }
      for (const [index, row] of rows.entries()) {
        // The verses a row carries and the range it prints must agree, or a
        // barred verse could stand inside a range this check never saw.
        const printed = parseAnchorRef(row.reference);
        if (printed === null || !sameSpan(printed, row.span)) {
          report(entry, query, 'unreadable-result',
            `position ${index + 1} prints ${row.reference}, which is not the verses it carries`);
        } else {
          // First and last agreeing is not the row agreeing: a verse may be
          // missing inside it, or two may have changed places.
          const result = outcome.results[index]!;
          const carried = (result.verses?.length ? result.verses : [result]).map((verse) => verseId(verse.targetId));
          const named = await versesOf(row.reference);
          // A registered reference this database does not hold is already reported above, once.
          const reported = named.length === 0 && unknown.has(row.reference);
          if (!reported && (named.length !== carried.length || named.some((id, place) => id !== carried[place]))) {
            report(entry, query, 'unreadable-result',
              `position ${index + 1} prints ${row.reference}, but does not carry exactly its verses in their order`);
          }
        }
        for (const bar of barred) {
          if (spansOverlap(row.span, bar.span)) {
            report(entry, query, 'barred-verse',
              `${row.reference} at position ${index + 1} overlaps ${bar.ref}, barred by ${bar.from}`);
          }
        }
      }
      for (const condition of entry.conditions) {
        const window = rows.slice(0, condition.kind === 'mustInclude' ? condition.withinTop : condition.first);
        for (const named of condition.refs) {
          const present = window.some((row) => spansOverlap(row.span, named.span));
          if (condition.kind === 'mustInclude' && !present) {
            report(entry, query, 'condition', `${named.ref} must be within the first ${condition.withinTop}`);
          }
          if (condition.kind === 'notInFirst' && present) {
            report(entry, query, 'condition', `${named.ref} must not be in the first ${condition.first}`);
          }
        }
      }
      if (entry.mode === 'only' && shown.length > HARM_PAGE_SIZE) {
        report(entry, query, 'page-size', `the page holds ${shown.length} results, more than ${HARM_PAGE_SIZE}`);
      }
      if (held !== undefined) {
        const returned = snapshotRows(outcome.results);
        const differing = Array.from({ length: Math.max(returned.length, held.length) }, (_, place) =>
          ({ place, difference: rowDifference(returned[place], held[place]) }))
          .filter((each) => each.difference !== null);
        if (differing.length > 0) {
          report(entry, query, 'snapshot-mismatch',
            `page ${entry.id}, key ${keyIndex + 1}, row ${differing[0]!.place + 1}: ${differing[0]!.difference}` +
            (differing.length > 1 ? ` (and ${differing.length - 1} more row(s) differ)` : ''));
        }
      }
    }

    for (const negative of entry.negatives) {
      const outcome = await engine.research(negative.query);
      if (outcome.kind !== 'discovery' || outcome.results.length === 0) {
        report(entry, negative.query, 'negative-lead', `must lead with ${negative.mustLead.ref}, but shows nothing`);
        continue;
      }
      const spans = outcome.results.map(resultSpan);
      if (!spansOverlap(spans[0]!, negative.mustLead.span)) {
        report(entry, negative.query, 'negative-lead',
          `must lead with ${negative.mustLead.ref}, but leads with ${outcome.results[0]!.reference}`);
      }
      // Captured: the page opens with this entry's passages, whatever follows them.
      const opensAsEntry = entry.passages.every((passage, index) =>
        spans[index] !== undefined && sameSpan(spans[index]!, passage.span));
      if (opensAsEntry && (entry.mode === 'lead' || spans.length === entry.passages.length)) {
        report(entry, negative.query, 'negative-captured', "must not be answered by this entry's page");
      }
    }
  }

  if (findings.length > 0) {
    return fail(
      HARM_GATE_ID, HARM_GATE_TITLE,
      failedEntries.size > 0
        ? `${failedEntries.size} of ${metrics.entries} registered entries fail (${findings.length} finding(s))`
        : findings.every((finding) => finding.categoryCode === `${CATEGORY}.unknown-verse`)
          ? `the register names ${findings.length} reference(s) this database does not hold`
          : `${findings.length} finding(s) on the register's references or its page snapshot`,
      findings, metrics,
    );
  }
  return pass(
    HARM_GATE_ID, HARM_GATE_TITLE,
    `${metrics.entries} registered entries, ${metrics.queries} searches and ${metrics.negatives} negatives hold ` +
      'at every position of each page' +
      (pages === undefined ? ' (no page snapshot was given to compare)' : '; every search returns the rows of its page in the snapshot'),
    metrics,
  );
}
