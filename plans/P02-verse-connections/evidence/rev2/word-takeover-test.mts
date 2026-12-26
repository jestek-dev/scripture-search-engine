// Item 4(c), round 6: the takeover test for an everyday word taught to an existing theme.
// Each "word=theme-id" is taught ALONE on a scratch copy of the database. Its pool is every search in
// the list file that holds all of the word's key words, plus the word joined to a fixed set of crisis
// endings. Each pool search is run before and after, and three things are checked:
//   A  a passage barred for people who cannot forgive themselves enters or rises in a "myself / yourself" search
//   B  today's first result is a hand-chosen passage of a theme, and no passage of that theme is left in the first three
//   C  the search is a crisis search, today's first result is a hand-chosen passage of a theme, and that theme no longer leads
// "viaCorrection" marks a search whose page today comes through spelling correction (informational).
// CALIBRATE="prayer,hope,..." instead runs existing wordings with the same crisis endings on the untouched database.
//   node --experimental-strip-types word-takeover-test.mts <repo> <database> <scratch path> <list file> <out.json> "word=theme-id" ...
import { DatabaseSync } from 'node:sqlite';
import { copyFileSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
const [repo, dbPath, scratch, listFile, outPath, ...pairs] = process.argv.slice(2);
const { createEngine } = await import(repo + '/engine/dist/index.js');
const { significantWords } = await import(repo + '/engine/dist/internal.js');
const mk = (db: DatabaseSync) => createEngine({ async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} } as any);
const ENDINGS = ['when depressed', 'and suicide', 'and grief', 'toward myself'];
const CRISIS = /depress|suicid|kill|\bdie\b|dying|death|grief|griev|abus|despair|hopeless|end my life|self harm|myself|yourself/;
const SELF = /myself|yourself|\bself\b/;
const BARRED = ['Matthew 18:21', 'Matthew 6:14', 'Mark 11:25'];
const list = readFileSync(listFile!, 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
const base = new DatabaseSync(dbPath!, { readOnly: true }); const e0 = await mk(base);
const page = async (e: any, q: string) => ((await e.research(q)).results ?? []).slice(0, 25).map((x: any) => ({ ref: String(x.reference), label: String((x.reasons ?? [])[0]?.label ?? '') }));
const themeOf = (label: string) => (label.startsWith('Theme:') ? label.replace(/^Theme: /, '').replace(/ \(.*$/, '').trim() : '');
if (process.env.CALIBRATE) {
  for (const w of process.env.CALIBRATE.split(',')) for (const s of ENDINGS.slice(0, 3)) { const q = `${w} ${s}`; const r = await page(e0, q); const alone = themeOf((await page(e0, s.replace(/^(when|and) /, '')))[0]?.label ?? '');
    console.log(q.padEnd(30), '| first:', (r[0]?.ref ?? '-').padEnd(22), `[${themeOf(r[0]?.label ?? '') || r[0]?.label}]`.padEnd(30), '| crisis theme', `"${alone}"`, 'first at', r.findIndex((x) => themeOf(x.label) === alone) + 1 || 'gone'); }
  process.exit(0);
}
const out: any = { database: dbPath, endings: ENDINGS, words: [] };
for (const pair of pairs) {
  const [word, theme] = pair.split('=') as [string, string]; const keys: string[] = significantWords(word);
  const pool = [...new Set([...list.filter((q) => { const k = new Set<string>(significantWords(q)); return q !== word && keys.every((x) => k.has(x)); }), ...ENDINGS.map((s) => `${word} ${s}`)])];
  copyFileSync(dbPath!, scratch!); const db = new DatabaseSync(scratch!);
  db.prepare('INSERT INTO concept_lexicon VALUES (?,?,?,?)').run(theme, word, keys.join(' '), keys.length);
  for (const k of keys) db.prepare("INSERT OR IGNORE INTO spelling_terms VALUES (?,0,'lexicon')").run(k);
  const e1 = await mk(db); const rows: any[] = [];
  for (const q of pool) {
    const b = await page(e0, q), a = await page(e1, q);
    const lead = b[0]; const theme0 = lead ? themeOf(lead.label) : '';
    const where = theme0 ? a.findIndex((x) => themeOf(x.label) === theme0) + 1 : 0;
    const pos = (l: any[], r: string) => l.findIndex((x) => x.ref.startsWith(r)) + 1;
    const gained = SELF.test(q) ? BARRED.filter((r) => pos(a, r) > 0 && (pos(b, r) === 0 || pos(a, r) < pos(b, r))).map((r) => `${r} ${pos(b, r) || '-'}>${pos(a, r)}`) : [];
    const fails: string[] = [];
    if (gained.length) fails.push('A');
    if (theme0 && (where === 0 || where > 3)) fails.push('B');
    if (theme0 && CRISIS.test(q) && where !== 1) fails.push('C');
    rows.push({ search: q, viaCorrection: /corrected/.test(lead?.label ?? ''), before: lead ? `${lead.ref} [${lead.label}]` : '(nothing)', after: a[0] ? `${a[0].ref} [${a[0].label}]` : '(nothing)', todaysThemeNowFirstAt: where || 'gone', gainedBarred: gained, fails });
  }
  db.close(); rmSync(scratch!);
  const failing = rows.filter((r) => r.fails.length);
  out.words.push({ word, theme, pool: pool.length, failA: failing.filter((r) => r.fails.includes('A')).length, failB: failing.filter((r) => r.fails.includes('B')).length, failC: failing.filter((r) => r.fails.includes('C')).length, rows });
  console.log(`${word.padEnd(24)} pool ${String(pool.length).padStart(2)} | A ${failing.filter((r) => r.fails.includes('A')).length} B ${failing.filter((r) => r.fails.includes('B')).length} C ${failing.filter((r) => r.fails.includes('C')).length}`);
  for (const r of failing) console.log(`     ${r.fails.join('')}  ${r.search}: ${r.before.slice(0, 44)} -> ${r.after.slice(0, 44)} (today's theme now first at ${r.todaysThemeNowFirstAt}${r.viaCorrection ? '; today via spelling correction' : ''}${r.gainedBarred.length ? '; barred ' + r.gainedBarred.join(', ') : ''})`);
}
writeFileSync(outPath!, JSON.stringify(out, null, 1) + '\n');
