/**
 * The orchestrator — the only place in the engine that does I/O, and it does
 * it through `ContentQueryPort` alone.
 *
 * Intent order follows the 2026-07-20 plan exactly:
 *   1. explicit reference lookup
 *   2. exact normalized phrase
 *   3. distinctive tokens with proximity preference
 *   4. conservative normalization (inflection + archaic forms)
 * Curated expansion (concepts, cross-references) attaches at step 5 in Phase
 * 2 without changing anything above it.
 */

import {
  ConceptRepository,
  CorpusRepository,
  NO_CANDIDATE_LIMIT,
  searchLongestFragment,
  type ConceptAnchorRow,
  type CuratedAliasRow,
  type PericopeRow,
} from './corpus/repository.js';
import { parseVerseId } from './reference/verseId.js';
import { ENGINE_VERSION, TOKENIZER_VERSION } from './config/engineVersion.js';
import {
  mergeCandidates,
  isMeaningfulPhraseFragment,
  phraseEvidence,
  queryIdfTotal,
  referenceLabel,
  significantWords,
  subsumeCompletePhraseRestatements,
  targetIdFor,
  tokenEvidence,
} from './intents/lexical.js';
import {
  aliasConceptEvidence,
  aliasPassageEvidence,
  conceptAnchorEvidence,
  conceptCueEvidence,
  crossReferenceEvidence,
  dedupeConceptAnchors,
  isThinBareWordConceptCue,
  OPPOSITE_WORD_MARK,
  PAGE_CHOICE_LABEL,
  pageChoiceEvidence,
  pageWordEvidence,
  passageTermEvidence,
  relatedConceptEvidence,
  sourceLabel,
  translationVariantEvidence,
  wordOtherTranslationEvidence,
} from './intents/concept.js';
import {
  deleteVariants,
  pickCorrection,
  spellingEditBudget,
} from './intents/spelling.js';
import { normalizedPhrase, significantWordsWithSurface } from './tokenizer/index.js';
import { applyBudgets } from './ranking/budgets.js';
import {
  DEFAULT_LIMIT,
  ORDERABLE_BY_POPULARITY,
  rank,
  type RankOptions,
} from './ranking/rank.js';
import { pinCorrectionCitations, polishChipsForDisplay } from './reasons/display.js';

/**
 * Extra candidates ranked beyond the caller's limit so that collapsing a run
 * of anchor verses does not shrink the page. Bounded rather than unlimited:
 * ranking is cheap but not free, and a curated anchor spanning more than this
 * many verses is a passage, not a page of results.
 */
const COLLAPSE_HEADROOM = 25;
import type { Evidence, Reason } from './reasons/types.js';
import type {
  ConceptMatch,
  ContentQueryPort,
  DiscoveryResult,
  GroupedVerse,
  PassageResult,
  RelatedResult,
  ResearchResult,
  ResultGrouping,
  ScriptureVerse,
  SongInput,
  SpellingCorrection,
} from './types.js';

export interface EngineOptions {
  /**
   * Throw if the artifact was tokenized by a different tokenizer version.
   * Defaults true, and should stay true outside diagnostics: precomputed
   * postings from another tokenizer describe a vocabulary this runtime
   * cannot reproduce, which yields quietly wrong rankings rather than errors.
   */
  readonly enforceTokenizerVersion?: boolean;
  readonly rankOptions?: RankOptions;
}

export interface ScriptureEngine {
  /** The full ladder with auto-detected intent: reference, phrase, tokens, concepts. */
  research(query: string): Promise<ResearchResult>;

  /**
   * Concept resolution only — "what themes does this text name?" — with no
   * ranking and no verse retrieval.
   *
   * Separate from research() because consumers need the concepts themselves,
   * not passages: Versed builds memorization packs per theme, Setlist shows
   * which themes a sermon note resolved to before any song is scored.
   */
  themes(query: string): Promise<readonly ConceptMatch[]>;

  /** Parse and fetch a passage. Invalid references are typed, never thrown. */
  passage(reference: string): Promise<PassageResult>;

  /**
   * What curated sources connect to a passage: cross-reference edges, and the
   * concepts whose anchors include it. Not similarity — every entry exists
   * because a human recorded the link.
   */
  related(reference: string): Promise<RelatedResult>;

  /**
   * Multi-field discovery for song and sermon workflows.
   *
   * Setlist matches a sermon theme to songs; Maskil starts from a song being
   * written. Both have several fields of differing evidential weight, and
   * neither should have to flatten them into one string and lose that.
   */
  forSong(input: SongInput): Promise<ResearchResult>;

  close(): Promise<void>;
  readonly corpusFingerprint: string;
  readonly layerFingerprint: string;
  readonly engineVersion: string;
}

// '8' (CO-3): the pericopes schema. Since 0.14.0 (CO-3 PR 2) discover()
// consumes the tiling — verse hits inside one derived section merge into a
// passage-level result. Over a v7-shaped artifact (no pericopes table, or an
// emptied one) the presence-and-rows probe reads false and behavior reverts
// to the 0.13.0 anchor-only collapse: rebuilding without pericope rows IS
// the rollback.
// '9' (B3 Phase A): the TSK cross-reference-phrases schema. Capability only —
// NO discover() code path reads the table yet, so a v9 artifact ranks
// byte-identically to a v8 one; the behavior that consumes the phrase keys
// (named-phrase labels, off-phrase discount) lands with the Phase B
// ENGINE_VERSION bump behind J26/J55. Rebuilding without phrase rows (or
// dropping the table) IS the rollback, same presence-and-rows probe story.
// '10' (P01 Release A): whole-search pages in curated_aliases.
// '11' (0.16.0): verse_popularity.
const SUPPORTED_SCHEMA_VERSIONS = new Set([
  '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11',
]);

/**
 * Lyric tokens admitted to forSong(). A full lyric sheet is hundreds of
 * mostly-common words; past this point they add candidates without adding
 * evidence, and drown the themes the writer actually stated.
 */
const MAX_LYRIC_TOKENS = 40;

/**
 * A refused limit, named for the error: a number or a string as written, anything else by its
 * kind. Never `String()` of an object, which prints `[5]` as 5 and throws on some objects.
 */
function describeLimit(value: unknown): string {
  if (typeof value === 'number') return String(value);
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'bigint') return `a bigint (${value}n)`;
  if (typeof value === 'boolean') return `the boolean ${value}`;
  if (Array.isArray(value)) return 'an array';
  if (typeof value === 'object') return 'an object';
  return `a ${typeof value}`;
}

export async function createEngine(
  database: ContentQueryPort,
  options: EngineOptions = {},
): Promise<ScriptureEngine> {
  // Before any query: a limit that is not a whole number of zero or more would cut a list in a
  // way nobody asked for (-1 drops the closing row of a page). Left out, or null from a plain
  // JavaScript app, means the default.
  const asked: unknown = options.rankOptions?.limit;
  if (asked !== undefined && asked !== null && !(typeof asked === 'number' && Number.isInteger(asked) && asked >= 0)) {
    throw new RangeError(
      `createEngine: rankOptions.limit must be a whole number of zero or more, or left out; got ${describeLimit(asked)}`,
    );
  }
  // The limit as it was checked. Every search reads this and never the app's own object again, so
  // an app that keeps its options and writes to them later cannot bring back an unchecked value.
  const askedLimit: number | undefined = asked ?? undefined;
  const repository = new CorpusRepository(database);
  const meta = await repository.readMeta();

  if (!SUPPORTED_SCHEMA_VERSIONS.has(meta.schemaVersion)) {
    throw new Error(
      `createEngine: artifact schema v${meta.schemaVersion} is not supported by ` +
        `engine ${ENGINE_VERSION} (supports v${[...SUPPORTED_SCHEMA_VERSIONS].join(', v')})`,
    );
  }
  if ((options.enforceTokenizerVersion ?? true) && meta.tokenizerVersion !== TOKENIZER_VERSION) {
    throw new Error(
      `createEngine: artifact was tokenized by tokenizer ${meta.tokenizerVersion} but this ` +
        `engine uses ${TOKENIZER_VERSION}. Precomputed token postings would describe a ` +
        `vocabulary this runtime cannot reproduce. Rebuild the artifact.`,
    );
  }

  // The concept layer is optional: a v1 artifact has no concept tables, and
  // the engine still works as a lexical search rather than refusing to open.
  const conceptRepository = new ConceptRepository(database);
  const concepts = (await conceptRepository.hasConceptLayer()) ? conceptRepository : null;

  const hasPassageTerms = await conceptRepository.hasPassageTerms();
  const hasTranslationTokens = await conceptRepository.hasTranslationTokens();
  // Schema v11. Absent on every earlier artifact, and absence is a complete
  // answer: word-only results then order exactly as 0.15.0 ordered them.
  const hasVersePopularity = await conceptRepository.hasVersePopularity();
  // Presence-probed like the other optional layers: a v6 artifact has no
  // spelling tables and the engine gracefully does not correct (0.12.0/QR-5).
  const hasSpellingIndex = await repository.hasSpellingIndex();
  // Presence-AND-ROWS probed (0.13.0/QR-6): schema v7 ships curated_aliases
  // EMPTY, and 0.13.0 over such an artifact must behave exactly as 0.12.0
  // did. Rebuilding without alias rows IS the rollback.
  const aliasShape = await conceptRepository.curatedAliasShape(Number(meta.schemaVersion) >= 10);
  // Presence-AND-ROWS probed (0.14.0/CO-3 PR 2): a v7-shaped artifact has no
  // pericopes table and 0.14.0 over it must behave exactly as 0.13.0 did —
  // the probe IS the rollback story, mirroring the alias precedent.
  const hasPericopes = await repository.hasPericopes();
  const documentCount = await repository.documentCount();
  const identity = {
    engineVersion: ENGINE_VERSION,
    corpusFingerprint: meta.corpusFingerprint,
    layerFingerprint: meta.layerFingerprint,
  };

  async function aliasRowsFor(query: string): Promise<readonly CuratedAliasRow[]> {
    return conceptRepository.matchAliases(normalizedPhrase(query), aliasShape);
  }

  /**
   * A whole-search page (0.15.0): its passages in the order it states, one row
   * each, and nothing else. Nothing is searched and nothing is weighed, so what
   * was read when the page was made is what is shown. `score` restates the
   * order (1 for the last passage, one more for each before it) and is not the
   * sum of the reasons' points.
   *
   * The page of a word holds every verse with the word, so the usual limit does
   * not cut it: only a limit the app itself asks for does.
   */
  async function pageResults(
    rows: readonly CuratedAliasRow[],
  ): Promise<readonly DiscoveryResult[]> {
    const shown = rows.slice(0, askedLimit);
    const ranges = await conceptRepository.rangesVerses(
      shown.map((alias) => [alias.startVerseId!, alias.endVerseId!]),
    );
    const themeAnchors = await conceptRepository.anchorVerses(
      shown.flatMap((alias) => alias.page!.themeConcept ?? []),
    );
    const output: DiscoveryResult[] = [];
    for (const [index, alias] of shown.entries()) {
      const [start, end] = [alias.startVerseId!, alias.endVerseId!];
      const verses = new Map<string, ScriptureVerse>();
      for (const verse of ranges[index]!) verses.set(targetIdFor(verse), verse);
      // The theme's own passage for exactly this range, and nothing near it.
      const held = new Map(
        dedupeConceptAnchors(
          themeAnchors.filter(
            (anchor) =>
              anchor.conceptId === alias.page!.themeConcept &&
              anchor.anchorStartVerseId === start &&
              anchor.anchorEndVerseId === end,
          ),
        ).map((anchor) => [targetIdFor(anchor), anchor]),
      );
      // A follower wider than its theme's own passage: the longest such passage inside it, then the
      // earliest. It is named as part of what was chosen; the theme is not credited with the rest.
      const inside =
        alias.page!.kind === 'follow' && held.size === 0
          ? themeAnchors
              .filter(
                (anchor) =>
                  anchor.conceptId === alias.page!.themeConcept &&
                  anchor.anchorStartVerseId >= start &&
                  anchor.anchorEndVerseId <= end,
              )
              .sort(
                (a, b) =>
                  b.anchorEndVerseId - b.anchorStartVerseId - (a.anchorEndVerseId - a.anchorStartVerseId) ||
                  a.anchorStartVerseId - b.anchorStartVerseId ||
                  a.anchorEndVerseId - b.anchorEndVerseId,
              )[0]
          : undefined;
      const members = [...verses].map(
        ([targetId, verse]): DiscoveryResult => ({
          targetId,
          reference: referenceLabel(verse),
          excerpt: verse.text,
          score: rows.length - index,
          reasons: applyBudgets(
            pageEvidence(alias, verse, held.get(targetId), inside),
            options.rankOptions?.budgets,
          ).reasons,
        }),
      );
      const span = `page:${alias.id}`;
      output.push(
        ...collapseRuns(
          members,
          verses,
          new Map(members.map((member) => [member.targetId, new Set([span])])),
          new Map([
            [span, { startVerseId: start, endVerseId: end, sourceIds: new Set([alias.sourceId]) }],
          ]),
          new Map(),
        ).map(themeReasonFirst),
      );
    }
    return output;
  }

  /** research()'s discovery step: the page curated for this whole search, or else the ladder. */
  async function discoverOrPage(query: string): Promise<{
    readonly results: readonly DiscoveryResult[];
    readonly corrections: readonly SpellingCorrection[];
  }> {
    const rows = await aliasRowsFor(query);
    const page = rows.filter((row) => row.page !== undefined);
    return page.length > 0
      ? { results: await pageResults(page), corrections: [] }
      : discover(query, true, rows);
  }

  /**
   * The discovery ladder. `correctSpelling` is true ONLY on the `research()`
   * path (0.12.0/QR-5): themes() stays exact-curated, forSong() lyrics are
   * never corrected, and reference-shaped inputs never get here at all (the
   * reference short-circuit runs first). Corrections are returned alongside
   * the results so the outcome can carry the machine-readable citation.
   */
  async function discover(
    query: string,
    correctSpelling = false,
    /** This query's alias rows, when the caller has read them already. */
    aliasRows?: readonly CuratedAliasRow[],
  ): Promise<{
    readonly results: readonly DiscoveryResult[];
    readonly corrections: readonly SpellingCorrection[];
  }> {
    const verses = new Map<string, ScriptureVerse>();
    // targetId -> the curated anchor spans that produced it.
    const anchorSpans = new Map<string, Set<string>>();
    // span key -> the span's own extent and the source(s) that named it, so
    // a merged row can say WHY its verses travel together (0.14.0/CO-3 PR 2:
    // the grouping explanation is part of the contract). Sources accumulate
    // as a set because stage-6 dedupe may deliver '+'-joined agreement.
    const spanInfo = new Map<
      string,
      { startVerseId: number; endVerseId: number; sourceIds: Set<string> }
    >();
    const recordSpan = (
      key: string,
      startVerseId: number,
      endVerseId: number,
      sourceId: string,
    ): void => {
      const info = spanInfo.get(key) ?? { startVerseId, endVerseId, sourceIds: new Set() };
      for (const id of sourceId.split('+')) info.sourceIds.add(id);
      spanInfo.set(key, info);
    };
    // Targets whose evidence carries a COMPLETE whole-query exact_phrase
    // match, marked for the complete-match subsumption at candidate merge
    // (0.10.0 stage 3): their token_overlap/proximity evidence restates what
    // the verbatim match already fully asserts. Fragments never mark.
    const completePhraseTargets = new Set<string>();
    const contributions: { verse: ScriptureVerse; evidence: ReturnType<typeof tokenEvidence> }[] =
      [];

    // Step 2 — verbatim text. Tries the whole query first and falls back to
    // its longest matching fragment, so a paraphrase still gets credit for
    // the part the user quoted exactly. Only for multi-word queries: a single
    // word "matching a phrase" is the token intent wearing an authoritative
    // badge it has not earned.
    if (query.trim().includes(' ')) {
      const whole = await repository.searchPhrase(query);
      if (whole.length > 0) {
        // Whole-match authority is measured in SIGNIFICANT words (0.10.0
        // stage 3), mirroring what the fragment branch has done since 0.8.0:
        // "the cross" is two raw words but one unit of meaning, and granting
        // it full 60-point authority let verbatim occurrences in negative
        // context outrank the curated anchors. Deliberately NO raw-count
        // fallback here (unlike the fragment branch, which needs one to
        // avoid dividing by zero): an all-stopword verbatim match is the
        // token intent wearing an authoritative badge, exactly what the
        // taper demotes — phraseEvidence files anything under two
        // significant words as token_overlap.
        const querySignificant = significantWords(query).length;
        for (const match of whole) {
          const evidence = phraseEvidence(query.trim(), querySignificant, querySignificant);
          verses.set(targetIdFor(match), match);
          if (evidence.family === 'exact_phrase') {
            completePhraseTargets.add(targetIdFor(match));
          }
          contributions.push({ verse: match, evidence: [evidence] });
        }
      } else {
        const fragment = await searchLongestFragment(repository, query);
        if (fragment) {
          // Fragment authority is measured in SIGNIFICANT words (0.8.0).
          // "is close to" is three raw words but one unit of meaning, and
          // scoring it 3/6 of a full match let stopword runs outrank curated
          // anchors. A query of nothing but function words falls back to raw
          // counts rather than dividing by zero.
          const querySignificant = significantWords(query).length;
          const fragmentSignificant = significantWords(fragment.fragment).length;
          const useSignificant = querySignificant > 0;
          // A fallback containing only one significant word is token overlap,
          // not phrase evidence. Adding both would count the same thin match
          // twice and can lift an irrelevant stopword-heavy fragment into the
          // ranked window ("is close to" was the motivating case).
          const fragmentIsPhrase = isMeaningfulPhraseFragment(fragment.fragment, query);
          if (fragmentIsPhrase) {
            for (const match of fragment.matches) {
              verses.set(targetIdFor(match), match);
              contributions.push({
                verse: match,
                evidence: [
                  phraseEvidence(
                    fragment.fragment,
                    useSignificant ? fragmentSignificant : fragment.fragmentWords,
                    useSignificant ? querySignificant : fragment.queryWords,
                  ),
                ],
              });
            }
          }
        }
      }
    }

    // Steps 3-4 — tokens with proximity. Normalization is inherent: the
    // shared tokenizer folds inflection and archaic forms on both sides.
    //
    // Cited spelling correction (0.12.0/QR-5) runs FIRST, before any token
    // step, and only on the research() path: a typed token with corpus df 0
    // that exists in NO vocabulary (corpus tokens, book aliases, lexicon
    // tokens, translation tokens, Layer B verse terms — the OOV gate)
    // substitutes the unique
    // in-policy winner of the precomputed SymSpell lookup, verified by the
    // bounded integer Damerau DP under the ONE edit-policy table. Corrected
    // tokens then flow through every step below unchanged, and every
    // substitution is CITED — on the token chips (typed surface form, never
    // the stem) and in the returned corrections list. A word in ANY
    // vocabulary is never rewritten. The whole-query FTS phrase step above
    // stays uncorrected (documented v1 cut).
    let tokens = significantWords(query);
    const corrections: SpellingCorrection[] = [];
    const correctionCitations = new Map<string, string>();
    let precomputedFrequencies: ReadonlyMap<string, number> | null = null;
    if (correctSpelling && hasSpellingIndex && tokens.length > 0) {
      const typedFrequencies = await repository.tokenDocumentCounts(tokens);
      const zeroDf = tokens.filter((token) => (typedFrequencies.get(token) ?? 0) === 0);
      if (zeroDf.length === 0) {
        precomputedFrequencies = typedFrequencies;
      } else {
        const inVocabulary = await repository.spellingTermsPresent(zeroDf);
        const substitutions = new Map<string, string>();
        for (const pair of significantWordsWithSurface(query)) {
          if ((typedFrequencies.get(pair.token) ?? 0) > 0) continue;
          if (inVocabulary.has(pair.token)) continue;
          const bound = spellingEditBudget(pair.token.length);
          if (bound === 0) continue;
          const candidates = await repository.spellingCandidates(
            deleteVariants(pair.token, bound),
          );
          const winner = pickCorrection(pair.token, candidates, bound);
          if (!winner) continue;
          substitutions.set(pair.token, winner.term);
          if (!correctionCitations.has(winner.term)) {
            correctionCitations.set(winner.term, pair.surface);
          }
          corrections.push({
            typed: pair.surface,
            corrected: winner.term,
            distance: winner.distance,
          });
        }
        if (substitutions.size > 0) {
          // Substitute in place, then re-deduplicate preserving first
          // occurrence: a correction may land on a term the query already
          // contains, and one term must contribute once.
          const seen = new Set<string>();
          tokens = tokens
            .map((token) => substitutions.get(token) ?? token)
            .filter((token) => (seen.has(token) ? false : (seen.add(token), true)));
        } else {
          precomputedFrequencies = typedFrequencies;
        }
      }
    }
    let tokenFrequencies: ReadonlyMap<string, number> = new Map();
    let tokenIdfTotal = 0;
    if (tokens.length > 0) {
      tokenFrequencies = precomputedFrequencies ?? (await repository.tokenDocumentCounts(tokens));
      tokenIdfTotal = queryIdfTotal(tokens, tokenFrequencies, documentCount);
      // One typed word: every verse that holds it, not the first 200 in
      // Bible order (0.16.0). Two or more words keep the ceiling.
      for (const match of await repository.searchTokens(
        tokens,
        documentCount,
        tokens.length === 1 ? NO_CANDIDATE_LIMIT : undefined,
      )) {
        verses.set(targetIdFor(match), match);
        contributions.push({
          verse: match,
          evidence: tokenEvidence(match, tokenIdfTotal, correctionCitations),
        });
      }
    }

    // Step 4b — cross-translation vocabulary. Placed AFTER the shipped text
    // has had its chance: if the query matches what this artifact actually
    // says, that is the better evidence and this only adds to it. What this
    // catches is the reader who learned the verse elsewhere.
    //
    // A query of ONE word takes the other road below: two stems are
    // impossible, so the ≥2-stem rule that keeps this step honest on a
    // sentence would silently mean "never" on a word.
    if (hasTranslationTokens && tokens.length > 1) {
      const variantFrequencies = await conceptRepository.translationTokenDocumentCounts(tokens);
      const variantIdfTotal = queryIdfTotal(tokens, variantFrequencies, documentCount);
      for (const match of await conceptRepository.searchTranslationTokens(tokens)) {
        const evidence = translationVariantEvidence(
          match,
          variantIdfTotal,
          variantFrequencies,
          documentCount,
        );
        if (!evidence) continue;
        verses.set(targetIdFor(match), match);
        contributions.push({ verse: match, evidence: [evidence] });
      }
    }

    // Step 4c — ONE typed word, found only in another translation's wording
    // (0.16.0). Held back rather than pushed: a verse already carried by any
    // other step is found on better evidence, and this must neither add to
    // its score nor move it. Admitted after every other step, for the verses
    // nothing else reached. The rows are capped at the smallest budget in the
    // system, below the arithmetic floor of a shipped-text word match, so
    // they land under every verse that really holds the word.
    const wordOtherTranslation: (ScriptureVerse & { matchedTokens: readonly string[] })[] = [];
    if (hasTranslationTokens && tokens.length === 1) {
      wordOtherTranslation.push(
        ...(await conceptRepository.searchTranslationTokens(tokens, NO_CANDIDATE_LIMIT)),
      );
    }

    // Step 5a — homiletical vocabulary. Weak by design and weak by budget.
    if (hasPassageTerms && tokens.length > 0) {
      for (const match of await conceptRepository.searchPassageTerms(tokens)) {
        verses.set(targetIdFor(match), match);
        contributions.push({ verse: match, evidence: [passageTermEvidence(match)] });
      }
    }

    // Step 5 — curated concept expansion. This is the step that can find a
    // passage sharing NO vocabulary with the query, because a human recorded
    // that it belongs. Everything above it is untouched by its presence.
    if (concepts && tokens.length > 0) {
      const matched = await concepts.matchConcepts(tokens);
      if (matched.length > 0) {
        const bareCueIdfShare = (phrase: string): number => {
          if (tokenIdfTotal <= 0) return 1;
          const phraseToken = significantWords(phrase)[0];
          if (!phraseToken) return 1;
          const df = tokenFrequencies.get(phraseToken) ?? 0;
          return Math.log(1 + documentCount / Math.max(1, df)) / tokenIdfTotal;
        };
        const matchedByConcept = new Map(matched.map((match) => [match.conceptId, match]));
        const authoritativeConceptIds = matched
          .filter(
            (match) =>
              !isThinBareWordConceptCue(
                match.matchedPhrase,
                tokens.length,
                bareCueIdfShare(match.matchedPhrase),
              ),
          )
          .map((match) => match.conceptId);
        const authoritativeConceptSet = new Set(authoritativeConceptIds);
        // Anchor dedupe (0.10.0 stage 6): one verse, one concept, one scored
        // contribution — the surviving row's chip names every agreeing source.
        // See dedupeConceptAnchors.
        const anchors = dedupeConceptAnchors(
          await concepts.anchorVerses(matched.map((match) => match.conceptId)),
        );
        for (const anchor of anchors) {
          const match = matchedByConcept.get(anchor.conceptId);
          const matchedTokenCount = match?.matchedTokenCount ?? 1;
          const weakCue =
            match !== undefined &&
            isThinBareWordConceptCue(
              match.matchedPhrase,
              tokens.length,
              bareCueIdfShare(match.matchedPhrase),
            );
          verses.set(targetIdFor(anchor), anchor);
          // Remember which curated span this verse came from, so contiguous
          // verses of ONE anchor can be presented as the passage a human named.
          const spans = anchorSpans.get(targetIdFor(anchor)) ?? new Set<string>();
          const spanKey = `${anchor.conceptId}:${anchor.anchorStartVerseId}-${anchor.anchorEndVerseId}`;
          spans.add(spanKey);
          anchorSpans.set(targetIdFor(anchor), spans);
          recordSpan(spanKey, anchor.anchorStartVerseId, anchor.anchorEndVerseId, anchor.sourceId);
          contributions.push({
            verse: anchor,
            evidence: [
              weakCue
                ? conceptCueEvidence(anchor, matchedTokenCount, tokens.length)
                : conceptAnchorEvidence(anchor, matchedTokenCount, tokens.length),
            ],
          });
        }

        if (authoritativeConceptIds.length > 0) {
          // One hop through the curated graph, filed as weak evidence.
          const relatedIds = await concepts.relatedConcepts(authoritativeConceptIds);
          for (const anchor of dedupeConceptAnchors(await concepts.anchorVerses(relatedIds))) {
            verses.set(targetIdFor(anchor), anchor);
            contributions.push({ verse: anchor, evidence: [relatedConceptEvidence(anchor)] });
          }

          // Cross-reference expansion seeded ONLY from authoritative concept
          // anchors, never from arbitrary lexical hits or bare-word theme cues.
          // Seeding from weak matches is how a curated graph turns into a
          // random walk.
          const authoritativeAnchors = anchors.filter((anchor) =>
            authoritativeConceptSet.has(anchor.conceptId),
          );
          const seeds = [...new Set(authoritativeAnchors.map((anchor) => anchor.verseId))].sort(
            (a, b) => a - b,
          );
          const seedLabels = new Map(
            authoritativeAnchors.map((anchor) => [anchor.verseId, referenceLabel(anchor)]),
          );
          // Same-concept cross-reference suppression (0.10.0 stage 4). Within
          // one concept's anchor set, an edge between two members restates the
          // curated consensus each member's concept_anchor chip already
          // carries — the same humans naming the same theme, walked one hop
          // and counted again as if independent. That stacking is how a
          // co-anchor's ≤6 "corroboration" points closed a deliberate
          // curated-weight gap and displaced the verse being quoted (ph2,
          // Jer 29:11 vs Rom 15:13). Suppressed, not discounted: a ×0.5 keeps
          // a tunable fraction of double-counting with no principled value
          // (G7 — correlated evidence shares one budget; identical facts
          // collapse rather than sum — applied across the anchor/xref
          // boundary). The map is built only from AUTHORITATIVE anchors of
          // matched concepts, so edges from outside the set, edges whose
          // target is not a co-anchor of the seeding concept, and edges
          // between anchors of two DIFFERENT matched concepts are all
          // untouched, and membership lookup is order-independent by
          // construction. related() is deliberately untouched: there the
          // passage is the input and its edges are exactly what was asked
          // for — no concept consensus is being restated.
          const anchorConceptsByVerse = new Map<number, Set<string>>();
          for (const anchor of authoritativeAnchors) {
            const bucket = anchorConceptsByVerse.get(anchor.verseId);
            if (bucket) bucket.add(anchor.conceptId);
            else anchorConceptsByVerse.set(anchor.verseId, new Set([anchor.conceptId]));
          }
          const sharesMatchedConcept = (fromVerseId: number, toVerseId: number): boolean => {
            const from = anchorConceptsByVerse.get(fromVerseId);
            const to = anchorConceptsByVerse.get(toVerseId);
            if (!from || !to) return false;
            for (const conceptId of from) if (to.has(conceptId)) return true;
            return false;
          };
          const maxVotes = await concepts.maxCrossReferenceVotes();
          for (const edge of await concepts.expandCrossReferences(seeds)) {
            // The suppressed target stays in the candidate set through its own
            // anchor evidence (it IS an anchor of the matched concept — that
            // is why the edge is redundant); only the restated edge evidence
            // is dropped, so no result ever disappears from this.
            if (sharesMatchedConcept(edge.fromVerseId, edge.verseId)) continue;
            verses.set(targetIdFor(edge), edge);
            contributions.push({
              verse: edge,
              evidence: [
                crossReferenceEvidence(
                  edge,
                  maxVotes,
                  seedLabels.get(edge.fromVerseId) ?? 'a matched passage',
                ),
              ],
            });
          }
        }
      }
    }

    // Step 5b — curated phrase/hymn aliases (0.13.0/QR-6). Whole-query
    // EQUALITY on the TYPED query's normalizedPhrase (stopwords kept, no
    // stemming — see tokenizer), never containment and never the
    // spelling-corrected token stream: the alias key is a curated claim
    // about exactly this string, and brittleness to extra words is accepted
    // BY DESIGN. This is the shape concept_lexicon structurally cannot
    // carry ("it is well with my soul" -> `well soul`; "how great thou art"
    // -> `great`). A concept-target alias surfaces the target's own curated
    // anchors — honestly weighted by the anchors' reviewed weights — under
    // the existing concept_anchor family (no new SignalFamily; the budgets
    // roster is untouched); a verse-range alias surfaces the named passage.
    // Every chip names the hymn and the source; nothing is adjudicated.
    //
    // The rows of a whole-search page (0.15.0) are research()'s alone: here
    // they are passed over, so forSong() can never show one.
    for (const alias of aliasRows ?? (await aliasRowsFor(query))) {
      if (alias.page !== undefined) continue;
      if (alias.conceptId !== null) {
        const anchors = dedupeConceptAnchors(
          await conceptRepository.anchorVerses([alias.conceptId]),
        );
        for (const anchor of anchors) {
          verses.set(targetIdFor(anchor), anchor);
          // Same span key the concept step uses, so a verse surfaced by
          // both merges into one governing span and the run collapse
          // still presents the passage a human named.
          const spans = anchorSpans.get(targetIdFor(anchor)) ?? new Set<string>();
          const spanKey = `${anchor.conceptId}:${anchor.anchorStartVerseId}-${anchor.anchorEndVerseId}`;
          spans.add(spanKey);
          anchorSpans.set(targetIdFor(anchor), spans);
          recordSpan(
            spanKey,
            anchor.anchorStartVerseId,
            anchor.anchorEndVerseId,
            anchor.sourceId,
          );
          contributions.push({
            verse: anchor,
            evidence: [aliasConceptEvidence(alias, anchor)],
          });
        }
      } else if (alias.startVerseId !== null && alias.endVerseId !== null) {
        for (const verse of await conceptRepository.aliasRangeVerses(
          alias.startVerseId,
          alias.endVerseId,
        )) {
          verses.set(targetIdFor(verse), verse);
          const spans = anchorSpans.get(targetIdFor(verse)) ?? new Set<string>();
          const spanKey = `alias:${alias.id}:${alias.startVerseId}-${alias.endVerseId}`;
          spans.add(spanKey);
          anchorSpans.set(targetIdFor(verse), spans);
          recordSpan(spanKey, alias.startVerseId, alias.endVerseId, alias.sourceId);
          contributions.push({
            verse,
            evidence: [aliasPassageEvidence(alias, verse)],
          });
        }
      }
    }

    // Step 4c, admitted (0.16.0): only for verses no other step reached.
    if (wordOtherTranslation.length > 0) {
      const alreadyFound = new Set(contributions.map((entry) => targetIdFor(entry.verse)));
      for (const match of wordOtherTranslation) {
        const targetId = targetIdFor(match);
        if (alreadyFound.has(targetId)) continue;
        const evidence = wordOtherTranslationEvidence(match);
        if (!evidence) continue;
        verses.set(targetId, match);
        contributions.push({ verse: match, evidence: [evidence] });
      }
    }

    // Rank with headroom, collapse, THEN cut to the limit. Collapsing after the
    // cut would hand back fewer results than asked for: a four-verse anchor run
    // inside the top 25 becomes one row, and the three freed slots stay empty
    // while genuinely different passages sit just outside the window.
    const limit = askedLimit ?? DEFAULT_LIMIT;
    const candidates = subsumeCompletePhraseRestatements(
      // Complete-match subsumption (0.10.0 stage 3): a complete whole-query
      // exact_phrase match drops its same-token token_overlap/proximity
      // restatement before ranking. See subsumeCompletePhraseRestatements.
      mergeCandidates(contributions),
      completePhraseTargets,
    );
    // Popularity for the word-only rows (0.16.0). Asked for the candidates of
    // this search and no one else's, and asked at all only when some
    // candidate could actually use it — a search answered entirely by curated
    // evidence never touches the table. One batched read (G11), before
    // ranking rather than after, because the rows it reorders can sit far
    // below the window: John 3:16 was 121st for `world`.
    //
    // ONE typed word only. On a longer query the lexical rows are not
    // unordered at all: their scores say WHICH of the typed words each verse
    // accounts for, and how much of the verse is what you asked about.
    // Ordering those by attention throws away a real answer and replaces it
    // with a popular one — measured: it took "the dog returns to its vomit"
    // off Proverbs 26:11 and on to Genesis 3:19.
    //
    // ONE WORD AS TYPED, which is not the same as one word after stopwords
    // are dropped. "you are gods" collapses to the single token `god`, but
    // the person typed a remembered line, and the verse that says it — the
    // whole phrase, Psalms 82:6 — must not be re-seated under whatever the
    // crowd looks up most (measured: it fell from 3rd to 97th). Jesse's own
    // rule draws the line in the same place: a single word is one thing, a
    // phrase or a question is another.
    const typedOneWord = !/\s/.test(query.trim());
    let popularity: ReadonlyMap<string, number> | undefined;
    if (hasVersePopularity && typedOneWord && tokens.length === 1) {
      const orderable = candidates.filter((candidate) =>
        candidate.evidence.every((evidence) => ORDERABLE_BY_POPULARITY.has(evidence.family)),
      );
      if (orderable.length > 0) {
        const ranks = await conceptRepository.versePopularity(
          orderable.map((candidate) => verses.get(candidate.targetId)!.verseId),
        );
        const byTarget = new Map<string, number>();
        for (const candidate of orderable) {
          const rank = ranks.get(verses.get(candidate.targetId)!.verseId);
          if (rank !== undefined) byTarget.set(candidate.targetId, rank);
        }
        popularity = byTarget;
      }
    }
    const ranked = rank(candidates, {
      ...options.rankOptions,
      limit: limit + COLLAPSE_HEADROOM,
      popularity,
    });
    // Pericope lookup for the ranked window (0.14.0/CO-3 PR 2): ONE batched
    // query (G11), asked only for verses NO curated anchor span governs —
    // authority order is fixed, an anchor-claimed verse never consults the
    // pericope path, so fetching for it would widen the window for nothing.
    const pericopeOf = new Map<number, PericopeRow>();
    if (hasPericopes) {
      const ungoverned = ranked
        .filter((result) => !anchorSpans.has(result.targetId))
        .map((result) => verses.get(result.targetId)!.verseId);
      if (ungoverned.length > 0) {
        for (const row of await repository.pericopesContaining(ungoverned)) {
          for (const verseId of ungoverned) {
            if (verseId >= row.startVerseId && verseId <= row.endVerseId) {
              pericopeOf.set(verseId, row);
            }
          }
        }
      }
    }
    const results = (
      collapseRuns(
        ranked.map((result) => {
          const verse = verses.get(result.targetId)!;
          return {
            targetId: result.targetId,
            reference: referenceLabel(verse),
            excerpt: verse.text,
            score: result.score,
            reasons: result.reasons,
          };
        }),
        verses,
        anchorSpans,
        spanInfo,
        pericopeOf,
      )
        .slice(0, limit)
        // Chip display polish (0.10.0 CO-2/F22), applied LAST — after
        // ranking, collapsing and the cut — so it is display-only by
        // construction: scores, order and the page are already decided.
        // Withheld chips' points still count (a result's score may exceed
        // the sum of its displayed chips). related() is deliberately
        // untouched: its only chip family (cross_reference, votes >= 1
        // against the corpus maximum) cannot produce a chip below the
        // display minimum, and passage_terms never appears there.
        //
        // Then the correction-citation pin (0.12.0/QR-5 round-2): on a
        // corrected query EVERY result must visibly cite every correction —
        // a result surfaced through concept/passage evidence has no
        // decorated token chip, and a citation only the machine-readable
        // corrections field carries is not "shown" (J31, covenant 5). Same
        // display seam, same guarantees: labels only, never points, scores
        // or order.
        .map((result) => {
          const polished = pinCorrectionCitations(
            polishChipsForDisplay(result.reasons),
            corrections,
          );
          return polished === result.reasons ? result : { ...result, reasons: polished };
        })
    );
    return { results, corrections };
  }

  async function relatedFor(reference: string): Promise<RelatedResult> {
      const trimmed = reference.trim();
      const attempt = await repository.resolveReference(trimmed);
      if (attempt.kind !== 'resolved') {
        // Same posture as passage(): lookups never fall through, and the
        // did-you-mean citation travels when one validated.
        return attempt.kind === 'invalid-reference' && attempt.suggestion
          ? { kind: 'invalid-reference', query: trimmed, suggestion: attempt.suggestion, ...identity }
          : { kind: 'invalid-reference', query: trimmed, ...identity };
      }
      const resolved = attempt.reference;

      if (!concepts) {
        return { kind: 'related', reference: resolved.label, concepts: [], results: [], ...identity };
      }

      const anchoring = await concepts.conceptsAnchoring(resolved.startId, resolved.endId);

      // Populate each concept's full anchor list, exactly as themes() does.
      // A consumer showing "this passage belongs to Refuge in trouble" wants
      // the rest of that concept's passages as the obvious next click, and an
      // empty array here reads as "this concept anchors nothing" rather than
      // as data we declined to fetch.
      const anchorsByConcept = new Map<string, string[]>();
      for (const anchor of await concepts.anchorVerses(
        anchoring.map((concept) => concept.conceptId),
      )) {
        const bucket = anchorsByConcept.get(anchor.conceptId);
        const label = referenceLabel(anchor);
        if (bucket) {
          if (!bucket.includes(label)) bucket.push(label);
        } else {
          anchorsByConcept.set(anchor.conceptId, [label]);
        }
      }

      // Seed cross-reference expansion from the verses the user actually
      // named. Unlike discovery, there is no query to be wrong about: the
      // passage IS the input, so its edges are exactly what was asked for.
      const seeds: number[] = [];
      for (let verseId = resolved.startId; verseId <= resolved.endId; verseId += 1) {
        seeds.push(verseId);
      }
      const maxVotes = await concepts.maxCrossReferenceVotes();
      const verses = new Map<string, ScriptureVerse>();
      const contributions: { verse: ScriptureVerse; evidence: ReturnType<typeof tokenEvidence> }[] =
        [];
      for (const edge of await concepts.expandCrossReferences(seeds)) {
        // A passage is not related to itself.
        if (edge.verseId >= resolved.startId && edge.verseId <= resolved.endId) continue;
        verses.set(targetIdFor(edge), edge);
        contributions.push({
          verse: edge,
          evidence: [crossReferenceEvidence(edge, maxVotes, resolved.label)],
        });
      }

      const { limit: _appsOwn, ...otherRankOptions } = options.rankOptions ?? {};
      const ranked = rank(
        mergeCandidates(contributions),
        askedLimit === undefined ? otherRankOptions : { ...otherRankOptions, limit: askedLimit },
      );
      return {
        kind: 'related',
        reference: resolved.label,
        concepts: anchoring.map((concept) => ({
          conceptId: concept.conceptId,
          label: concept.label,
          matchedOn: resolved.label,
          anchors: anchorsByConcept.get(concept.conceptId) ?? [],
        })),
        results: ranked.map((result) => {
          const verse = verses.get(result.targetId)!;
          return {
            targetId: result.targetId,
            reference: referenceLabel(verse),
            excerpt: verse.text,
            score: result.score,
            reasons: result.reasons,
          };
        }),
        ...identity,
      };
    }

  return {
    engineVersion: ENGINE_VERSION,
    corpusFingerprint: meta.corpusFingerprint,
    layerFingerprint: meta.layerFingerprint,

    async research(query: string): Promise<ResearchResult> {
      const trimmed = query.trim();

      // Step 1 — an explicit reference wins outright and short-circuits.
      // Discovery never runs for "Ps 46": the user asked for a passage, not
      // for verses that resemble the string "Ps 46".
      const attempt = await repository.resolveReference(trimmed);
      if (attempt.kind === 'resolved') {
        return {
          kind: 'reference',
          passage: await repository.loadPassage(attempt.reference),
          ...identity,
        };
      }
      if (attempt.kind === 'invalid-reference') {
        // Bare-number shapes with no resolving book and no citable
        // suggestion fall through to discovery (0.11.0/QR-4, J36):
        // "plans 29 11" is a Jeremiah 29:11 memory query, and dead-ending it
        // served nobody. Explicit-separator queries state reference intent
        // and stay typed invalid, carrying the did-you-mean when one
        // validated (suggestion only — never a silently opened guess, J35).
        if (attempt.fallthroughToDiscovery) {
          const discovered = await discoverOrPage(trimmed);
          return {
            kind: 'discovery',
            query: trimmed,
            results: discovered.results,
            ...(discovered.corrections.length > 0
              ? { corrections: discovered.corrections }
              : {}),
            ...identity,
          };
        }
        return attempt.suggestion
          ? { kind: 'invalid-reference', query: trimmed, suggestion: attempt.suggestion, ...identity }
          : { kind: 'invalid-reference', query: trimmed, ...identity };
      }

      const discovered = await discoverOrPage(trimmed);
      return {
        kind: 'discovery',
        query: trimmed,
        results: discovered.results,
        ...(discovered.corrections.length > 0 ? { corrections: discovered.corrections } : {}),
        ...identity,
      };
    },

    async themes(query: string): Promise<readonly ConceptMatch[]> {
      if (!concepts) return [];
      const tokens = significantWords(query);
      if (tokens.length === 0) return [];

      const matched = await concepts.matchConcepts(tokens);
      if (matched.length === 0) return [];

      // One anchor query for all matched concepts rather than one per concept:
      // the cost is the same and the ordering is stable.
      const anchors = await concepts.anchorVerses(matched.map((match) => match.conceptId));
      const byConcept = new Map<string, string[]>();
      for (const anchor of anchors) {
        const bucket = byConcept.get(anchor.conceptId);
        const label = referenceLabel(anchor);
        if (bucket) {
          if (!bucket.includes(label)) bucket.push(label);
        } else {
          byConcept.set(anchor.conceptId, [label]);
        }
      }

      // Most specific first — a three-word lexicon hit says more about intent
      // than a one-word one — then by id, so ties never depend on row order.
      return [...matched]
        .sort((a, b) =>
          b.matchedTokenCount !== a.matchedTokenCount
            ? b.matchedTokenCount - a.matchedTokenCount
            : a.conceptId < b.conceptId
              ? -1
              : 1,
        )
        .map((match) => ({
          conceptId: match.conceptId,
          label: match.label,
          matchedOn: match.matchedPhrase,
          anchors: byConcept.get(match.conceptId) ?? [],
        }));
    },

    async passage(reference: string): Promise<PassageResult> {
      const trimmed = reference.trim();
      const attempt = await repository.resolveReference(trimmed);
      if (attempt.kind === 'resolved') {
        return {
          kind: 'passage',
          passage: await repository.loadPassage(attempt.reference),
          ...identity,
        };
      }
      // A lookup has nothing to fall through to, so every non-resolution is
      // typed invalid here — but the did-you-mean citation still travels.
      return attempt.kind === 'invalid-reference' && attempt.suggestion
        ? { kind: 'invalid-reference', query: trimmed, suggestion: attempt.suggestion, ...identity }
        : { kind: 'invalid-reference', query: trimmed, ...identity };
    },

    related: relatedFor,

    async forSong(input: SongInput): Promise<ResearchResult> {
      // Fields are concatenated in a FIXED order, most-intentional first, and
      // lyrics are truncated. Both choices are about determinism and noise
      // rather than taste: field order must not depend on object key order,
      // and a full lyric sheet contributes hundreds of low-IDF tokens that
      // would swamp a stated theme without adding evidence.
      const parts: string[] = [];
      if (input.themes?.length) parts.push(input.themes.join(' '));
      if (input.title) parts.push(input.title);
      if (input.lyrics) parts.push(significantWords(input.lyrics).slice(0, MAX_LYRIC_TOKENS).join(' '));
      const query = parts.join(' ').trim();

      // forSong() never corrects (0.12.0/QR-5): lyrics are quoted text, not a
      // fallible typed query, and a silent rewrite inside a song's own words
      // is exactly the failure mode the correction feature forbids.
      const results = query === '' ? [] : (await discover(query)).results;

      // A foundational reference is a claim the writer made about the song, so
      // its curated edges are admitted alongside discovery — but never as the
      // only input, and never seeded from lyrics, which are not a claim.
      if (input.foundationalRef && concepts) {
        const attempt = await repository.resolveReference(input.foundationalRef);
        if (attempt.kind === 'resolved') {
          const related = await relatedFor(input.foundationalRef);
          if (related.kind === 'related') {
            const seen = new Set(results.map((result) => result.targetId));
            const merged = [...results];
            for (const extra of related.results) {
              if (!seen.has(extra.targetId)) merged.push(extra);
            }
            merged.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.targetId < b.targetId ? -1 : 1));
            return { kind: 'discovery', query, results: merged, ...identity };
          }
        }
      }

      return { kind: 'discovery', query, results, ...identity };
    },

    async close(): Promise<void> {
      await repository.close();
    },
  };
}

/** A grouping span's own extent and the source(s) that named it. */
export interface GroupingSpanInfo {
  readonly startVerseId: number;
  readonly endVerseId: number;
  readonly sourceIds: ReadonlySet<string>;
}

/**
 * What the page's own columns say about one verse of one of its passages. A
 * verse shown only so that its neighbor can be read rightly has nothing of its
 * own to say, and says nothing.
 */
function pageEvidence(
  alias: CuratedAliasRow,
  verse: ScriptureVerse,
  anchor: ConceptAnchorRow | undefined,
  /** A passage of the follower's theme that lies inside it, where the follower is the wider of the two. */
  inside?: ConceptAnchorRow,
): Evidence[] {
  const page = alias.page!;
  // Equal counts of two: the whole search is what was matched, so the anchor
  // speaks at its curated weight and no less.
  const theme = anchor ? [conceptAnchorEvidence(anchor, 2, 2)] : [];
  if (page.kind === 'answer') {
    const beyondTorrey =
      page.warrant === 'torrey' &&
      (page.warrantStartVerseId !== alias.startVerseId || page.warrantEndVerseId !== alias.endVerseId);
    const wider =
      beyondTorrey || (!anchor && page.sameSubject)
        ? sectionLabel(verse.bookName, page.warrantStartVerseId!, page.warrantEndVerseId!)
        : null;
    return [...theme, pageChoiceEvidence(alias, wider)];
  }
  const list = (listed: string | null): string[] => (listed ?? '').split(', ').filter((form) => form !== '');
  const others = list(page.similarWords);
  const whole = ` ${normalizedPhrase(verse.text)} `;
  const opposites = others
    .filter((form) => form.startsWith(OPPOSITE_WORD_MARK))
    .map((form) => form.slice(OPPOSITE_WORD_MARK.length))
    .filter((form) => whole.includes(` ${form} `));
  // A word that stands only inside an opposite form ("futile" in "not futile") is not there in
  // its own sense: the word and its synonyms are looked for in what the opposite forms leave.
  const rest = [...opposites]
    .sort((a, b) => b.length - a.length)
    .reduce((text, form) => text.split(` ${form} `).join(' | '), whole);
  const held = (listed: readonly string[]): string[] => listed.filter((form) => rest.includes(` ${form} `));
  const own = held(list(alias.locator));
  // The searched word itself says enough; a synonym speaks only where it stands
  // alone, and a word of the opposite meaning only where neither stands.
  const similar = own.length > 0 ? [] : held(others.filter((form) => !form.startsWith(OPPOSITE_WORD_MARK)));
  const opposite = own.length > 0 || similar.length > 0 ? [] : opposites;
  return [
    ...theme,
    ...(own.length > 0 ? [pageWordEvidence('Shared', own)] : []),
    ...(similar.length > 0 ? [pageWordEvidence('Similar', similar)] : []),
    ...(opposite.length > 0 ? [pageWordEvidence('Opposite', opposite)] : []),
    ...(inside
      ? [pageChoiceEvidence(alias, sectionLabel(inside.bookName, inside.anchorStartVerseId, inside.anchorEndVerseId), inside.conceptLabel)]
      : []),
  ];
}

/** On a page the theme is what a reader learns from; that somebody chose it comes second. */
function themeReasonFirst(result: DiscoveryResult): DiscoveryResult {
  const order = (reasons: readonly Reason[]): readonly Reason[] => [
    ...reasons.filter((reason) => reason.label !== PAGE_CHOICE_LABEL),
    ...reasons.filter((reason) => reason.label === PAGE_CHOICE_LABEL),
  ];
  return {
    ...result,
    reasons: order(result.reasons),
    ...(result.verses
      ? { verses: result.verses.map((verse) => ({ ...verse, reasons: order(verse.reasons) })) }
      : {}),
  };
}

/**
 * Label a section span. Uses the engine's own bbcccvvv codec (parseVerseId)
 * — legitimate here, unlike inside the hit-label logic below, because the
 * section's endpoints may not be surfaced verses at all: the codec is the
 * only witness to their chapter:verse. Spans never cross books (anchor refs
 * and pericopes are both book-scoped by construction).
 */
function sectionLabel(bookName: string, startVerseId: number, endVerseId: number): string {
  const start = parseVerseId(startVerseId);
  const end = parseVerseId(endVerseId);
  return startVerseId === endVerseId
    ? `${bookName} ${start.chapter}:${start.verse}`
    : start.chapter === end.chapter
      ? `${bookName} ${start.chapter}:${start.verse}-${end.verse}`
      : `${bookName} ${start.chapter}:${start.verse}-${end.chapter}:${end.verse}`;
}

/**
 * Collapse the surfaced verses of ONE grouping unit into a single
 * passage-level row. Two mechanisms feed it, in FIXED authority order:
 *
 * 1. Curated anchor spans (0.10.0 stage 7 semantics, unchanged: span
 *    MEMBERSHIP, not rank adjacency) — a passage a human named for a theme.
 *    Checked first: a verse any anchor span claims belongs to the anchor
 *    path and is never considered for pericope runs, so pericope provenance
 *    can never usurp anchor provenance (the anchor-grouping-explained
 *    fixture pins this).
 * 2. Derived pericopes (0.14.0/CO-3 PR 2) — a structural sectioning fact
 *    (OpenBible section counts). Deliberately MORE conservative than the
 *    anchor path, because nobody named THIS passage for THIS query: members
 *    must be consecutive in rank AND verseId-consecutive AND share one
 *    pericope. A boundary is never crossed (the Terah fixture pins this),
 *    and ±1 verse-id adjacency structurally cannot cross a chapter — the
 *    documented v1 limitation that grouping never crosses a chapter even
 *    when a pericope does.
 *
 * Since 0.14.0 a merged row also SAYS why its verses travel together: it
 * carries `verses[]` (each member's own evidence, uncollapsed) and a typed
 * `grouping` naming the section span and the source that drew it — for
 * anchor runs the anchor's own source(s), for pericope runs
 * 'openbible-sections' plus the summed boundary vote at the section's start
 * verse, read from the same artifact row the derivation stored. Grouping
 * contributes ZERO points: the merged score is the max of the members,
 * never a sum — a passage must not outrank by having more mediocre verses —
 * and the row's `reference` spans the HITS, never the whole section.
 *
 * Why this exists: a ranged anchor emits one candidate per verse, and results
 * carrying authoritative evidence are deliberately exempt from group
 * diversification — a genuine multi-verse hit must never be thinned for the
 * sake of variety. Correct for exact-phrase matches; wrong for a curated span,
 * where the results ARE one passage. `communion` returned 1 Corinthians
 * 11:23, :24, :25 and :26 at identical scores, spending the whole top of the
 * list on a passage a human had already grouped.
 *
 * Until 0.10.0 this required RANK adjacency, which made the collapse depend
 * on what happened to rank in between: `praise` filled five slots with
 * individual verses of Psalm 150 because they ranked non-adjacently, and one
 * differently-scored verse of a span broke the whole merge. The span is the
 * unit because a person chose it — whether its verses rank consecutively is
 * an accident of the other evidence. Now every surfaced member of a span
 * merges into one row at the position of its best-ranked member; the members
 * below drop and the results shift up. That is the point: the passage
 * occupies one slot, not N.
 *
 * Determinism: pass 1 assigns each result a governing span — the span, among
 * the spans it belongs to, covering the most surfaced results (ties broken by
 * span key ascending) — and pass 2 emits in rank order, so the output is a
 * pure function of the ranker's total order and data already in the artifact.
 * Nothing is inferred, and equal inputs collapse identically on every
 * platform.
 *
 * The merged row is honest about what surfaced: its reference spans the
 * surfaced members (canonical min..max), the excerpt is their texts in
 * canonical verse order, the score is the best member's (existing policy),
 * and reasons merge strongest-per-label so the chips explain the passage
 * rather than an arbitrary one of its verses.
 */
export function collapseRuns(
  results: readonly DiscoveryResult[],
  verses: ReadonlyMap<string, ScriptureVerse>,
  anchorSpans: ReadonlyMap<string, ReadonlySet<string>>,
  spanInfo: ReadonlyMap<string, GroupingSpanInfo>,
  pericopeOf: ReadonlyMap<number, PericopeRow>,
): readonly DiscoveryResult[] {
  // Pass 1a — how many surfaced results does each span cover? Counted over
  // the results actually present, so a span mostly outside the ranked window
  // does not outvote one that is really here.
  const spanCounts = new Map<string, number>();
  for (const result of results) {
    const spans = anchorSpans.get(result.targetId);
    if (!spans) continue;
    for (const span of spans) {
      spanCounts.set(span, (spanCounts.get(span) ?? 0) + 1);
    }
  }

  // Pass 1b — each result's governing span: most surfaced members first,
  // then span key ascending. A verse inside two overlapping curated spans
  // joins the one that gathers more of this result page (deterministic, and
  // the larger passage is the one the page is actually showing).
  const governing = new Map<string, string>();
  const members = new Map<string, DiscoveryResult[]>();
  for (const result of results) {
    const spans = anchorSpans.get(result.targetId);
    if (!spans || spans.size === 0 || !verses.has(result.targetId)) continue;
    let chosen: string | null = null;
    for (const span of spans) {
      if (
        chosen === null ||
        (spanCounts.get(span) ?? 0) > (spanCounts.get(chosen) ?? 0) ||
        ((spanCounts.get(span) ?? 0) === (spanCounts.get(chosen) ?? 0) && span < chosen)
      ) {
        chosen = span;
      }
    }
    governing.set(result.targetId, chosen!);
    const bucket = members.get(chosen!);
    if (bucket) bucket.push(result);
    else members.set(chosen!, [result]);
  }

  // Pass 1c — pericope runs among the UNGOVERNED results (fixed authority
  // order: anchor membership was decided above and is never revisited). A
  // run is a maximal sequence of results that are consecutive in rank,
  // verseId-consecutive (±1 — which cannot cross a chapter under bbcccvvv),
  // and members of ONE pericope. Rank adjacency is measured over the INPUT
  // ranked list, before any merging — the conservative reading: an
  // interloper between two section-mates keeps them apart.
  const runOf = new Map<string, number>();
  const runs: DiscoveryResult[][] = [];
  {
    let current: DiscoveryResult[] = [];
    let currentPericope: PericopeRow | null = null;
    const flush = (): void => {
      if (current.length >= 2) {
        const index = runs.length;
        runs.push(current);
        for (const member of current) runOf.set(member.targetId, index);
      }
      current = [];
      currentPericope = null;
    };
    for (const result of results) {
      const verse = verses.get(result.targetId);
      const pericope =
        governing.has(result.targetId) || verse === undefined
          ? undefined
          : pericopeOf.get(verse.verseId);
      if (!verse || !pericope) {
        flush();
        continue;
      }
      if (
        currentPericope !== null &&
        pericope.startVerseId === currentPericope.startVerseId &&
        Math.abs(verse.verseId - verses.get(current[current.length - 1]!.targetId)!.verseId) === 1
      ) {
        current.push(result);
        continue;
      }
      flush();
      current = [result];
      currentPericope = pericope;
    }
    flush();
  }

  /**
   * Build the merged passage row for one group. Canonical verse order for
   * the label and the excerpt; rank order decides WHERE the row sits (at the
   * best member) and the targetId (the best member's, so consumers can still
   * address the passage and fixture range-matching keeps working unchanged).
   */
  const mergeGroup = (
    head: DiscoveryResult,
    group: readonly DiscoveryResult[],
    grouping: ResultGrouping | null,
  ): DiscoveryResult => {
    const canonical = [...group].sort(
      (a, b) => verses.get(a.targetId)!.verseId - verses.get(b.targetId)!.verseId,
    );
    const first = verses.get(canonical[0]!.targetId)!;
    const final = verses.get(canonical[canonical.length - 1]!.targetId)!;

    // Reasons merged by label, strongest kept, so the chip still explains the
    // passage rather than an arbitrary one of its verses.
    const byLabel = new Map<string, Reason>();
    for (const item of group) {
      for (const reason of item.reasons) {
        const existing = byLabel.get(reason.label);
        if (!existing || reason.points > existing.points) byLabel.set(reason.label, reason);
      }
    }
    const reasons = [...byLabel.values()].sort((a, b) =>
      b.points !== a.points ? b.points - a.points : a.label < b.label ? -1 : 1,
    );

    // Per-verse evidence, uncollapsed (0.14.0): members are plain rows by
    // construction, so their own fields ARE the GroupedVerse shape.
    const memberVerses: GroupedVerse[] = canonical.map((item) => ({
      targetId: item.targetId,
      reference: item.reference,
      excerpt: item.excerpt,
      score: item.score,
      reasons: item.reasons,
    }));

    return {
      targetId: head.targetId,
      reference:
        first.verseId === final.verseId
          ? canonical[0]!.reference
          : first.chapter === final.chapter
            ? `${referenceLabel(first)}-${final.verse}`
            : // Reachable only for a span crossing a chapter boundary. Written
              // correctly regardless of the bbcccvvv id encoding: that is not
              // this function's invariant to rely on, and "Psalms 22:31-1" is
              // the kind of wrong that survives review because nobody can
              // produce it on demand.
              `${referenceLabel(first)}-${final.chapter}:${final.verse}`,
      excerpt: canonical.map((item) => item.excerpt).join(' '),
      score: Math.max(...group.map((item) => item.score)),
      reasons,
      ...(grouping ? { verses: memberVerses, grouping } : {}),
    };
  };

  // Pass 2 — emit in rank order. The first-encountered member of a group
  // becomes the merged passage row; later members drop and everything below
  // shifts up.
  const emitted = new Set<string>();
  const emittedRuns = new Set<number>();
  const output: DiscoveryResult[] = [];
  for (const result of results) {
    const span = governing.get(result.targetId);
    if (span === undefined) {
      const runIndex = runOf.get(result.targetId);
      if (runIndex === undefined) {
        output.push(result);
        continue;
      }
      if (emittedRuns.has(runIndex)) continue;
      emittedRuns.add(runIndex);
      const group = runs[runIndex]!;
      const pericope = pericopeOf.get(verses.get(result.targetId)!.verseId)!;
      output.push(
        mergeGroup(result, group, {
          section: {
            reference: sectionLabel(
              verses.get(result.targetId)!.bookName,
              pericope.startVerseId,
              pericope.endVerseId,
            ),
            startVerseId: pericope.startVerseId,
            endVerseId: pericope.endVerseId,
          },
          provenance: {
            sourceId: pericope.sourceId,
            label: sourceLabel(pericope.sourceId),
            boundaryVotes: pericope.boundaryVotes,
          },
        }),
      );
      continue;
    }
    if (emitted.has(span)) continue;
    emitted.add(span);

    const group = members.get(span)!;
    if (group.length === 1) {
      output.push(result);
      continue;
    }

    // The span's own provenance explains the merge (0.14.0): the anchor's
    // source(s), ascending-joined when several agree — the same convention
    // the stage-6 chips use. Absent spanInfo (the legacy 3-argument entry
    // point) the merged row keeps its exact pre-0.14.0 shape.
    const info = spanInfo.get(span);
    output.push(
      mergeGroup(
        result,
        group,
        info
          ? {
              section: {
                reference: sectionLabel(
                  verses.get(result.targetId)!.bookName,
                  info.startVerseId,
                  info.endVerseId,
                ),
                startVerseId: info.startVerseId,
                endVerseId: info.endVerseId,
              },
              provenance: {
                sourceId: [...info.sourceIds].sort().join('+'),
                label: [...info.sourceIds]
                  .sort()
                  .map((id) => sourceLabel(id))
                  .join(' + '),
              },
            }
          : null,
      ),
    );
  }

  return output;
}

/**
 * The 0.13.0 entry point, kept for compatibility: anchor-span collapse only,
 * no pericope runs, merged rows in their exact pre-0.14.0 shape (no
 * `verses`/`grouping` — those need the span provenance the 5-argument
 * `collapseRuns` receives). `discover()` no longer calls this.
 */
export function collapseAnchorRuns(
  results: readonly DiscoveryResult[],
  verses: ReadonlyMap<string, ScriptureVerse>,
  anchorSpans: ReadonlyMap<string, ReadonlySet<string>>,
): readonly DiscoveryResult[] {
  return collapseRuns(results, verses, anchorSpans, new Map(), new Map());
}
