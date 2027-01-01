/**
 * Verse popularity — how often a verse is looked up, derived from OpenBible's
 * two community-vote files (CC BY 4.0).
 *
 * WHAT THIS IS NOT. It is not a theology score and it is not evidence that a
 * verse fits anything (covenant #6). Nothing here adds a single point to a
 * result's score, and no curated passage ever moves because of it. It exists
 * for one job: when a search returns a pile of verses whose ONLY claim is
 * that the typed word occurs in them, something has to decide which comes
 * first, and today that decision is "whichever book comes earlier in the
 * Bible". Community attention is a better answer to an unanswerable question
 * than canonical accident — and a worse answer than anything a human curated,
 * which is why it is confined to the rows nobody has ordered.
 *
 * DERIVATION, in integers on purpose. Floating-point sums are order- and
 * platform-dependent, and this feeds a fingerprint and an ordering that must
 * be byte-identical everywhere (covenant #2). Every contribution is scaled by
 * SHARE_SCALE and rounded to an integer BEFORE it is added, so the totals are
 * exact and reproducible.
 *
 *   topic points: for each topic row whose range covers the verse, the row's
 *     quality score (percentage of votes for that passage), divided evenly
 *     across the corpus verses the row spans. A row naming one verse gives it
 *     everything; a row naming a chapter gives each verse a share.
 *   cross-reference points: the same, over the votes on edges POINTING AT
 *     this verse — how often readers affirmed it as worth turning to.
 *
 * ORDER: topic points first, then cross-reference points, then verse id.
 * Lexicographic rather than blended, because any blend would need a weight
 * nobody has reviewed. Topic votes are the direct signal ("this verse belongs
 * to this subject"); cross-reference votes order the ~28% of verses that
 * carry no topic vote at all.
 */

import type { CrossReferenceRow, TopicAnchorRow } from './importers/openbibleImporter.js';

/** Fixed-point scale for one vote share. Reviewed constant; see the header. */
export const SHARE_SCALE = 1000;

export interface VersePopularityRow {
  readonly verseId: number;
  /** Scaled topic-vote total (SHARE_SCALE fixed point). */
  readonly topicPoints: number;
  /** Scaled incoming cross-reference vote total (SHARE_SCALE fixed point). */
  readonly xrefPoints: number;
}

export interface RankedVersePopularityRow extends VersePopularityRow {
  /** Dense 1..N over the verses this artifact carries. 1 is the most looked up. */
  readonly rank: number;
}

/**
 * Verses of `presentVerseIds` inside [start, end], in ascending order.
 *
 * `sortedVerseIds` must be the ascending array of the same ids: the scan is a
 * binary search plus a walk, because the alternative — materializing every
 * integer in a range — is unbounded on a malformed row.
 */
function versesInRange(
  sortedVerseIds: readonly number[],
  start: number,
  end: number,
): readonly number[] {
  let low = 0;
  let high = sortedVerseIds.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (sortedVerseIds[middle]! < start) low = middle + 1;
    else high = middle;
  }
  const out: number[] = [];
  for (let index = low; index < sortedVerseIds.length && sortedVerseIds[index]! <= end; index += 1) {
    out.push(sortedVerseIds[index]!);
  }
  return out;
}

export interface VersePopularityInput {
  readonly topicRows: readonly TopicAnchorRow[];
  readonly crossReferences: readonly CrossReferenceRow[];
  readonly presentVerseIds: ReadonlySet<number>;
}

/**
 * The scaled vote totals, one row per verse that earned any. Verses nobody
 * voted on are absent rather than stored as zero; `rankVersePopularity` gives
 * them their rank at the bottom.
 */
export function deriveVersePopularity(input: VersePopularityInput): readonly VersePopularityRow[] {
  const sorted = [...input.presentVerseIds].sort((a, b) => a - b);
  const topic = new Map<number, number>();
  const xref = new Map<number, number>();

  for (const row of input.topicRows) {
    // A downvoted row is the community saying the passage does NOT belong;
    // importing it as attention would invert its meaning (same rule the
    // cross-reference importer applies to votes below 1).
    if (!(row.score > 0)) continue;
    const verses = versesInRange(sorted, row.startVerseId, row.endVerseId);
    if (verses.length === 0) continue;
    const share = Math.round((row.score * SHARE_SCALE) / verses.length);
    if (share === 0) continue;
    for (const verseId of verses) topic.set(verseId, (topic.get(verseId) ?? 0) + share);
  }

  for (const row of input.crossReferences) {
    if (!(row.votes > 0)) continue;
    const verses = versesInRange(sorted, row.toStartVerseId, row.toEndVerseId);
    if (verses.length === 0) continue;
    const share = Math.round((row.votes * SHARE_SCALE) / verses.length);
    if (share === 0) continue;
    for (const verseId of verses) xref.set(verseId, (xref.get(verseId) ?? 0) + share);
  }

  const verseIds = [...new Set([...topic.keys(), ...xref.keys()])].sort((a, b) => a - b);
  return verseIds.map((verseId) => ({
    verseId,
    topicPoints: topic.get(verseId) ?? 0,
    xrefPoints: xref.get(verseId) ?? 0,
  }));
}

/**
 * Dense ranks over every verse the artifact carries, most looked up first.
 *
 * Verses with no votes rank below every verse with any, in Bible order. The
 * comparator is a total order (verse ids are unique), so the ranking never
 * depends on sort stability.
 */
export function rankVersePopularity(
  rows: readonly VersePopularityRow[],
  presentVerseIds: ReadonlySet<number>,
): readonly RankedVersePopularityRow[] {
  const byVerse = new Map(rows.map((row) => [row.verseId, row]));
  const all = [...presentVerseIds].sort((a, b) => a - b);
  const ordered = [...all].sort((a, b) => {
    const left = byVerse.get(a);
    const right = byVerse.get(b);
    const topicDelta = (right?.topicPoints ?? 0) - (left?.topicPoints ?? 0);
    if (topicDelta !== 0) return topicDelta;
    const xrefDelta = (right?.xrefPoints ?? 0) - (left?.xrefPoints ?? 0);
    if (xrefDelta !== 0) return xrefDelta;
    return a - b;
  });
  return ordered.map((verseId, index) => ({
    verseId,
    rank: index + 1,
    topicPoints: byVerse.get(verseId)?.topicPoints ?? 0,
    xrefPoints: byVerse.get(verseId)?.xrefPoints ?? 0,
  }));
}
