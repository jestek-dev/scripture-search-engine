// P02 Item 6a, part 2: themes one of whose wordings shares ALL its key words with a chapter's text.
//   npx tsx plans/P02-verse-connections/build/6a/wording-matches.mts <repo>
// Uses the engine's own tokenizer (one tokenizer: CLAUDE.md rule 4). Writes ontology/reading-list/extracts/wording-matches.jsonl.
// Offline preparation only; the engine build reads none of this.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const R = process.argv[2];
const { significantWords } = await import(R + '/engine/src/tokenizer/index.ts');
const YAML = createRequire(R + '/pipeline/package.json')('yaml');
const themes = readdirSync(R + '/ontology/concepts').filter((f) => f.endsWith('.yaml')).sort()
  .map((f) => YAML.parse(readFileSync(R + '/ontology/concepts/' + f, 'utf8')));
const lex = themes.map((t: any) => ({
  id: t.id as string,
  w: (t.lexicon ?? []).map((x: any) => {
    const text = typeof x === 'string' ? x : x.phrase ?? x.text ?? '';
    return { text, words: significantWords(text) as string[] };
  }).filter((a: any) => a.words.length),
}));
const V = JSON.parse(readFileSync(R + '/pipeline/fixtures/web-subset.json', 'utf8')).verses;
const order: string[] = []; const chap = new Map<string, { book: string; chapter: number; all: Set<string>; verses: { n: number; words: Set<string> }[] }>();
for (const v of V) {
  const k = v.book_name + ' ' + v.chapter;
  if (!chap.has(k)) { chap.set(k, { book: v.book_name, chapter: v.chapter, all: new Set(), verses: [] }); order.push(k); }
  const s = significantWords(v.text) as string[]; const c = chap.get(k)!;
  s.forEach((x) => c.all.add(x)); c.verses.push({ n: v.verse, words: new Set(s) });
}
// For each chapter and theme: the wordings whose key words are ALL in the chapter. For each wording, the verses that
// hold all its key words at once (none means the words are scattered over the chapter: a weak match).
const out: string[] = []; let total = 0, oneVerse = 0;
for (const k of order) {
  const c = chap.get(k)!;
  for (const l of lex) {
    const hit = l.w.filter((w: any) => w.words.every((x: string) => c.all.has(x)))
      .map((w: any) => ({ text: w.text, key_words: w.words, verses: c.verses.filter((u) => w.words.every((x: string) => u.words.has(x))).map((u) => u.n) }));
    if (!hit.length) continue;
    hit.sort((a: any, b: any) => (b.verses.length ? 1 : 0) - (a.verses.length ? 1 : 0));
    const inOne = hit.some((w: any) => w.verses.length > 0);
    total++; if (inOne) oneVerse++;
    out.push(JSON.stringify({ book: c.book, chapter: c.chapter, theme: l.id, wordings: hit.slice(0, 3).map((w: any) => ({ ...w, verses: w.verses.slice(0, 4) })), wordings_matched: hit.length, in_one_verse: inOne }));
  }
}
writeFileSync(process.argv[3] ?? R + '/ontology/reading-list/extracts/wording-matches.jsonl', out.join('\n') + '\n');
console.log('chapters', order.length, 'themes', lex.length, 'wording matches', total, 'with all key words in one verse', oneVerse);
