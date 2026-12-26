// Simulates Item 7's lift rule on today's results, without changing the engine.
// Rule: for a search whose curated wording has two or more key words, results
// in class A (carry theme-link evidence, or contain the whole search word for
// word) keep their relative order and are placed before class B (everything
// else, relative order kept). Searches through one-key-word wordings are left
// exactly as today.
import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { significantWords, normalizedPhrase } from '/home/user/scripture-search-engine/engine/dist/tokenizer/index.js';
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync('/home/user/scripture-search-engine/pipeline/output/fixture.db', { readOnly: true });
const port = { async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} };
const e = await createEngine(port as any, { rankOptions: { limit: 75 } });
const phrases = db.prepare('SELECT DISTINCT phrase AS p FROM concept_lexicon').all().map((r: any) => r.p as string);
const isTheme = (x: any) => x.reasons.some((z: any) => z.family === 'concept_anchor');
let Q = '';
// literal: the whole search, stopwords included, occurs word for word in the result's text
const isQuote = (x: any) => (' ' + normalizedPhrase(x.excerpt + ' ' + (x.verses ?? []).map((v: any) => v.text ?? v.excerpt ?? '').join(' ')) + ' ').includes(' ' + Q + ' ');
let n = 0, multi = 0, firstChanged = 0, top5Changed = 0, any25 = 0, invBefore = 0, invAfter = 0, quoteDemoted = 0, quoteLeadLost = 0;
const ex: string[] = [];
for (const q of phrases) {
  Q = normalizedPhrase(q); const r: any = await e.research(q); if (r.kind !== 'discovery') continue; n++;
  const before = r.results as any[];
  const inv = (list: any[]) => { const flags = list.slice(0, 25).map(isTheme); const last = flags.lastIndexOf(true); return last > 0 && flags.slice(0, last).some((f: boolean) => !f); };
  if (inv(before)) invBefore++;
  let after = before;
  if (significantWords(q).length >= 2) { multi++; after = [...before.filter((x) => isTheme(x) || isQuote(x)), ...before.filter((x) => !(isTheme(x) || isQuote(x)))]; }
  // remaining inversions: a non-theme, non-quotation result above a theme result
  { const l = after.slice(0, 25); const lastT = l.map(isTheme).lastIndexOf(true); if (lastT > 0 && l.slice(0, lastT).some((x) => !isTheme(x) && !isQuote(x))) invAfter++; }
  const refs = (l: any[], k: number) => l.slice(0, k).map((x) => x.reference).join('|');
  if (refs(before, 1) !== refs(after, 1)) { firstChanged++; if (ex.length < 40) ex.push(`${q}: ${before[0].reference} -> ${after[0].reference}`); if (isQuote(before[0])) quoteLeadLost++; }
  if (refs(before, 5) !== refs(after, 5)) top5Changed++;
  if (refs(before, 25) !== refs(after, 25)) any25++;
  before.slice(0, 25).forEach((x, i) => { if (isQuote(x) && after.indexOf(x) > i) quoteDemoted++; });
}
console.log({ wordings: n, multiWord: multi, inversionsBefore: invBefore, inversionsAfter: invAfter, firstChanged, top5Changed, any25Changed: any25, quoteLeadLost, quoteDemoted });
console.log(ex.join('\n'));
