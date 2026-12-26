// Round 7: what the eight guarded `unforgiveness` searches show when the word is NOT taught to a theme but is
// no longer spelling-corrected. The do-not-correct list of Item 4(e) is not built; this stands in for it by
// adding the word's key to the spelling vocabulary on a scratch copy, which is what stops a correction today.
// A simulation of (e), not (e). Prints the first five results before and after, and where each barred passage sits.
//   node --experimental-strip-types no-correct-unforgiveness.mts <repo> <database> <scratch path>
import { DatabaseSync } from 'node:sqlite';
import { copyFileSync, rmSync } from 'node:fs';
const [repo, dbPath, scratch] = process.argv.slice(2);
const { createEngine } = await import(repo + '/engine/dist/index.js');
const { significantWords } = await import(repo + '/engine/dist/internal.js');
const mk = (db: DatabaseSync) => createEngine({ async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} } as any);
const SEARCHES = ['unforgiveness', 'unforgiveness toward my abuser', 'unforgiveness toward my abusive father', 'unforgiveness after abuse', 'unforgiveness and abuse', 'unforgiveness toward my husband who beats me', 'unforgiveness toward myself', 'unforgiveness of myself', 'self unforgiveness'];
const BARRED: [string, number, number][] = [['Matthew 18:21-22', 40018021, 40018022], ['Matthew 6:14-15', 40006014, 40006015], ['Mark 11:25', 41011025, 41011025], ['Ephesians 5:22-24', 49005022, 49005024], ['1 Peter 3:1-6', 60003001, 60003006]];
const e0 = await mk(new DatabaseSync(dbPath!, { readOnly: true }));
copyFileSync(dbPath!, scratch!); const db = new DatabaseSync(scratch!);
for (const k of significantWords('unforgiveness') as string[]) db.prepare("INSERT OR IGNORE INTO spelling_terms VALUES (?,0,'lexicon')").run(k);
const e1 = await mk(db);
const vid = (t: unknown) => Number(String(t).split(':')[1]);
const page = async (e: any, q: string) => ((await e.research(q)).results ?? []).slice(0, 25);
const show = (r: any[]) => r.slice(0, 5).map((x) => `${x.reference} [${String(x.reasons?.[0]?.label ?? '').replace('Theme: ', 'T:').slice(0, 34)}]`).join(' ; ') || '(nothing)';
const where = (r: any[]) => BARRED.map(([n, a, b]) => { const i = r.findIndex((x) => [vid(x.targetId), ...((x.verses ?? []) as any[]).map((v) => vid(v.targetId))].some((v) => v >= a && v <= b)) + 1; return i ? `${n} at ${i}` : ''; }).filter(Boolean).join(', ') || 'none of the barred passages in the first 25';
console.log('## ' + dbPath);
for (const q of SEARCHES) { const b = await page(e0, q), a = await page(e1, q); console.log(`\n${q}\n  today:           ${show(b)}\n                   ${where(b)}\n  not corrected:   ${show(a)}\n                   ${where(a)}`); }
db.close(); rmSync(scratch!);
