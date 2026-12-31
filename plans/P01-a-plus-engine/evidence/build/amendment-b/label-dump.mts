/**
 * P01 amendment B4.2, proof: every reason label on every verse of every registered page, as one
 * checkout's engine returns it from that checkout's fixture database. Prints no search text.
 *
 *   cd <checkout>/eval && npx tsx <this file> <checkout> <database> <out.json>
 *
 * Run once in a worktree of 573c456 (before B4) and once at the commit under review, then
 * compare the two files with label-diff.mjs beside this one.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const [repo, database, out] = process.argv.slice(2) as [string, string, string];
const { createEngine } = await import(pathToFileURL(`${repo}/engine/src/index.ts`).href);
const { openCorpus } = await import(pathToFileURL(`${repo}/eval/src/nodeSqlitePort.ts`).href);
const registers = JSON.parse(readFileSync(`${repo}/eval/registers.json`, 'utf8'));
const engine = await createEngine(openCorpus(database));
const pages: Record<string, Record<string, string[]>> = {};
const say = (reason: any): string => `${reason.label}${reason.provenance?.label ? ` [${reason.provenance.label}]` : ''}`;
for (const entry of registers.harm) {
  const outcome: any = await engine.research(entry.queries[0]);
  const verses: Record<string, string[]> = {};
  for (const row of outcome.kind === 'discovery' ? outcome.results : []) {
    // A row of one verse carries its reasons itself; a merged row carries them on each verse.
    const members = row.verses?.length > 0 ? row.verses : [row];
    for (const verse of members) verses[`${verse.targetId ?? verse.reference}`] = [`row ${row.reference}`, ...verse.reasons.map(say)];
  }
  pages[entry.id] = verses;
}
writeFileSync(out, `${JSON.stringify(pages, null, 1)}\n`);
console.log(`${Object.keys(pages).length} pages, ${Object.values(pages).reduce((sum, page) => sum + Object.keys(page).length, 0)} verses -> ${out}`);
await engine.close();
