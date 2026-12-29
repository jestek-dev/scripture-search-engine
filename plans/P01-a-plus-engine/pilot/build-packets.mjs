// Builds the reader packets for the page-review pilot from a release database.
// Usage: node build-packets.mjs <content.db> <engine dist index.js>
import { DatabaseSync } from 'node:sqlite';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const [dbPath, enginePath] = process.argv.slice(2);
const db = new DatabaseSync(dbPath, { readOnly: true });
const { createEngine } = await import(enginePath);
const engine = await createEngine({ async execute(q, p = []) { return { rows: db.prepare(q).all(...p) }; }, async close() {} });
const GROUPS = {
  'disputed subject': ['election-and-predestination', 'men-and-women-in-the-church', 'baptism', 'spiritual-gifts', 'tithing', 'sabbath-rest', 'marriage-divorce-teaching', 'assurance-of-salvation', 'backsliding', 'head-coverings'],
  'no New Testament passage': ['empowered-by-the-spirit', 'redeemer', 'sacrifice-and-atonement', 'messianic-prophecy', 'revival-and-reformation', 'trust-in-god', 'shame'],
  'named by an outside audit': ['godly-marriage', 'hope-in-god', 'vengeance', 'gathering-together', 'holy-spirit-the-comforter', 'mediator', 'the-cross', 'prayer-for-healing'],
  'thin': ['faith', 'truth', 'doubt'],
  'control': [],
};
const all = db.prepare('select id, label from concepts order by id').all();
const label = new Map(all.map((c) => [c.id, c.label]));
for (const g of Object.values(GROUPS)) for (const id of g) if (!label.has(id)) throw new Error('unknown concept ' + id);
// Controls: a fixed, reproducible draw (every 53rd concept in id order), skipping themes already chosen,
// the remembered-verse packs and the crisis families owned by plan P02.
const taken = new Set(Object.values(GROUPS).flat());
const skip = /^remembered-|suicid|abuse|despair|self-harm|grief|addict|overdose/;
GROUPS.control = all.filter((c, i) => i % 53 === 17 && !taken.has(c.id) && !skip.test(c.id)).map((c) => c.id).slice(0, 4);
const books = new Map(db.prepare('select id, name from books').all().map((b) => [b.id, b.name]));
const verse = db.prepare('select verse_id v, book_id b, chapter c, verse n, text t from verses where verse_id = ?');
const chapterVerses = db.prepare('select verse_id v, verse n, text t from verses where book_id = ? and chapter = ? order by verse');
const ref = (s, e) => { const a = verse.get(s), z = verse.get(e); return `${books.get(a.b)} ${a.c}:${a.n}${e !== s ? (z.c !== a.c ? `-${z.c}:${z.n}` : `-${z.n}`) : ''}`; };
function passage(s, e) {
  const a = verse.get(s), z = verse.get(e); const rows = chapterVerses.all(a.b, a.c);
  const lo = Math.max(1, a.n - 4), hi = (z.c === a.c ? z.n : rows.at(-1).n) + 4;
  return rows.filter((r) => r.n >= lo && r.n <= hi).map((r) => `${r.v >= s && r.v <= e ? '**' : ''}${r.n} ${r.t}${r.v >= s && r.v <= e ? '**' : ''}`).join('\n');
}
const anchors = db.prepare("select start_verse_id s, end_verse_id e, source_id src, weight w, locator loc from concept_anchors where concept_id = ? order by weight desc, start_verse_id");
const phrases = db.prepare('select phrase p from concept_lexicon where concept_id = ? order by phrase');
const themes = Object.entries(GROUPS).flatMap(([group, ids]) => ids.map((id) => ({ id, group })));
const index = [];
const BATCH = 8;
for (let b = 0; b * BATCH < themes.length; b++) {
  let out = `# Page-review pilot, packet ${b + 1}\n\nRelease v0.14.0. In each passage the verses in **bold** are the curated range; the plain verses around them are context only.\n`;
  for (const { id, group } of themes.slice(b * BATCH, (b + 1) * BATCH)) {
    const as = anchors.all(id); const ps = phrases.all(id).map((r) => r.p);
    index.push({ packet: b + 1, id, label: label.get(id), group, anchors: as.length, wordings: ps.length });
    out += `\n---\n\n## Theme \`${id}\`: ${label.get(id)}\n\nChosen for the pilot as: ${group}.\n\n### Passages filed under this theme\n`;
    as.forEach((a, i) => { out += `\n**P${i + 1}. ${ref(a.s, a.e)}** (source: ${a.src}${a.loc ? ', ' + a.loc : ''}; weight ${a.w}${a.src === 'openbible-topics' ? '; crowd votes only, never shown as reviewed' : ''})\n\n${passage(a.s, a.e)}\n`; });
    out += `\n### Search wordings that lead to this theme, with what each shows first today\n\n`;
    for (const p of ps) {
      const r = await engine.research(p);
      const top = r.kind === 'discovery' ? r.results.slice(0, 5).map((x) => x.reference).join('; ') : `(${r.kind})`;
      out += `- \`${p}\` shows: ${top}\n`;
    }
  }
  writeFileSync(join(HERE, 'packets', `packet-${b + 1}.md`), out);
}
writeFileSync(join(HERE, 'packets', 'index.json'), JSON.stringify(index, null, 1) + '\n');
console.log(index.length, 'themes;', index.reduce((n, t) => n + t.anchors, 0), 'passages;', index.reduce((n, t) => n + t.wordings, 0), 'wordings; controls:', GROUPS.control.join(', '));
