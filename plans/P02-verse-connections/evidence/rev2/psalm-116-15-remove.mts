// Scratch simulation: remove the Psalm 116:15 hand link from the serious-illness theme on a COPY of each database,
// and print what changes in the first 25 results of the searches that theme answers. Nothing in the repo is changed.
import { DatabaseSync } from 'node:sqlite'; import { copyFileSync, rmSync } from 'node:fs';
const repo = process.argv[2]!; const { createEngine } = await import(repo + '/engine/dist/index.js');
const Q = ['cancer','i have cancer','my dad has cancer','terminal illness','diagnosed with cancer','hospice','facing death','dying of cancer','stage four','terminal cancer','death of a loved one','to die is gain','what happens when a believer dies','when a believer dies','what happens when we die','death','precious in the lords sight is the death of his saints','the death of his saints'];
for (const D of [repo + '/pipeline/output/fixture.db', '/tmp/perf/content.db']) {
  const S = '/tmp/themes/ps116-scratch.db'; copyFileSync(D, S); const db = new DatabaseSync(S);
  const mk = () => createEngine({ async execute(q: string, a: any = []) { return { rows: db.prepare(q).all(...a) as any[] }; }, async close() {} } as any);
  const top = async (e: any, q: string) => ((await e.research(q)).results ?? []).slice(0, 25).map((x: any) => x.reference);
  const cols = (db.prepare("PRAGMA table_info(concept_anchors)").all() as any[]).map((c) => c.name);
  const e0 = await mk(); const before: Record<string, string[]> = {}; for (const q of Q) before[q] = await top(e0, q);
  const rows = db.prepare("SELECT * FROM concept_anchors WHERE concept_id='serious-illness-and-dying'").all() as any[];
  const hit = rows.filter((r) => JSON.stringify(r).includes('116') && /Ps/i.test(JSON.stringify(r)));
  console.log('##', D, '| columns:', cols.join(','), '| theme rows:', rows.length, '| rows to remove:', hit.length, JSON.stringify(hit[0] ?? {}).slice(0, 200));
  const key = cols.find((c) => /^(rowid|id)$/.test(c));
  for (const h of hit) { const w = cols.filter((c) => h[c] !== null).map((c) => `${c} = ?`).join(' AND '); db.prepare(`DELETE FROM concept_anchors WHERE ${w}`).run(...cols.filter((c) => h[c] !== null).map((c) => h[c])); }
  const e1 = await mk();
  for (const q of Q) { const a = await top(e1, q); const b = before[q]!; const gone = b.filter((r) => !a.includes(r)); const came = a.filter((r) => !b.includes(r)); const same10 = JSON.stringify(a.slice(0, 9)) === JSON.stringify(b.slice(0, 9));
    console.log(q.padEnd(34), '| Ps 116:15 before', b.findIndex((r) => r.startsWith('Psalms 116:15')) + 1 || '-', 'after', a.findIndex((r) => r.startsWith('Psalms 116:15')) + 1 || '-', '| first nine unchanged:', same10, '| left the 25:', gone.join(', ') || 'none', '| entered:', came.join(', ') || 'none'); }
  db.close(); rmSync(S);
}
