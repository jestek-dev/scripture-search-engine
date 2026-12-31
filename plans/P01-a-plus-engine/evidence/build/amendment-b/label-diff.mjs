/**
 * P01 amendment B4.2, proof: compares two files written by label-dump.mts and attributes every
 * difference. Prints page ids and verse ids only.
 *
 *   node label-diff.mjs <before.json> <after.json>
 *
 * A verse is "same" when its row and its labels are the same in both; "changed" when it stands
 * in both with a different row or label; "added" or "removed" when only one holds it. Each
 * changed verse is printed with both label lists, and each is put under one cause:
 *   opposite        a label "Similar word(s): x" became "Opposite word(s): x" (B4.2)
 *   theme-follower  a following passage wider than its theme's anchor: "Theme: x" became
 *                   "Chosen for this search [...; includes <anchor> from the theme: x]" (B4.4)
 *   theme-chosen    a chosen passage was widened past its theme's anchor (the pages of B0), so
 *                   the theme's own label no longer stands on it; "Chosen for this search" stays
 *   words           the page's file lists another form of the same similar word (the pages of B0)
 *   torrey          a source line gained "includes <ref>, named in Torrey's ..." (B4.1; none until built)
 *   row             the labels are the same; the verse stands in a wider or narrower row (B0)
 *   other           anything else: a finding
 */
import { readFileSync } from 'node:fs';

const [before, after] = process.argv.slice(2).map((path) => JSON.parse(readFileSync(path, 'utf8')));
const count = { same: 0, changed: 0, added: 0, removed: 0 };
const causes = { opposite: 0, 'theme-follower': 0, 'theme-chosen': 0, words: 0, torrey: 0, row: 0, other: 0 };
const lines = [];
const pagesOnly = { before: [], after: [] };
for (const id of new Set([...Object.keys(before), ...Object.keys(after)])) {
  if (before[id] === undefined) pagesOnly.after.push(id);
  if (after[id] === undefined) pagesOnly.before.push(id);
  const was = before[id] ?? {};
  const is = after[id] ?? {};
  for (const verse of new Set([...Object.keys(was), ...Object.keys(is)])) {
    if (was[verse] === undefined) { count.added += 1; lines.push(`added    ${id} ${verse}: ${is[verse].join(' | ')}`); continue; }
    if (is[verse] === undefined) { count.removed += 1; lines.push(`removed  ${id} ${verse}: ${was[verse].join(' | ')}`); continue; }
    if (JSON.stringify(was[verse]) === JSON.stringify(is[verse])) { count.same += 1; continue; }
    count.changed += 1;
    const [rowWas, ...labelsWas] = was[verse];
    const [rowIs, ...labelsIs] = is[verse];
    const gone = labelsWas.filter((label) => !labelsIs.includes(label));
    const come = labelsIs.filter((label) => !labelsWas.includes(label));
    const opposite = gone.length > 0 && gone.every((label) => /^Similar words?: /.test(label)) && come.some((label) => /^Opposite words?: /.test(label));
    const isWord = (label) => /^(Similar|Shared) words?: /.test(label);
    const isTheme = (label) => label.startsWith('Theme: ');
    const follower = gone.length > 0 && gone.every(isTheme) && come.length === 1 && come[0].startsWith('Chosen for this search') && come[0].includes('from the theme: ');
    const chosen = gone.length > 0 && gone.every(isTheme) && come.length === 0 && rowWas !== rowIs && labelsIs.some((label) => label.startsWith('Chosen for this search'));
    const words = gone.length > 0 && come.length > 0 && gone.every(isWord) && come.every(isWord);
    const torrey = come.length > 0 && come.every((label) => /includes [^;\]]+, named in Torrey/.test(label));
    const cause = opposite ? 'opposite' : follower ? 'theme-follower' : chosen ? 'theme-chosen' : torrey ? 'torrey' : words ? 'words'
      : gone.length === 0 && come.length === 0 && rowWas !== rowIs ? 'row' : 'other';
    causes[cause] += 1;
    lines.push(`changed  ${id} ${verse} [${cause}]\n           was: ${was[verse].join(' | ')}\n           is:  ${is[verse].join(' | ')}`);
  }
}
console.log(`pages: ${Object.keys(before).length} before, ${Object.keys(after).length} after; only before: ${pagesOnly.before.join(', ') || 'none'}; only after: ${pagesOnly.after.join(', ') || 'none'}`);
console.log(`verses: ${count.same} same, ${count.changed} changed, ${count.added} added, ${count.removed} removed`);
console.log(`changed, by cause: ${Object.entries(causes).map(([cause, n]) => `${cause} ${n}`).join(', ')}`);
console.log(lines.sort().join('\n'));
if (causes.other > 0) { console.log(`\nFAIL: ${causes.other} changed labels have no named cause`); process.exit(1); }
console.log('\nPASS: every changed label has a named cause');
