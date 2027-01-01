/**
 * The pure scoring core. Pattern ported from LH Worship Setlist's
 * `src/lib/reco/engine.ts`: this module imports no database and no corpus
 * module, takes fully pre-extracted evidence, and is therefore unit-testable
 * in isolation. Only the orchestrator (`engine/src/index.ts`) touches I/O.
 *
 * Determinism is the product here. Same engine version + same corpus
 * fingerprint + same query MUST yield byte-identical ordering on every
 * platform, which is why every comparison below ends in a total-order
 * tie-break and no step depends on input order or Map iteration order.
 */

import type { Evidence, Reason, SignalFamily } from '../reasons/types.js';
import { isAuthoritative } from '../reasons/types.js';
import { applyBudgets, DEFAULT_BUDGETS, type SignalBudgets } from './budgets.js';

export interface Candidate {
  /** Stable target id — the final tie-break, so ordering never wobbles. */
  readonly targetId: string;
  /** Pericope or passage grouping key, used for diversification. */
  readonly groupId: string;
  readonly evidence: readonly Evidence[];
}

export interface RankedResult {
  readonly targetId: string;
  readonly groupId: string;
  readonly score: number;
  readonly reasons: readonly Reason[];
  readonly capped: boolean;
}

export interface RankOptions {
  readonly budgets?: SignalBudgets;
  /**
   * Most results returned. Left out, an ordinary search returns 25 and a
   * whole-search page returns every row it has. A whole number of zero or
   * more: `createEngine` throws a `RangeError` for anything else, and zero
   * returns no results.
   */
  readonly limit?: number;
  /**
   * Most results allowed from one passage group, applied ONLY to results
   * carrying no authoritative evidence. Per the 2026-07-20 rule, results
   * "diversify by passage context only after high-confidence direct matches
   * are protected" — a genuine 6-verse exact-phrase hit in one chapter must
   * never be thinned for the sake of variety.
   */
  readonly maxPerGroup?: number;
  /**
   * Verse popularity by targetId, lowest = most looked up (0.16.0). Supplied
   * by the orchestrator from the artifact; left out on an artifact that
   * carries none, and then ordering is exactly what it was without it.
   */
  readonly popularity?: ReadonlyMap<string, number>;
}

/**
 * The families that leave a result UNORDERED (0.16.0).
 *
 * A result every one of whose reasons is in this set is saying one thing:
 * the word you typed occurs here. Nothing has judged it — no curated source
 * named it, no concept claimed it, no phrase matched — so the order among
 * these rows was decided by where the verse sits in the Bible. Those are the
 * rows, and the only rows, that verse popularity may reorder.
 */
export const ORDERABLE_BY_POPULARITY: ReadonlySet<SignalFamily> = new Set<SignalFamily>([
  'token_overlap',
  'proximity',
  'word_other_translation',
]);

export const DEFAULT_LIMIT = 25;
export const DEFAULT_MAX_PER_GROUP = 3;

/**
 * Total order over scored results: score desc, then authoritative-first (so a
 * direct match outranks an equal-scoring pile of hints), then — at an exact
 * tie between two authoritative results — curated-anchor-first, then targetId
 * asc. targetId is the documented final tie-break and is unique, so this
 * comparator never returns 0 for distinct results — no reliance on sort
 * stability.
 */
function compareResults(a: RankedResult, b: RankedResult): number {
  if (b.score !== a.score) return b.score - a.score;
  const aAuth = a.reasons.some((reason) => isAuthoritative(reason.family));
  const bAuth = b.reasons.some((reason) => isAuthoritative(reason.family));
  if (aAuth !== bAuth) return aAuth ? -1 : 1;
  // Equal-score curated tie-break (0.10.0 stage 3): at an EXACT score tie
  // between two authoritative results, the one a curated source anchors
  // orders before one whose authority is a verbatim string hit alone. At
  // identical evidence weight, preferring the passage a named human recorded
  // for this concept over "the string occurs" is the product's stated reason
  // to exist — and it adjudicates no theology: it prefers recorded human
  // curation, not a doctrine. It fires ONLY on exact ties between
  // authoritative results; unequal scores are never reordered, and the
  // comparator remains a total order.
  if (aAuth && bAuth) {
    const aAnchor = a.reasons.some((reason) => reason.family === 'concept_anchor');
    const bAnchor = b.reasons.some((reason) => reason.family === 'concept_anchor');
    if (aAnchor !== bAnchor) return aAnchor ? -1 : 1;
  }
  return a.targetId < b.targetId ? -1 : a.targetId > b.targetId ? 1 : 0;
}

/**
 * Reorders the word-only rows by popularity, IN PLACE and IN THEIR OWN SEATS.
 *
 * The rule the whole design rests on: this takes no seat from anything else.
 * It reads the positions the word-only results already hold in the sorted
 * list, re-sorts that set among themselves, and writes them back into exactly
 * those positions. Every other result — curated, concept, phrase, page,
 * cross-reference — keeps the index it had, so "order the unordered" is a
 * property of the code rather than a claim about it.
 *
 * Ordering within the set: most looked up first, then the ordinary
 * comparator, which ends in targetId and is a total order. A verse the
 * artifact has no rank for sorts after every verse that has one, in the order
 * it already had.
 */
function orderUnorderedByPopularity(
  results: RankedResult[],
  popularity: ReadonlyMap<string, number> | undefined,
): void {
  if (popularity === undefined || popularity.size === 0) return;
  // Two pools, never one. A verse that holds the word in the shipped text and
  // a verse that only holds it in another translation are both "unordered",
  // but the second must stay under the first — that is the whole promise of
  // word_other_translation's budget, and a single pool would let popularity
  // lift a 0.5-point row over an honest match. Each pool is re-seated within
  // its own seats, so the boundary between them cannot move.
  for (const pool of [false, true]) {
    const seats: number[] = [];
    const movable: RankedResult[] = [];
    for (const [index, result] of results.entries()) {
      if (!result.reasons.every((reason) => ORDERABLE_BY_POPULARITY.has(reason.family))) continue;
      const shippedTextSaysIt = !result.reasons.some(
        (reason) => reason.family === 'word_other_translation',
      );
      if (shippedTextSaysIt === pool) continue;
      seats.push(index);
      movable.push(result);
    }
    if (seats.length < 2) continue;
    const UNRANKED = Number.MAX_SAFE_INTEGER;
    movable.sort((a, b) => {
      const left = popularity.get(a.targetId) ?? UNRANKED;
      const right = popularity.get(b.targetId) ?? UNRANKED;
      if (left !== right) return left - right;
      return compareResults(a, b);
    });
    for (const [offset, seat] of seats.entries()) results[seat] = movable[offset]!;
  }
}

export function rank(
  candidates: readonly Candidate[],
  options: RankOptions = {},
): readonly RankedResult[] {
  const budgets = options.budgets ?? DEFAULT_BUDGETS;
  const limit = options.limit ?? DEFAULT_LIMIT;
  const maxPerGroup = options.maxPerGroup ?? DEFAULT_MAX_PER_GROUP;

  const scored: RankedResult[] = candidates.map((candidate) => {
    const { score, reasons, capped } = applyBudgets(candidate.evidence, budgets);
    return {
      targetId: candidate.targetId,
      groupId: candidate.groupId,
      score,
      reasons,
      capped,
    };
  });

  // Drop zero-evidence candidates rather than ranking them arbitrarily.
  const surviving = scored.filter((result) => result.reasons.length > 0);
  surviving.sort(compareResults);
  orderUnorderedByPopularity(surviving, options.popularity);

  const groupCounts = new Map<string, number>();
  const output: RankedResult[] = [];
  const deferred: RankedResult[] = [];

  for (const result of surviving) {
    if (output.length >= limit) break;
    const authoritative = result.reasons.some((reason) => isAuthoritative(reason.family));
    const used = groupCounts.get(result.groupId) ?? 0;
    if (!authoritative && used >= maxPerGroup) {
      deferred.push(result);
      continue;
    }
    groupCounts.set(result.groupId, used + 1);
    output.push(result);
  }

  // Diversification thins, it never discards: if the capped groups left room
  // under the limit, deferred results return in their original total order.
  for (const result of deferred) {
    if (output.length >= limit) break;
    output.push(result);
  }

  return output;
}
