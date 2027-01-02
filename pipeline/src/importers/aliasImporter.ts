/**
 * Compiles the curated phrase/hymn alias packs (ontology/aliases/*.yaml)
 * into `curated_aliases` rows (QR-6, 0.13.0).
 *
 * Deliberately strict, like the ontology importer: every failure below is a
 * BUILD ERROR, because an alias row that silently does nothing (dangling
 * concept, unparsable range) or silently does too much (a bare-word
 * trigger, a duplicate key) is worse than one that loudly does not exist.
 *
 * The normalized key is computed with the ENGINE's `normalizedPhrase` —
 * imported, never mirrored — so the build-side key and the query-side key
 * cannot drift (the same one-tokenizer discipline the spelling index uses).
 */

import { parse as parseYaml } from 'yaml';

import {
  damerauLevenshtein, editDistanceBudget, normalizedPhrase, OPPOSITE_WORD_MARK, referenceShape, significantWords,
} from '@jestek-dev/scripture-engine/internal';
import { bookAliasRows, findBook } from '../books.js';
import { makeVerseId } from '../verseId.js';
import { parseAnchorRef } from './ontologyImporter.js';

export interface HymnAliasPackSource {
  readonly sourceId: string;
  readonly hymns?: readonly {
    readonly title?: string;
    readonly author?: string;
    readonly year?: number;
    readonly provenance?: string;
    /** XOR with `range`. */
    readonly concept?: string;
    /** XOR with `concept`; a canonical reference range like "1 Peter 2:4-7". */
    readonly range?: string;
    readonly phrases?: readonly { readonly phrase?: string; readonly weight?: number }[];
  }[];
}

/** One compiled curated_aliases row, pre-insertion. */
export interface CompiledAliasRow {
  readonly normalizedRaw: string;
  readonly title: string;
  readonly conceptId: string | null;
  readonly startVerseId: number | null;
  readonly endVerseId: number | null;
  readonly sourceId: string;
  readonly weight: number;
  /** Attribution surfaced in the chip: `Author, "Title" (year)`. */
  readonly locator: string;
  /** Present on the rows of a whole-search page, absent on a hymn row. */
  readonly page?: AliasPageFields;
}

/** The columns only a page row uses (schema v10). A `follow` row has no warrant. */
export interface AliasPageFields {
  readonly kind: 'answer' | 'follow';
  readonly mode: 'only' | 'lead';
  /** 1 to n in file order, counted apart for passages and followers. */
  readonly ordinal: number;
  readonly warrant: 'anchor' | 'torrey' | 'maintainer' | null;
  readonly warrantConcept: string | null;
  readonly warrantStartVerseId: number | null;
  readonly warrantEndVerseId: number | null;
  readonly warrantSource: string | null;
  readonly warrantLocator: string | null;
  /** Both readers confirmed that the warranting theme's subject is the search's. */
  readonly sameSubject: boolean;
  readonly themeConcept: string | null;
  /**
   * A follower of a word's page: the synonyms of the word it prints, as `locator` lists the word's own forms, and
   * after them the words of the opposite meaning it prints, each behind `OPPOSITE_WORD_MARK`.
   */
  readonly similarWords: string | null;
}

/** The one order rows are written, read and hashed in: key, kind, place, range. Never rowid. */
export function compareAliasRows(a: CompiledAliasRow, b: CompiledAliasRow): number {
  const text = (left: string, right: string): number => (left < right ? -1 : left > right ? 1 : 0);
  return text(a.normalizedRaw, b.normalizedRaw)
    || text(a.page?.kind ?? 'hymn', b.page?.kind ?? 'hymn')
    || (a.page?.ordinal ?? 0) - (b.page?.ordinal ?? 0)
    || (a.startVerseId ?? 0) - (b.startVerseId ?? 0)
    || (a.endVerseId ?? 0) - (b.endVerseId ?? 0);
}

export interface CompiledAliases {
  /** Rows sorted by normalizedRaw (code units) — the deterministic insert order. */
  readonly rows: readonly CompiledAliasRow[];
  readonly citedSourceIds: readonly string[];
  readonly errors: readonly string[];
}

/**
 * A compiled concept-lexicon phrase, as the ontology importer emits it:
 * `normalized` is the space-joined significant-token form. Structurally
 * compatible with `CompiledLexiconEntry`, so callers pass
 * `ontology.lexicon` straight through.
 */
export interface ConceptLexiconPhrase {
  readonly conceptId: string;
  readonly normalized: string;
}

/** Order-insensitive significant-token-set key for the double-chip guard. */
function tokenSetKey(tokens: readonly string[]): string {
  return [...tokens].sort().join(' ');
}

export function compileHymnAliases(
  files: readonly { name: string; contents: string }[],
  knownConceptIds: ReadonlySet<string>,
  conceptLexicon: readonly ConceptLexiconPhrase[],
): CompiledAliases {
  const errors: string[] = [];
  const rows: CompiledAliasRow[] = [];
  const citedSourceIds = new Set<string>();
  const seenKeys = new Map<string, string>();

  // Alias+lexicon double-chip guard (P5.5 critique defect 1; superset
  // extension per the P5.6-round critique), indexed up front: for each
  // concept, the significant-token SETS of its lexicon phrases. A query
  // that equals an alias phrase tokenizes to significantWords(phrase); when
  // that set CONTAINS a lexicon phrase's set for the SAME concept (equality
  // included), the concept-match step hands the concept an authoritative
  // concept_anchor chip — full-parity when the sets are equal (40 points),
  // coverage-discounted when the alias tokens are a strict superset (~23–36
  // points) — AND the alias step files a second full-strength chip under
  // the same family for the same curated fact: 62–80 same-family points on
  // one claim, clearing exact_phrase's 60-point ceiling either way
  // (demonstrated live: the set-equal doctored row at 80.00, the strict-
  // superset "great is thy faithfulness tonight" at 62.86). The evidence
  // hierarchy's bound must hold by construction, not by editorial memory,
  // so such a row is refused here, fail-closed. Overlap that is NOT
  // containment (the lexicon phrase has a token the alias lacks) stays
  // accepted: the lexicon phrase then cannot fully match the alias-equal
  // query, so no second authoritative chip lands on the same fact. (Static
  // by necessity: a spelling-corrected token stream is bed-dependent and
  // out of an importer's reach; the shipped rule covers the direct-token
  // path the hazard was demonstrated on.)
  const lexiconTokenSetsByConcept = new Map<
    string,
    { readonly tokens: ReadonlySet<string>; readonly normalized: string }[]
  >();
  for (const entry of conceptLexicon) {
    const tokens = new Set(entry.normalized.split(' ').filter(Boolean));
    if (tokens.size === 0) continue;
    const perConcept = lexiconTokenSetsByConcept.get(entry.conceptId) ?? [];
    perConcept.push({ tokens, normalized: entry.normalized });
    lexiconTokenSetsByConcept.set(entry.conceptId, perConcept);
  }

  for (const file of [...files].sort((a, b) => (a.name < b.name ? -1 : 1))) {
    let parsed: HymnAliasPackSource;
    try {
      parsed = parseYaml(file.contents) as HymnAliasPackSource;
    } catch (error) {
      errors.push(`${file.name}: YAML parse failed — ${(error as Error).message}`);
      continue;
    }
    if (!parsed?.sourceId || typeof parsed.sourceId !== 'string') {
      errors.push(`${file.name}: missing required 'sourceId'`);
      continue;
    }

    for (const hymn of parsed.hymns ?? []) {
      const title = typeof hymn.title === 'string' ? hymn.title.trim() : '';
      if (!title) {
        errors.push(`${file.name}: hymn entry missing required 'title'`);
        continue;
      }
      // Public-domain discipline: provenance is per-row DATA, not folklore.
      if (typeof hymn.author !== 'string' || !hymn.author.trim()) {
        errors.push(`${file.name}: "${title}" missing required 'author'`);
        continue;
      }
      if (typeof hymn.year !== 'number' || !Number.isInteger(hymn.year)) {
        errors.push(`${file.name}: "${title}" missing required integer 'year'`);
        continue;
      }
      if (typeof hymn.provenance !== 'string' || !hymn.provenance.trim()) {
        errors.push(`${file.name}: "${title}" missing required 'provenance'`);
        continue;
      }

      // Exactly one target — the schema XOR, enforced before any row exists.
      const hasConcept = hymn.concept !== undefined;
      const hasRange = hymn.range !== undefined;
      if (hasConcept === hasRange) {
        errors.push(
          `${file.name}: "${title}" must target exactly one of 'concept' or 'range' ` +
            `(has ${hasConcept ? 'both' : 'neither'})`,
        );
        continue;
      }
      let conceptId: string | null = null;
      let startVerseId: number | null = null;
      let endVerseId: number | null = null;
      if (hasConcept) {
        conceptId = String(hymn.concept);
        if (!knownConceptIds.has(conceptId)) {
          errors.push(`${file.name}: "${title}" targets unknown concept '${conceptId}'`);
          continue;
        }
      } else {
        const range = parseAnchorRef(String(hymn.range));
        if (!range) {
          errors.push(
            `${file.name}: "${title}" range "${String(hymn.range)}" is not a canonical ` +
              'scripture range',
          );
          continue;
        }
        startVerseId = range.start;
        endVerseId = range.end;
      }

      if (!hymn.phrases?.length) {
        errors.push(`${file.name}: "${title}" declares no phrases`);
        continue;
      }
      for (const entry of hymn.phrases) {
        const phrase = typeof entry.phrase === 'string' ? entry.phrase : '';
        const normalizedRaw = normalizedPhrase(phrase);
        if (!normalizedRaw) {
          errors.push(`${file.name}: "${title}" phrase "${phrase}" normalizes to nothing`);
          continue;
        }
        // An alias may never become a bare-word trigger (the F5 class): a
        // one-word key would silently claim every future typed word equal to
        // it, which is the concept lexicon's job under its thin-cue rules,
        // not this table's.
        if (normalizedRaw.split(' ').length < 2) {
          errors.push(
            `${file.name}: "${title}" phrase "${phrase}" has fewer than two raw words — ` +
              'an alias may never be a bare-word trigger',
          );
          continue;
        }
        // The double-chip guard (see the index above): a concept-arm phrase
        // whose significant-token set CONTAINS a lexicon phrase of its OWN
        // target concept stacks two authoritative chips on one fact. Set
        // equality is the full-parity worst case (40 + 40 points); a strict
        // superset still stacks the full-strength alias chip on top of a
        // coverage-discounted same-family concept chip (40 + ~23–36); a
        // one-token lexicon twin inside the alias is the same hole (40 + 22).
        // Same fact, same stacking, same structural refusal.
        if (conceptId !== null) {
          const aliasTokens = new Set(significantWords(phrase));
          const contained =
            aliasTokens.size > 0
              ? lexiconTokenSetsByConcept
                  .get(conceptId)
                  ?.find((entry) => [...entry.tokens].every((token) => aliasTokens.has(token)))
              : undefined;
          if (contained !== undefined) {
            const relation = contained.tokens.size === aliasTokens.size ? 'equal' : 'contain';
            errors.push(
              `${file.name}: "${title}" phrase "${phrase}" double-chips concept ` +
                `'${conceptId}': its significant tokens (\`${tokenSetKey([...aliasTokens])}\`) ` +
                `${relation} the concept's own lexicon phrase (\`${contained.normalized}\`), so ` +
                'one query would stack an authoritative Theme chip AND a hymn chip on the ' +
                'same curated fact — breaking the evidence-hierarchy bound by construction. ' +
                'Drop the alias phrase (the lexicon already claims it) or retarget it.',
            );
            continue;
          }
        }
        const previous = seenKeys.get(normalizedRaw);
        if (previous !== undefined) {
          errors.push(
            `${file.name}: "${title}" phrase "${phrase}" duplicates the normalized key ` +
              `"${normalizedRaw}" (first defined by ${previous}) — one key, one claim`,
          );
          continue;
        }
        const weight = entry.weight ?? 1;
        if (typeof weight !== 'number' || !(weight > 0) || weight > 1) {
          errors.push(
            `${file.name}: "${title}" phrase "${phrase}" weight must be in (0, 1], got ` +
              `${String(entry.weight)}`,
          );
          continue;
        }
        seenKeys.set(normalizedRaw, `${title} (${file.name})`);
        citedSourceIds.add(parsed.sourceId);
        rows.push({
          normalizedRaw,
          title,
          conceptId,
          startVerseId,
          endVerseId,
          sourceId: parsed.sourceId,
          weight,
          locator: `${hymn.author.trim()}, "${title}" (${hymn.year})`,
        });
      }
    }
  }

  return {
    // Code-unit sorted: the deterministic insert (and rowid) order.
    rows: [...rows].sort((a, b) => (a.normalizedRaw < b.normalizedRaw ? -1 : 1)),
    citedSourceIds: [...citedSourceIds].sort(),
    errors,
  };
}

/** The file of whole-search pages, beside the hymn packs but never one of them. */
export const ANSWERS_FILE_NAME = 'answers.yaml';

/** The hymn packs of `ontology/aliases`: every YAML file but the pages'. */
export const isHymnPackName = (name: string): boolean => name.endsWith('.yaml') && name !== ANSWERS_FILE_NAME;

/** One passage's warrant, exactly one of the three (DOCTRINAL-BASIS 6.2c rule 2). */
export type AnswerWarrantSource =
  | { readonly anchor: { readonly concept: string; readonly range: string } }
  | { readonly torrey: { readonly topic: string; readonly point: string; readonly range: string } }
  | { readonly maintainer: { readonly approved: string; readonly page: string } };

export interface AnswerPassageSource {
  readonly range: string;
  readonly warrant: AnswerWarrantSource;
  /** Both readers confirmed that the `anchor` warrant's theme is about what this search is about. */
  readonly sameSubject?: true;
  /** The theme the result names; only where the passage equals an anchor of it. */
  readonly theme?: string;
}

/** One passage below the chosen ones on a word's page. */
export interface AnswerFollowSource {
  readonly range: string;
  /** Set when it stands there as a theme's own passage rather than for holding the word. */
  readonly theme?: string;
  /**
   * The theme's own passage, where the follower is wider than it (Titus 2:11-14 around the theme's 2:11-12). The
   * result then says that the passage was chosen and includes those verses, and does not credit the theme with the rest.
   */
  readonly themeRange?: string;
}

/** One form of a word's page, as it is printed in the text. */
export interface AnswerWordForm {
  readonly form: string;
  /** Why it is a form of the key, where the spelling does not show it (`grief`, `grieve`). */
  readonly why?: string;
}

/** One whole-search page as written in `ontology/aliases/answers.yaml`. */
export interface AnswerEntrySource {
  readonly id: string;
  readonly mode: 'only' | 'lead';
  readonly keys: readonly string[];
  readonly passages: readonly AnswerPassageSource[];
  readonly follow: readonly AnswerFollowSource[];
  /** A word's page: every form of the word, so that every verse holding one can be accounted for. */
  readonly wordForms: readonly AnswerWordForm[];
  /** Other words that say very nearly the same thing, each with the reason; their verses are accounted for like the word's own. */
  readonly synonyms: readonly Required<AnswerWordForm>[];
  /**
   * Words that mean the opposite of the word (`unharmed` on the page of being hurt), each with the reason their
   * verses belong on the page. Their verses are accounted for like a synonym's, and the result says "Opposite word".
   * Absent where the page lists none.
   */
  readonly oppositeWords?: readonly Required<AnswerWordForm>[];
  /** Printed words that look like a form of the word and are another word, each with the reason. */
  readonly notForms: Readonly<Record<string, string>>;
  /** Verses that hold the word (or, on an `only` page, the exact words of a search) and are not shown, each with the reason. */
  readonly leftOff: Readonly<Record<string, string>>;
  readonly oneWord: boolean;
  /** Declarations, by key: which themes a key replaces, or how it relates to a verse holding its words. */
  readonly replacesTheme: Readonly<Record<string, readonly string[]>>;
  readonly quotes: Readonly<Record<string, string>>;
  readonly notAQuotation: Readonly<Record<string, string>>;
  /** Why a key of two or more words is searched as a word (`giving up`) rather than said as a sentence. */
  readonly asWord: Readonly<Record<string, string>>;
  /** Why a single word is answered like a sentence, by its chosen passages alone: every one on an `only` page says so. */
  readonly asSentence: Readonly<Record<string, string>>;
}

const ANSWER_ENTRY_FIELDS = new Set([
  'id', 'mode', 'oneWord', 'keys', 'passages', 'follow', 'wordForms', 'leftOff', 'replacesTheme', 'quotes', 'notAQuotation',
  'asWord', 'asSentence', 'notForms', 'synonyms', 'oppositeWords',
]);

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Reads the structure of `answers.yaml`: shapes only, no corpus, ontology or
 * dataset. The build's admission rules sit on top of it; the gauntlet's
 * pairing scan needs nothing more.
 */
export function parseAnswersFile(contents: string): {
  readonly sourceId: string | null;
  readonly entries: readonly AnswerEntrySource[];
  readonly errors: readonly string[];
} {
  const errors: string[] = [];
  const entries: AnswerEntrySource[] = [];
  let parsed: unknown;
  try {
    parsed = parseYaml(contents);
  } catch (error) {
    return { sourceId: null, entries, errors: [`${ANSWERS_FILE_NAME}: YAML parse failed — ${(error as Error).message}`] };
  }
  if (!isPlainRecord(parsed) || typeof parsed['sourceId'] !== 'string' || !Array.isArray(parsed['answers'])) {
    return { sourceId: null, entries, errors: [`${ANSWERS_FILE_NAME}: must hold a sourceId and an answers list`] };
  }
  for (const field of Object.keys(parsed)) {
    if (field !== 'sourceId' && field !== 'answers') errors.push(`${ANSWERS_FILE_NAME}: unknown field "${field}"`);
  }
  const isText = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;
  for (const [index, raw] of (parsed['answers'] as unknown[]).entries()) {
    if (!isPlainRecord(raw) || !isText(raw['id'])) {
      errors.push(`${ANSWERS_FILE_NAME}: answers[${index}] must be an entry with an id`);
      continue;
    }
    const where = `${ANSWERS_FILE_NAME}: "${raw['id']}"`;
    const before = errors.length;
    for (const field of Object.keys(raw)) {
      if (!ANSWER_ENTRY_FIELDS.has(field)) errors.push(`${where}: unknown field "${field}"`);
    }
    if (raw['mode'] !== 'only' && raw['mode'] !== 'lead') errors.push(`${where}: mode must be only or lead`);
    const texts = (field: string): string[] => {
      const value = raw[field] ?? [];
      if (Array.isArray(value) && value.every(isText)) return value as string[];
      errors.push(`${where}: ${field} must be a list of text`);
      return [];
    };
    const keys = texts('keys');
    const wordForms: AnswerWordForm[] = [];
    for (const each of Array.isArray(raw['wordForms'] ?? []) ? (raw['wordForms'] ?? []) as unknown[] : [null]) {
      if (isText(each)) wordForms.push({ form: each });
      else if (isPlainRecord(each) && isText(each['form']) && isText(each['why']) && Object.keys(each).length === 2) {
        wordForms.push({ form: each['form'], why: each['why'] });
      } else errors.push(`${where}: wordForms must be a list of words, or {form, why}`);
    }
    const synonyms: Required<AnswerWordForm>[] = [];
    for (const each of Array.isArray(raw['synonyms'] ?? []) ? (raw['synonyms'] ?? []) as unknown[] : [null]) {
      if (isPlainRecord(each) && isText(each['form']) && isText(each['why']) && Object.keys(each).length === 2) {
        synonyms.push({ form: each['form'], why: each['why'] });
      } else errors.push(`${where}: synonyms must be a list of {form, why}`);
    }
    const oppositeWords: Required<AnswerWordForm>[] = [];
    for (const each of Array.isArray(raw['oppositeWords'] ?? []) ? (raw['oppositeWords'] ?? []) as unknown[] : [null]) {
      if (isPlainRecord(each) && isText(each['form']) && isText(each['why']) && Object.keys(each).length === 2) {
        oppositeWords.push({ form: each['form'], why: each['why'] });
      } else errors.push(`${where}: oppositeWords must be a list of {form, why}`);
    }
    const follow: AnswerFollowSource[] = [];
    for (const each of Array.isArray(raw['follow'] ?? []) ? (raw['follow'] ?? []) as unknown[] : [null]) {
      if (isText(each)) follow.push({ range: each });
      else if (isPlainRecord(each) && isText(each['range']) && isText(each['theme']) && Object.keys(each).length === 2) {
        follow.push({ range: each['range'], theme: each['theme'] });
      } else if (isPlainRecord(each) && isText(each['range']) && isText(each['theme']) && isText(each['themeRange']) && Object.keys(each).length === 3) {
        follow.push({ range: each['range'], theme: each['theme'], themeRange: each['themeRange'] });
      } else errors.push(`${where}: follow must be a list of references, or {range, theme}, or {range, theme, themeRange}`);
    }
    const leftOff = raw['leftOff'] ?? {};
    if (!isPlainRecord(leftOff) || !Object.values(leftOff).every(isText)) errors.push(`${where}: leftOff must map a reference to its reason`);
    const notForms = raw['notForms'] ?? {};
    if (!isPlainRecord(notForms) || !Object.values(notForms).every(isText)) errors.push(`${where}: notForms must map a word to its reason`);
    if (keys.length === 0) errors.push(`${where}: has no keys`);
    if (raw['oneWord'] !== undefined && raw['oneWord'] !== true) errors.push(`${where}: oneWord can only be true`);
    const byKey = <T>(field: string, valid: (value: unknown) => value is T): Record<string, T> => {
      const value = raw[field] ?? {};
      if (!isPlainRecord(value)) {
        errors.push(`${where}: ${field} must map a key to its declaration`);
        return {};
      }
      for (const [key, declared] of Object.entries(value)) {
        if (!keys.includes(key)) errors.push(`${where}: ${field} names "${key}", which is not one of its keys`);
        if (!valid(declared)) errors.push(`${where}: ${field} for "${key}" is malformed`);
      }
      return value as Record<string, T>;
    };
    const replacesTheme = byKey('replacesTheme', (value): value is string[] =>
      Array.isArray(value) && value.length > 0 && value.every(isText));
    const quotes = byKey('quotes', isText);
    const notAQuotation = byKey('notAQuotation', isText);
    const asWord = byKey('asWord', isText);
    const asSentence = byKey('asSentence', isText);

    const passages: AnswerPassageSource[] = [];
    for (const [position, passage] of (Array.isArray(raw['passages']) ? raw['passages'] as unknown[] : []).entries()) {
      const at = `${where}: passages[${position}]`;
      if (!isPlainRecord(passage) || !isText(passage['range'])) {
        errors.push(`${at} must have a range`);
        continue;
      }
      for (const field of Object.keys(passage)) {
        if (!['range', 'warrant', 'sameSubject', 'theme'].includes(field)) errors.push(`${at}: unknown field "${field}"`);
      }
      if (passage['sameSubject'] !== undefined
          && (passage['sameSubject'] !== true || !isPlainRecord(passage['warrant']) || passage['warrant']['anchor'] === undefined)) {
        errors.push(`${at}: sameSubject can only be true, and only beside an anchor warrant`);
      }
      if (passage['theme'] !== undefined && !isText(passage['theme'])) errors.push(`${at}: theme must be a concept id`);
      const warrant = passage['warrant'];
      const shapes: Record<string, readonly string[]> = {
        anchor: ['concept', 'range'], torrey: ['topic', 'point', 'range'], maintainer: ['approved', 'page'],
      };
      const kind = isPlainRecord(warrant) ? Object.keys(warrant)[0] : undefined;
      const body = isPlainRecord(warrant) && kind !== undefined ? warrant[kind] : undefined;
      const fields = kind === undefined ? undefined : shapes[kind];
      if (!isPlainRecord(warrant) || Object.keys(warrant).length !== 1 || fields === undefined || !isPlainRecord(body)
          || Object.keys(body).length !== fields.length || !fields.every((field) => isText(body[field]))) {
        errors.push(`${at} (${passage['range']}): needs exactly one warrant: anchor {concept, range}, ` +
          'torrey {topic, point, range} or maintainer {approved, page}');
        continue;
      }
      passages.push(passage as unknown as AnswerPassageSource);
    }
    if (!Array.isArray(raw['passages']) || raw['passages'].length === 0) errors.push(`${where}: has no passages`);
    if (errors.length > before) continue;
    entries.push({
      id: raw['id'], mode: raw['mode'] as 'only' | 'lead', keys, passages, follow, wordForms, synonyms, ...(oppositeWords.length > 0 ? { oppositeWords } : {}),
      leftOff: leftOff as Record<string, string>, notForms: notForms as Record<string, string>, oneWord: raw['oneWord'] === true, replacesTheme, quotes, notAQuotation, asWord, asSentence,
    });
  }
  return { sourceId: parsed['sourceId'], entries, errors };
}

/** The source id every page row is stored under; its manifest says how a page is made. */
export const PAGE_SOURCE_ID = 'standard-curation';
/** Ten chosen passages, and room for verses that print the search itself; more is a list, not an answer. */
const MAX_PAGE_PASSAGES = 12;
/** A longer passage is allowed only as a theme already holds it. */
const MAX_PASSAGE_VERSES = 12;

/** One line of `ontology/aliases/anchors-base.json`. */
export interface BaseAnchor {
  readonly concept: string;
  readonly range: string;
  readonly source: string;
  readonly locator: string;
}

export interface TorreyTopic {
  readonly torreyTopic: string;
  readonly points: readonly {
    readonly text: string;
    readonly refs: readonly { readonly book: string; readonly chapter: number; readonly verseStart: number; readonly verseEnd: number }[];
  }[];
}

/** Everything a page is checked against. Nothing here is optional: a missing input must stop the build. */
export interface AnswerPageInputs {
  /** `ontology/aliases/answers.yaml`. */
  readonly contents: string;
  readonly hymnKeys: ReadonlySet<string>;
  readonly knownConceptIds: ReadonlySet<string>;
  /** Lexicon phrases as written and as stored. */
  readonly lexicon: readonly { readonly conceptId: string; readonly phrase: string; readonly normalized: string }[];
  /** The corpus being built. */
  readonly verses: readonly { readonly verseId: number; readonly text: string }[];
  /** The closed set of theme anchors a page may rest on. */
  readonly baseAnchors: readonly BaseAnchor[];
  readonly torrey: {
    readonly topics: readonly TorreyTopic[];
    /** `discrepancies.json` and `review-queue.json`: entries whose references are in doubt. */
    readonly doubted: readonly { readonly topic: string; readonly point: string }[];
  };
  /** The frozen files under `ontology/aliases/approved/`, parsed. */
  readonly approved: readonly {
    readonly approved?: string;
    readonly pages?: readonly { readonly id: string; readonly searches: readonly string[]; readonly passages: readonly string[] }[];
  }[];
  /** `eval/registers.json`, parsed: what a page must never show. */
  readonly register: {
    readonly families: readonly { readonly id: string; readonly barred: readonly string[] }[];
    readonly harm: readonly {
      readonly queries: readonly string[];
      readonly families: readonly string[];
      readonly barred: readonly { readonly ref: string }[];
      readonly stay?: readonly { readonly ref: string }[];
    }[];
  };
}

type Range = { readonly start: number; readonly end: number };
const sameRange = (a: Range | null, b: Range | null): boolean => a !== null && b !== null && a.start === b.start && a.end === b.end;
const within = (inner: Range, outer: Range): boolean => inner.start >= outer.start && inner.end <= outer.end;
const overlaps = (a: Range, b: Range): boolean => a.start <= b.end && b.start <= a.end;

const BOOK_KEYS = bookAliasRows().map((row) => row.aliasKey);

/**
 * Whether the engine's reference step keeps a search: it is shaped like a
 * reference, and names a book, or is within the spelling distance of one, or
 * has the chapter:verse separator that commits it. A near miss is refused
 * whether or not the passage it suggests exists: the engine alone knows that.
 */
export function readsAsReference(key: string): boolean {
  const shape = referenceShape(key);
  if (shape === null) return false;
  return shape.explicitSeparator || shape.bookKeys.some((typed) => {
    const bound = editDistanceBudget(typed.length);
    return BOOK_KEYS.some((known) => known === typed || (bound > 0 && damerauLevenshtein(typed, known, bound) !== null));
  });
}

/** The words a printed word may be a plain ending of, by the regular spelling rules, itself among them. */
export function plainBases(word: string): readonly string[] {
  const bases = [word];
  // `robbed` and `sinning` double the last letter; `scared` does not, so it is `scare` and never `scar`.
  const undone = (stem: string): string[] => [
    `${stem}e`,
    ...(/^[^aeiou]*[aeiou][^aeiouwxy]$/.test(stem) ? [] : [stem]),
    ...(/([^aeiou])\1$/.test(stem) ? [stem.slice(0, -1)] : []),
  ];
  // `dying` is `die`: the endings that change a `y` are tried first, and may leave one letter.
  const ending = /^(.+?)(ying|ied|ies)$/.exec(word) ?? /^(.{2,}?)(ing|ed|es|s)$/.exec(word);
  if (ending === null || word.endsWith('ss')) return bases;
  const [, stem, end] = ending as unknown as [string, string, string];
  if (end === 'ying') bases.push(`${stem}y`, `${stem}ie`);
  else if (end === 'ied' || end === 'ies') bases.push(`${stem}y`, `${stem}ie`);
  else if (end === 'ing' || end === 'ed') bases.push(...undone(stem));
  else if (end === 'es') bases.push(`${stem}e`, ...(/(s|x|z|ch|sh|o)$/.test(stem) ? [stem] : []));
  else bases.push(stem);
  return bases;
}

/**
 * Whether two printed words are plainly forms of one word: the search's own
 * stem is the same, or one regular ending apart from the same base. The stem
 * alone keeps `divorce` from `divorced` and `cry` from `cried`. Neither joins
 * an irregular form (`grief`, `grieve`; `weep`, `wept`): readers look for those.
 */
const wordFamilies = new Map<string, readonly string[]>();
function wordFamily(word: string): readonly string[] {
  let family = wordFamilies.get(word);
  if (family === undefined) {
    family = [`stem ${significantWords(word)[0] ?? word}`, ...plainBases(word)];
    wordFamilies.set(word, family);
  }
  return family;
}
const sameWord = (a: string, b: string): boolean => wordFamily(a).some((name) => wordFamily(b).includes(name));

/** The verses of a range, or the first one the corpus does not hold. */
function versesOf(range: Range, present: ReadonlySet<number>, lastVerse: ReadonlyMap<number, number>): number[] | { missing: number } {
  const verses: number[] = [];
  for (let id = range.start; id <= range.end;) {
    const chapter = Math.floor(id / 1000);
    if (!present.has(id)) return { missing: id };
    verses.push(id);
    // Past a chapter's last verse the range goes on in the next one.
    id = id % 1000 >= lastVerse.get(chapter)! && chapter < Math.floor(range.end / 1000) ? (chapter + 1) * 1000 + 1 : id + 1;
  }
  return verses;
}

/** Where a word's verses went: how many hold it, and how many of those the page shows and leaves off. */
export interface WordPageCount {
  readonly id: string;
  readonly forms: readonly string[];
  readonly synonyms: readonly string[];
  /** Words of the opposite meaning the page counts; absent where it counts none. */
  readonly opposites?: readonly string[];
  /** Words set aside as other words, each with the number of verses that hold it. */
  readonly notForms: Readonly<Record<string, number>>;
  /** The verses that hold a form or a synonym, and those of them that hold the word itself. */
  readonly holding: number;
  readonly holdingWord: number;
  readonly shown: number;
  readonly leftOff: number;
}

/** Verses that one reason (`asSentence`, `notAQuotation`) speaks for: neither shown nor left off by name. */
export interface ExcusedVerses {
  readonly id: string;
  readonly search: string;
  readonly by: 'asSentence' | 'notAQuotation';
  readonly verses: number;
}

/**
 * Compiles `answers.yaml` into page rows under DOCTRINAL-BASIS 6.2c. Every
 * rule below is a build error with no warning level: a page replaces or
 * outranks everything else a search returns, so one that is wrong by any of
 * them must not exist. It is separate from the hymn path, which it never
 * touches.
 */
export function compileAnswerPages(input: AnswerPageInputs): CompiledAliases & {
  readonly wordPages: readonly WordPageCount[];
  readonly excused: readonly ExcusedVerses[];
} {
  const { sourceId, entries, errors: shapeErrors } = parseAnswersFile(input.contents);
  const errors: string[] = [...shapeErrors];
  const rows: CompiledAliasRow[] = [];
  if (sourceId !== null && sourceId !== PAGE_SOURCE_ID) errors.push(`${ANSWERS_FILE_NAME}: sourceId must be ${PAGE_SOURCE_ID}`);

  const wordPages: WordPageCount[] = [];
  const excused: ExcusedVerses[] = [];
  if (entries.length === 0) return { rows, citedSourceIds: [], errors, wordPages, excused };

  const present = new Set(input.verses.map((verse) => verse.verseId));
  const lastVerse = new Map<number, number>();
  for (const id of present) {
    const chapter = Math.floor(id / 1000);
    lastVerse.set(chapter, Math.max(lastVerse.get(chapter) ?? 0, id % 1000));
  }
  const spoken = input.verses.map((verse) => ({ verseId: verse.verseId, words: ` ${normalizedPhrase(verse.text)} ` }));
  // Which verses print each word: a page asks this of every verse for each of its forms, so the text is read once.
  const printing = new Map<string, number[]>();
  for (const [at, { words }] of spoken.entries()) {
    for (const word of new Set(words.trim().split(' '))) {
      const verses = printing.get(word);
      if (verses === undefined) printing.set(word, [at]);
      else verses.push(at);
    }
  }
  printing.delete('');
  const families = new Map<string, string[]>();
  for (const word of printing.keys()) {
    for (const name of new Set(wordFamily(word))) families.set(name, [...(families.get(name) ?? []), word]);
  }
  /** The words of the text that are the same word as this one, by `sameWord`. */
  const formsLike = (word: string): ReadonlySet<string> => new Set(wordFamily(word).flatMap((name) => families.get(name) ?? []));
  /** The verses that print any of these words, in the order of the text. */
  const versesPrinting = (some: Iterable<string>) =>
    [...new Set([...some].flatMap((word) => printing.get(word) ?? []))].sort((left, right) => left - right).map((at) => spoken[at]!);
  /** The verses that print any of these runs of words, in the order of the text. */
  const versesHolding = (forms: readonly string[]) => {
    const count = (word: string): number => printing.get(word)?.length ?? 0;
    const rarest = forms.map((form) => form.split(' ').reduce((least, word) => (count(word) < count(least) ? word : least)));
    return versesPrinting(rarest).filter((verse) => forms.some((form) => verse.words.includes(` ${form} `)));
  };
  const anchors = input.baseAnchors.map((anchor) => ({ ...anchor, span: parseAnchorRef(anchor.range) }));
  const wordings = input.lexicon.map((entry) => ({
    conceptId: entry.conceptId, asWritten: normalizedPhrase(entry.phrase), tokens: tokenSetKey(entry.normalized.split(' ').filter(Boolean)),
  }));
  const seenKeys = new Map<string, string>();
  const seenIds = new Set<string>();

  for (const entry of entries) {
    const where = `${ANSWERS_FILE_NAME}: "${entry.id}"`;
    const bad = (message: string): void => { errors.push(`${where}: ${message}`); };
    if (seenIds.has(entry.id)) bad('is used twice');
    seenIds.add(entry.id);

    // The passages, in the order the page shows them.
    if (entry.passages.length > MAX_PAGE_PASSAGES) bad(`has ${entry.passages.length} passages; a page holds at most ${MAX_PAGE_PASSAGES}`);
    const read = (ref: string): Range | null => {
      const span = parseAnchorRef(ref);
      if (span === null || !ref.includes(':')) { bad(`"${ref}" is not a passage this build can read`); return null; }
      const verses = versesOf(span, present, lastVerse);
      if (!Array.isArray(verses)) { bad(`"${ref}" names verse ${verses.missing}, which the corpus does not hold`); return null; }
      return span;
    };
    const spans = entry.passages.map((passage) => read(passage.range));
    const follows = entry.follow.map((each) => read(each.range));
    for (const [index, span] of spans.entries()) {
      if (span === null) continue;
      const twin = spans.findIndex((other, position) => position < index && other !== null && overlaps(other, span));
      if (twin >= 0) bad(`${entry.passages[index]!.range} overlaps ${entry.passages[twin]!.range}`);
    }
    // One wide range could bring in, or hide, any number of verses nobody weighed.
    for (const [index, span] of [...spans, ...follows].entries()) {
      if (span === null) continue;
      const length = (versesOf(span, present, lastVerse) as number[]).length;
      if (length > MAX_PASSAGE_VERSES && !anchors.some((anchor) => sameRange(anchor.span, span))) {
        bad(`${[...entry.passages, ...entry.follow][index]!.range} is ${length} verses; more than ${MAX_PASSAGE_VERSES} only where a base anchor is exactly that passage`);
      }
    }
    const holdsTheme = (theme: string, span: Range | null): boolean =>
      anchors.some((anchor) => anchor.concept === theme && sameRange(anchor.span, span));

    // A word's page: every verse that holds the word is shown, or left off for a stated reason.
    const forms = entry.wordForms.map((each) => normalizedPhrase(each.form));
    const synonyms = entry.synonyms.map((each) => normalizedPhrase(each.form));
    // A word of the opposite meaning is found and accounted for exactly as a synonym is; only what the result says of it differs.
    const opposites = (entry.oppositeWords ?? []).map((each) => normalizedPhrase(each.form));
    const printed = [...forms, ...synonyms, ...opposites];
    const holds = (form: string): boolean => versesHolding([form]).length > 0;
    const holding = versesHolding(printed);
    const printedIn = (span: Range, some: readonly string[]): string[] => some.filter((form) =>
      holding.some((verse) => verse.verseId >= span.start && verse.verseId <= span.end && verse.words.includes(` ${form} `)));
    const excuse = (search: string, by: ExcusedVerses['by'], some: readonly { readonly verseId: number }[]): void => {
      const named = [...spans, ...Object.keys(entry.leftOff).map(parseAnchorRef)];
      const verses = some.filter(({ verseId }) => !named.some((span) => span !== null && verseId >= span.start && verseId <= span.end)).length;
      if (verses > 0) excused.push({ id: entry.id, search, by, verses });
    };
    if (entry.mode === 'only') {
      if (entry.follow.length + printed.length + Object.keys(entry.notForms).length > 0) bad('an "only" page has nothing that follows');
      if (Object.keys(entry.asWord).length > 0) bad('asWord is for a "lead" page');
      // The rule for a word is that the verses holding it, or a very similar one, follow; a word that departs from it says why.
      for (const key of entry.keys) {
        const word = normalizedPhrase(key);
        if (!word.includes(' ') && entry.asSentence[key] === undefined) {
          const held = formsLike(word).size > 0;
          bad(`key "${key}" is a word that ${held ? 'verses hold; asSentence must say why they do not follow' : 'no verse holds; asSentence must say why none with a very similar word follows'}`);
        }
        if (word.includes(' ') && entry.asSentence[key] !== undefined) bad(`asSentence names "${key}", which is not a single word`);
        if (entry.asSentence[key] !== undefined) excuse(key, 'asSentence', versesPrinting(formsLike(word)));
      }
      // What a page leaves out of the verses that print a search's own words, it says verse by verse.
      const typed = entry.keys.map(normalizedPhrase).filter((key) => key !== '');
      const quoting = Object.keys(entry.leftOff).length > 0 ? versesHolding(typed) : [];
      for (const ref of Object.keys(entry.leftOff)) {
        const span = read(ref);
        if (span === null) continue;
        if (span.start !== span.end) bad(`leftOff names ${ref}; each verse is left off by itself, for its own reason`);
        if (!quoting.some((verse) => verse.verseId === span.start)) bad(`leftOff names ${ref}, which prints none of the page's searches`);
        if (spans.some((shown) => shown !== null && overlaps(shown, span))) bad(`leftOff names ${ref}, which the page shows`);
      }
    } else {
      if (Object.keys(entry.asSentence).length > 0) bad('asSentence is for an "only" page');
      if (forms.length === 0) bad('a "lead" page must give the wordForms its verses are found by');
      if (printed.includes('') || new Set(printed).size !== printed.length) bad('a word form or synonym is empty or given twice');
      const keys = entry.keys.map(normalizedPhrase);
      for (const [index, key] of keys.entries()) {
        // A sentence shows its chosen passages alone, so only a word may have a page like this.
        const asWord = entry.asWord[entry.keys[index]!];
        if (!forms.includes(key)) bad(`key "${entry.keys[index]}" is not one of its own wordForms; only a word is followed by the verses that hold it`);
        if (key.includes(' ') && asWord === undefined) bad(`key "${entry.keys[index]}" is more than one word; asWord must say why it is searched as a word and not said as a sentence`);
        if (!key.includes(' ') && asWord !== undefined) bad(`asWord names "${entry.keys[index]}", which is one word`);
      }
      for (const synonym of synonyms) if (!holds(synonym)) bad(`no verse holds the synonym "${synonym}"`);
      for (const opposite of opposites) if (!holds(opposite)) bad(`no verse holds the opposite word "${opposite}"`);
      // The engine takes the opposite forms out of a verse before it looks for the word and its
      // synonyms, so that "futile" inside "not futile" is not read in its own sense. The reverse
      // nesting would turn the label round: with "no hope" as a similar word and "hope" as an
      // opposite, a verse that says "no hope" would be labelled "Opposite word: hope".
      for (const opposite of opposites) {
        const within = [...forms, ...synonyms].find((listed) => listed !== opposite && ` ${listed} `.includes(` ${opposite} `));
        if (within !== undefined) bad(`opposite word "${opposite}" stands inside "${within}", which the page lists as its word or a similar one; a verse that holds "${within}" would then be labelled with the opposite of what it says`);
      }
      const significant = (text: string): string[] => text.split(' ').filter((word) => significantWords(word).length > 0);
      for (const [index, form] of printed.entries()) {
        // Every word of the form is one of a key's, and none of that key's is missing: `enough` is not `not good enough`.
        const own = significant(form);
        const covers = (some: readonly string[], others: readonly string[]): boolean =>
          some.length > 0 && some.every((word) => others.some((other) => sameWord(word, other)));
        // A form with fewer words than the key says why too: `giving` alone is not `giving up`.
        const related = keys.includes(form) || keys.some((key) =>
          form.split(' ').length >= key.split(' ').length && covers(own, significant(key)) && covers(significant(key), own));
        if (index >= forms.length) {
          if (related) bad(index >= forms.length + synonyms.length
            ? `opposite word "${form}" is the key's own word with nothing but small words added; it cannot be listed as an opposite word`
            : `synonym "${form}" is plainly the key's own word; list it in wordForms`);
          continue;
        }
        if (!keys.includes(form) && !holds(form)) bad(`no verse holds the word form "${form}"`);
        if (!related && entry.wordForms[index]!.why === undefined) bad(`word form "${form}" is not plainly the key's own word; give it as {form, why}`);
        if (related && entry.wordForms[index]!.why !== undefined) bad(`word form "${form}" is plainly the key's own word and needs no why`);
      }
      // A form nobody listed is a verse nobody accounted for.
      const alike = new Map([...new Set(printed.join(' ').split(' '))].map((word) =>
        [word, formsLike(word)]));
      const others = new Map(Object.keys(entry.notForms).map((word) => [normalizedPhrase(word), new Set<number>()]));
      const shapes = printed.map((form) => ({ form, parts: form.split(' ').map((part) => alike.get(part)!) }));
      for (const { verseId, words } of versesPrinting(shapes.flatMap(({ parts }) => [...parts[0]!]))) {
        const text = words.trim().split(' ');
        for (const { form, parts } of shapes) {
          for (let from = 0; from + parts.length <= text.length; from += 1) {
            if (!parts.every((part, offset) => part.has(text[from + offset]!))) continue;
            const found = text.slice(from, from + parts.length).join(' ');
            if (printed.includes(found)) continue;
            if (others.has(found)) others.get(found)!.add(verseId);
            else if (!printed.some((each) => words.includes(` ${each} `))) {
              bad(`verse ${verseId} holds "${found}", a form of "${form}" that ${forms.includes(form) ? 'wordForms does' : opposites.includes(form) ? 'oppositeWords do' : 'synonyms do'} not list; list it, or give it in notForms with why it is another word`);
            }
          }
        }
      }
      for (const [word, met] of others) if (met.size === 0) bad(`notForms names "${word}", which no verse prints as a likely form of the word`);
      const left = Object.keys(entry.leftOff).map((ref) => ({ ref, span: read(ref) }));
      for (const { ref, span } of left) {
        if (span === null) continue;
        if (span.start !== span.end) bad(`leftOff names ${ref}; each verse is left off by itself, for its own reason`);
        if (printedIn(span, printed).length === 0) bad(`leftOff names ${ref}, which does not hold the word`);
        if ([...spans, ...follows].some((shown) => shown !== null && overlaps(shown, span))) bad(`leftOff names ${ref}, which the page shows`);
      }
      const accounted = [...spans, ...follows, ...left.map((each) => each.span)];
      const inside = (group: readonly (Range | null)[]): number => holding.filter(({ verseId }) =>
        group.some((span) => span !== null && verseId >= span.start && verseId <= span.end)).length;
      wordPages.push({
        id: entry.id, forms, synonyms, ...(opposites.length > 0 ? { opposites } : {}), notForms: Object.fromEntries([...others].map(([word, met]) => [word, met.size])), holding: holding.length, holdingWord: holding.filter((verse) => forms.some((form) => verse.words.includes(` ${form} `))).length, shown: inside([...spans, ...follows]), leftOff: inside(left.map((each) => each.span)),
      });
      for (const { verseId } of holding) {
        if (!accounted.some((span) => span !== null && verseId >= span.start && verseId <= span.end)) {
          bad(`verse ${verseId} holds the word or a similar one, but is neither shown nor in leftOff`);
        }
      }
      for (const [index, { range, theme, themeRange }] of entry.follow.entries()) {
        const span = follows[index]!;
        if (themeRange !== undefined && span !== null) {
          // Wider than the theme's own passage: that passage is named, lies inside, and is the only one of the theme there.
          const own = read(themeRange);
          const inside = (each: Range): boolean => each.start >= span.start && each.end <= span.end;
          if (own === null || !holdsTheme(theme!, own)) bad(`${range} follows with ${themeRange} of theme '${theme}', which holds no base anchor equal to it`);
          else if (!inside(own) || sameRange(own, span)) bad(`${range} follows with ${themeRange} of theme '${theme}', which must lie inside it and be shorter; where the two are equal, themeRange is left out`);
          else if (anchors.some((anchor) => anchor.concept === theme && anchor.span !== null && inside(anchor.span) && !sameRange(anchor.span, own))) bad(`${range} follows with ${themeRange} of theme '${theme}', but holds another passage of that theme as well`);
        } else if (theme !== undefined && !holdsTheme(theme, span)) bad(`${range} follows for theme '${theme}', which holds no base anchor equal to it`);
        if (theme === undefined && span !== null && printedIn(span, printed).length === 0) bad(`${range} follows, but holds neither the word nor a synonym and names no theme`);
      }
    }

    // Each passage's warrant (6.2c rule 2).
    const page = entry.passages.map((passage, index) => {
      const span = spans[index]!;
      const at = passage.range;
      const none = { warrantConcept: null, warrantStartVerseId: null, warrantEndVerseId: null };
      if (passage.theme !== undefined && !holdsTheme(passage.theme, span)) {
        bad(`${at}: theme '${passage.theme}' holds no base anchor equal to it`);
      }
      const { warrant } = passage;
      if ('anchor' in warrant) {
        const claimed = parseAnchorRef(warrant.anchor.range);
        const held = anchors.find((anchor) => anchor.concept === warrant.anchor.concept && sameRange(anchor.span, claimed));
        if (held === undefined) bad(`${at}: no base anchor of '${warrant.anchor.concept}' is ${warrant.anchor.range}`);
        else if (!input.knownConceptIds.has(held.concept)) bad(`${at}: theme '${held.concept}' no longer exists`);
        else if (span !== null && !within(held.span!, span)) bad(`${at} does not contain the whole of ${warrant.anchor.range}, which warrants it`);
        return {
          warrant: 'anchor' as const, warrantConcept: warrant.anchor.concept,
          warrantStartVerseId: claimed?.start ?? null, warrantEndVerseId: claimed?.end ?? null,
          warrantSource: held?.source ?? '', warrantLocator: held?.locator ?? '',
        };
      }
      if ('torrey' in warrant) {
        const { topic, point, range } = warrant.torrey;
        const cited = parseAnchorRef(range);
        const named = input.torrey.topics.some((each) => each.torreyTopic === topic && each.points.some((line) =>
          line.text === point && line.refs.some((ref) => {
            const book = findBook(ref.book);
            return book !== undefined && sameRange(cited, {
              start: makeVerseId(book.id, ref.chapter, ref.verseStart), end: makeVerseId(book.id, ref.chapter, ref.verseEnd),
            });
          })));
        if (!named) bad(`${at}: Torrey's "${topic}" does not cite ${range} for "${point}"`);
        else if (input.torrey.doubted.some((each) => each.topic === topic && each.point === point)) {
          bad(`${at}: the dataset lists Torrey's "${topic}", "${point}" as a discrepancy or for review`);
        } else if (span !== null && !within(cited!, span)) bad(`${at} does not contain the whole of ${range}, which warrants it`);
        return {
          ...none, warrant: 'torrey' as const, warrantStartVerseId: cited?.start ?? null, warrantEndVerseId: cited?.end ?? null,
          warrantSource: 'torrey', warrantLocator: topic,
        };
      }
      const { approved: date, page: pageId } = warrant.maintainer;
      const shown = input.approved.filter((file) => file.approved === date).flatMap((file) => file.pages ?? []).find((each) => each.id === pageId);
      if (shown === undefined) bad(`${at}: no page ${pageId} was approved on ${date}`);
      else {
        if (!shown.passages.some((ref) => sameRange(parseAnchorRef(ref), span))) bad(`${at} is not on page ${pageId}, approved ${date}`);
        const searches = new Set(shown.searches.map(normalizedPhrase));
        for (const key of entry.keys) {
          if (!searches.has(normalizedPhrase(key))) bad(`${at}: page ${pageId} was not approved for "${key}"`);
        }
      }
      return { ...none, warrant: 'maintainer' as const, warrantSource: PAGE_SOURCE_ID, warrantLocator: `approved ${date}, page ${pageId}` };
    });

    for (const key of entry.keys) {
      const normalizedRaw = normalizedPhrase(key);
      const words = normalizedRaw.split(' ').filter(Boolean);
      if (words.length === 0) { bad(`key "${key}" normalizes to nothing`); continue; }
      const previous = seenKeys.get(normalizedRaw);
      if (previous !== undefined) bad(`key "${key}" is already a key of "${previous}"`);
      seenKeys.set(normalizedRaw, entry.id);
      if (input.hymnKeys.has(normalizedRaw)) bad(`key "${key}" is also a hymn key`);
      if (words.length === 1 && !entry.oneWord) bad(`key "${key}" is one word; the entry must say oneWord: true`);
      if (readsAsReference(key)) bad(`key "${key}" is read as a Bible reference, so the search never reaches a page`);

      // A key that is a theme's own wording takes that theme's page away, so every such theme is named.
      const tokens = tokenSetKey(significantWords(key));
      const themes = new Set(wordings
        .filter((wording) => wording.asWritten === normalizedRaw || (tokens !== '' && wording.tokens === tokens))
        .map((wording) => wording.conceptId));
      const replaced = new Set(entry.replacesTheme[key] ?? []);
      for (const theme of [...themes].sort()) {
        if (!replaced.has(theme)) bad(`key "${key}" is a wording of theme '${theme}'; replacesTheme must list it`);
      }
      for (const theme of replaced) if (!themes.has(theme)) bad(`replacesTheme lists '${theme}' for "${key}", which is not a wording of it`);

      const entryInRegister = input.register.harm.find((each) => each.queries.some((query) => normalizedPhrase(query) === normalizedRaw));
      if (entryInRegister === undefined) bad(`key "${key}" has no entry in the harm register, so what it must not show is unknown`);
      const stays = (entryInRegister?.stay ?? []).map((kept) => parseAnchorRef(kept.ref));
      const barred = [
        ...(entryInRegister?.barred ?? []).map((bar) => bar.ref),
        ...(entryInRegister?.families ?? []).flatMap((family) => {
          const held = input.register.families.find((each) => each.id === family);
          if (held === undefined) bad(`key "${key}": the harm register has no family "${family}"`);
          return held?.barred ?? [];
        }),
      ].flatMap((ref) => {
        const span = parseAnchorRef(ref);
        if (span === null) bad(`key "${key}": the harm register bars "${ref}", which is not a passage`);
        return span === null || stays.some((kept) => sameRange(kept, span)) ? [] : [span];
      });

      // A search that is a verse's own words belongs to that verse, unless the entry says how it does not.
      // A word's page has accounted for every verse that prints its key already.
      const holders = words.length < 2 || entry.mode === 'lead' ? [] : versesHolding([normalizedRaw]);
      const quoted = entry.quotes[key];
      const denied = entry.notAQuotation[key];
      if (quoted !== undefined && denied !== undefined) bad(`key "${key}" declares both quotes and notAQuotation`);
      else if (holders.length === 0 && (quoted ?? denied) !== undefined) bad(`key "${key}" declares a quotation, but no verse holds its words`);
      else if (holders.length > 0 && quoted === undefined && denied === undefined) {
        bad(`key "${key}" is a run of words in ${holders.length} verse(s), the first ${holders[0]!.verseId}; declare quotes or notAQuotation`);
      } else if (quoted !== undefined) {
        const span = parseAnchorRef(quoted);
        if (span === null || !holders.some((verse) => verse.verseId >= span.start && verse.verseId <= span.end)) {
          bad(`key "${key}" does not quote ${quoted}`);
        } else {
          if (!spans.some((shown) => shown !== null && within(span, shown))) bad(`key "${key}" quotes ${quoted}, which no passage of the page contains`);
          if (barred.some((bar) => overlaps(bar, span))) bad(`key "${key}" quotes ${quoted}, which is barred for it`);
        }
      }

      if (entry.mode === 'only' && denied !== undefined) excuse(key, 'notAQuotation', holders);

      // The person who types a verse's words is shown it, or the page says why not. `notAQuotation` speaks for all of them.
      if (entry.mode === 'only' && denied === undefined && words.length > 1) {
        const accounted = [...spans, ...Object.keys(entry.leftOff).map(parseAnchorRef)];
        for (const { verseId } of holders) {
          if (!accounted.some((span) => span !== null && verseId >= span.start && verseId <= span.end)) {
            bad(`verse ${verseId} prints the words of "${key}", but is neither on the page nor in leftOff`);
          }
        }
      }

      for (const [index, span] of spans.entries()) {
        if (span !== null && barred.some((bar) => overlaps(bar, span))) bad(`${entry.passages[index]!.range} is barred for "${key}"`);
      }
      for (const [index, span] of follows.entries()) {
        if (span === null) continue;
        const ref = entry.follow[index]!.range;
        if (spans.some((passage) => passage !== null && overlaps(passage, span))) bad(`${ref} follows, but overlaps a passage of the page`);
        if (follows.some((other, position) => position < index && other !== null && overlaps(other, span))) bad(`${ref} overlaps another follower`);
        if (barred.some((bar) => overlaps(bar, span))) bad(`${ref} follows, but is barred for "${key}"`);
      }

      const base = { normalizedRaw, title: entry.id, conceptId: null, sourceId: PAGE_SOURCE_ID, weight: 1, locator: '' };
      for (const [index, passage] of entry.passages.entries()) {
        rows.push({
          ...base, startVerseId: spans[index]?.start ?? null, endVerseId: spans[index]?.end ?? null,
          page: {
            kind: 'answer', mode: entry.mode, ordinal: index + 1, ...page[index]!,
            sameSubject: passage.sameSubject === true, themeConcept: passage.theme ?? null, similarWords: null,
          },
        });
      }
      for (const [index, span] of follows.entries()) {
        rows.push({
          ...base, startVerseId: span?.start ?? null, endVerseId: span?.end ?? null,
          locator: span === null ? '' : printedIn(span, forms).join(', '),
          page: {
            kind: 'follow', mode: entry.mode, ordinal: index + 1, warrant: null, warrantConcept: null, warrantStartVerseId: null,
            warrantEndVerseId: null, warrantSource: null, warrantLocator: null, sameSubject: false, themeConcept: entry.follow[index]!.theme ?? null,
            similarWords: span === null ? null
              : [...printedIn(span, synonyms), ...printedIn(span, opposites).map((form) => `${OPPOSITE_WORD_MARK}${form}`)].join(', ') || null,
          },
        });
      }
    }
  }
  return {
    // A page with an error is never half a page: the build throws on any of them.
    rows: errors.length > 0 ? [] : rows.sort(compareAliasRows),
    citedSourceIds: [...new Set(rows.flatMap((row) => [row.sourceId, ...(row.page?.warrantSource ? [row.page.warrantSource] : [])]))].sort(),
    errors,
    wordPages,
    excused,
  };
}
