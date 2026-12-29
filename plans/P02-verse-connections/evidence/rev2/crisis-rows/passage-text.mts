// Prints the World English Bible text of each passage named in a JSON list of references, as the engine opens it.
//   node --experimental-strip-types passage-text.mts <repo> <database> <refs.json> <out.json>
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, writeFileSync } from 'node:fs';
const [, , repo, dbPath, refsPath, out] = process.argv;
const { createEngine } = await import(repo + '/engine/dist/index.js');
const db = new DatabaseSync(dbPath!, { readOnly: true });
const e = await createEngine({ async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} });
const refs: string[] = JSON.parse(readFileSync(refsPath!, 'utf8'));
const res: Record<string, any> = {};
for (const ref of refs) {
  const r: any = await e.research(ref);
  if (r.kind !== 'reference') { res[ref] = { error: `opened as ${r.kind}` }; continue; }
  const vs = r.passage.verses;
  res[ref] = { ids: vs.map((v: any) => `${v.translationCode}:${v.verseId}`), text: vs.map((v: any) => v.text).join(' ') };
}
writeFileSync(out!, JSON.stringify(res, null, 1));
console.log(Object.keys(res).length, 'passages;', Object.values(res).filter((x: any) => x.error).length, 'not opened');
