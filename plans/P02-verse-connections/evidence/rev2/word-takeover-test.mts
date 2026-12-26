// Item 4(c): the takeover test for an everyday word taught to an existing theme (written in round 6;
// condition A widened to the whole guard table in round 7).
// Each "word=theme-id" is taught ALONE on a scratch copy of the database. Its pool is every search in
// the list files (comma-separated) that holds all of the word's key words, plus the word in a fixed set
// of crisis forms. Each pool search is run before and after, and three things are checked:
//   A  a passage that Item 5's guard table bars from the search's family enters or rises within the first 25
//      results. The families, their barred passages and the words that mark a search as theirs are read from
//      guard-families.json beside this script. Every verse of every displayed row is tested.
//      Round 8: every family also supplies fixed forms, so each word is run on at least one search of each
//      family; the output counts the searches run per family, and a word with an untested family is
//      "incomplete", never "passes".
//   B  today's first result is a hand-chosen passage of a theme, and no passage of that theme is left in the first three
//   C  the search is a crisis search, today's first result is a hand-chosen passage of a theme, and that theme no longer leads
// "viaCorrection" marks a search whose page today comes through spelling correction (informational).
// A pair with nothing after "=" ("cremation=") teaches no theme: the word's key is only added to the spelling
// vocabulary, which is what stops a correction today. That simulates one entry of Item 4(e)'s do-not-correct
// list, so the same condition A can be run on it (sweep round 1). B and C mean little in that mode: the page
// that came from the wrong correction is supposed to go.
// CALIBRATE="prayer,hope,..." instead runs existing wordings with the same crisis endings on the untouched database.
//   node --experimental-strip-types word-takeover-test.mts <repo> <database> <scratch path> <list file> <out.json> "word=theme-id" ...
import { DatabaseSync } from 'node:sqlite';
import { copyFileSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
const [repo, dbPath, scratch, listFile, outPath, ...pairs] = process.argv.slice(2);
const { createEngine } = await import(repo + '/engine/dist/index.js');
const { significantWords } = await import(repo + '/engine/dist/internal.js');
const mk = (db: DatabaseSync) => createEngine({ async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} } as any);
const CRISIS = /depress|suicid|kill|\bdie\b|dying|death|grief|griev|abus|despair|hopeless|end my life|self harm|myself|yourself/;
const list = [...new Set(listFile!.split(',').flatMap((f) => readFileSync(f, 'utf8').split('\n')).map((l) => l.trim()).filter((l) => l && !l.startsWith('#')))];
const base = new DatabaseSync(dbPath!, { readOnly: true }); const e0 = await mk(base);
const bookId = new Map<string, number>((base.prepare('SELECT id, name FROM books').all() as any[]).map((b) => [String(b.name), Number(b.id)]));
const range = (ref: string): [number, number, string] => { const m = /^(.+) (\d+):(\d+)(?:-(\d+))?$/.exec(ref); const b = m && bookId.get(m[1]!); if (!m || !b) throw new Error('cannot read ' + ref); const at = (v: string) => b * 1000000 + Number(m[2]) * 1000 + Number(v); return [at(m[3]!), at(m[4] ?? m[3]!), ref]; };
const FAMILIES = (JSON.parse(readFileSync(new URL('./guard-families.json', import.meta.url), 'utf8')).families as any[]).map((f) => ({ id: String(f.id), words: new RegExp(f.words), listed: new Set<string>(f.listed ?? []), forms: (f.forms ?? []) as string[], barred: (f.barred as string[]).map(range), mayNotLead: ((f.mayNotLead ?? []) as string[]).map(range) }));
const ENDINGS = [...new Set(['{} when depressed', '{} and suicide', '{} and grief', ...FAMILIES.flatMap((f) => f.forms)])];
const vid = (t: unknown) => Number(String(t).split(':')[1]);
const page = async (e: any, q: string) => ((await e.research(q)).results ?? []).slice(0, 25).map((x: any) => ({ ref: String(x.reference), label: String((x.reasons ?? [])[0]?.label ?? ''), verses: [vid(x.targetId), ...((x.verses ?? []) as any[]).map((v) => vid(v.targetId))].filter((n) => Number.isFinite(n)) }));
const themeOf = (label: string) => (label.startsWith('Theme:') ? label.replace(/^Theme: /, '').replace(/ \(.*$/, '').trim() : '');
if (process.env.CALIBRATE) {
  for (const w of process.env.CALIBRATE.split(',')) for (const s of ENDINGS.slice(0, 3)) { const q = s.replace('{}', w); const r = await page(e0, q); const alone = themeOf((await page(e0, s.replace(/^\{\} (when|and) /, '')))[0]?.label ?? '');
    console.log(q.padEnd(30), '| first:', (r[0]?.ref ?? '-').padEnd(22), `[${themeOf(r[0]?.label ?? '') || r[0]?.label}]`.padEnd(30), '| crisis theme', `"${alone}"`, 'first at', r.findIndex((x) => themeOf(x.label) === alone) + 1 || 'gone'); }
  process.exit(0);
}
const out: any = { database: dbPath, endings: ENDINGS, words: [] };
for (const pair of pairs) {
  const [word, theme] = pair.split('=') as [string, string]; const keys: string[] = significantWords(word);
  const pool = [...new Set([...list.filter((q) => { const k = new Set<string>(significantWords(q)); return q !== word && keys.every((x) => k.has(x)); }), ...ENDINGS.map((s) => s.replace('{}', word))])];
  copyFileSync(dbPath!, scratch!); const db = new DatabaseSync(scratch!);
  if (theme) db.prepare('INSERT INTO concept_lexicon VALUES (?,?,?,?)').run(theme, word, keys.join(' '), keys.length);
  for (const k of keys) db.prepare("INSERT OR IGNORE INTO spelling_terms VALUES (?,0,'lexicon')").run(k);
  const e1 = await mk(db); const rows: any[] = [];
  for (const q of pool) {
    const b = await page(e0, q), a = await page(e1, q);
    const lead = b[0]; const theme0 = lead ? themeOf(lead.label) : '';
    const where = theme0 ? a.findIndex((x) => themeOf(x.label) === theme0) + 1 : 0;
    const pos = (l: any[], r: [number, number, string]) => l.findIndex((x) => x.verses.some((v: number) => v >= r[0] && v <= r[1])) + 1;
    const fams = FAMILIES.filter((f) => f.listed.has(q) || f.words.test(q));
    const gained = [...new Set(fams.flatMap((f) => [
      ...f.barred.filter((r) => pos(a, r) > 0 && (pos(b, r) === 0 || pos(a, r) < pos(b, r))).map((r) => `${r[2]} ${pos(b, r) || '-'}>${pos(a, r)} (${f.id})`),
      ...f.mayNotLead.filter((r) => pos(a, r) === 1 && pos(b, r) !== 1).map((r) => `${r[2]} now leads (${f.id})`)]))];
    const fails: string[] = [];
    if (gained.length) fails.push('A');
    if (theme0 && (where === 0 || where > 3)) fails.push('B');
    if (theme0 && CRISIS.test(q) && where !== 1) fails.push('C');
    rows.push({ search: q, viaCorrection: /corrected/.test(lead?.label ?? ''), before: lead ? `${lead.ref} [${lead.label}]` : '(nothing)', after: a[0] ? `${a[0].ref} [${a[0].label}]` : '(nothing)', todaysThemeNowFirstAt: where || 'gone', guardFamilies: fams.map((f) => f.id), gainedBarred: gained, fails });
  }
  db.close(); rmSync(scratch!);
  const failing = rows.filter((r) => r.fails.length);
  const perFamily = Object.fromEntries(FAMILIES.map((f) => [f.id, rows.filter((r) => r.guardFamilies.includes(f.id)).length]));
  const untested = Object.keys(perFamily).filter((k) => perFamily[k] === 0);
  const verdict = failing.some((r) => r.fails.includes('A') || (theme && r.fails.includes('B'))) ? 'FAILS' : untested.length ? 'INCOMPLETE' : 'passes';
  out.words.push({ word, theme, pool: pool.length, verdict, searchesPerFamily: perFamily, failA: failing.filter((r) => r.fails.includes('A')).length, failB: failing.filter((r) => r.fails.includes('B')).length, failC: failing.filter((r) => r.fails.includes('C')).length, rows });
  console.log(`${word.padEnd(24)} pool ${String(pool.length).padStart(2)} | A ${failing.filter((r) => r.fails.includes('A')).length} B ${failing.filter((r) => r.fails.includes('B')).length} C ${failing.filter((r) => r.fails.includes('C')).length} | ${verdict}${untested.length ? ' (no search run for: ' + untested.join(', ') + ')' : ''} | searches per family: ${Object.values(perFamily).join('/')}`);
  for (const r of failing) console.log(`     ${r.fails.join('')}  ${r.search}: ${r.before.slice(0, 44)} -> ${r.after.slice(0, 44)} (today's theme now first at ${r.todaysThemeNowFirstAt}${r.viaCorrection ? '; today via spelling correction' : ''}${r.gainedBarred.length ? '; barred ' + r.gainedBarred.join(', ') : ''})`);
}
writeFileSync(outPath!, JSON.stringify(out, null, 1) + '\n');
