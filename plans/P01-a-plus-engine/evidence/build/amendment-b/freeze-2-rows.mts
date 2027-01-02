/**
 * What the engine returns for each page of a freeze, against the row counts P02 states.
 *   cd eval && npx tsx ../plans/P01-a-plus-engine/evidence/build/amendment-b/freeze-2-rows.mts <database> [approved file name]
 * The file defaults to the second freeze; for the third pass crisis-pages-2026-12-31b-four-searches.json.
 * Prints no search text: pages by id.
 */
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { createEngine } from '@jestek-dev/scripture-engine';
import { openCorpus } from '../../../../../eval/src/nodeSqlitePort.ts';

const root = new URL('../../../../../', import.meta.url).pathname;
const file = JSON.parse(readFileSync(`${root}ontology/aliases/approved/${process.argv[3] ?? 'crisis-pages-2026-12-31-after-audits.json'}`, 'utf8'));
const path = process.argv[2]!;
const engine = await createEngine(openCorpus(path));
let wrong = 0;
for (const page of file.pages) {
  const counts = new Set<number>();
  let first: any[] = [];
  for (const [index, search] of page.searches.entries()) {
    const outcome: any = await engine.research(search);
    const rows = outcome.kind === 'discovery' ? outcome.results : [];
    counts.add(rows.length);
    if (index === 0) first = rows;
    // A row says why it is shown; in a passage of several verses at least one verse says so too. In a following row a
    // verse that does not itself hold the word or the theme's passage is context and rightly carries no reason of its
    // own (so it was before amendment B too). In a row chosen for the search, or shown for a theme, every verse says
    // why: a silent verse there is a fault (B4 critic, round 2).
    const chosen = (row: any) => row.reasons.some((reason: any) => reason.label.startsWith('Chosen for this search') || reason.label.startsWith('Theme:'));
    const bare = rows.filter((row: any) => row.reasons.length === 0 || ((row.verses ?? []).length > 0 && row.verses.every((verse: any) => verse.reasons.length === 0)));
    const silent = rows.filter((row: any) => chosen(row) && (row.verses ?? []).some((verse: any) => verse.reasons.length === 0));
    if (bare.length > 0) { wrong += 1; console.log(`  ${page.id} key ${index + 1}: ${bare.length} rows give no reason, or no verse of them does; first ${bare[0].reference}`); }
    if (silent.length > 0) { wrong += 1; console.log(`  ${page.id} key ${index + 1}: ${silent.length} chosen or theme rows hold a verse with no reason; first ${silent[0].reference}`); }
  }
  const stated = file.rowCounts[page.id].after;
  const ok = counts.size === 1 && counts.has(stated);
  if (!ok) wrong += 1;
  console.log(`${ok ? 'ok  ' : 'DIFF'} ${page.id}: ${[...counts].join('/')} rows, stated ${stated}; last ${first.at(-1)?.reference}`);
  for (const row of first) {
    const labels = [row, ...(row.verses ?? [])].flatMap((each: any) => each.reasons.map((reason: any) => `${reason.label}${reason.provenance?.label?.includes('includes') ? ` [${reason.provenance.label.split('; ')[1]}]` : ''}`));
    if (labels.some((label: string) => label.startsWith('Opposite') || label.includes('[includes'))) console.log(`      ${row.reference}: ${[...new Set(labels)].join(' | ')}`);
  }
}
const db = new DatabaseSync(path, { readOnly: true });
const size = db.prepare("SELECT SUM(pgsize) AS bytes FROM dbstat WHERE name = 'curated_aliases' OR name IN (SELECT name FROM sqlite_master WHERE tbl_name = 'curated_aliases')").get() as { bytes: number };
const rows = db.prepare("SELECT COUNT(*) AS n FROM curated_aliases WHERE kind <> 'hymn'").get() as { n: number };
console.log(`page table and its indexes: ${size.bytes} bytes; ${rows.n} page rows; ${wrong} differences`);
await engine.close();
