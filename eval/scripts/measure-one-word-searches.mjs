/**
 * Amendment A: how far Jesse's rule for a word already holds where a word has no
 * page. Every one-word wording of a theme is searched; a word "keeps the rule"
 * when no plain word match stands above a passage of a theme.
 *
 *   node eval/scripts/measure-one-word-searches.mjs --db <file>
 */
import { DatabaseSync } from 'node:sqlite';
import { createEngine } from '../../engine/dist/index.js';

const path = process.argv[process.argv.indexOf('--db') + 1];
const database = new DatabaseSync(path, { readOnly: true });
const engine = await createEngine({
  execute: async (query, params = []) => ({ rows: database.prepare(query).all(...params) }), close: async () => database.close(),
});
const words = [...new Set(database.prepare('SELECT phrase FROM concept_lexicon').all().map((row) => row.phrase.trim().toLowerCase()))]
  .filter((phrase) => /^[a-z]+$/.test(phrase)).sort();
const groups = { keeps: [], 'a word match leads': [], 'a word match stands among them': [], 'no theme passage': [], 'not a discovery': [] };
for (const word of words) {
  const outcome = await engine.research(word);
  if (outcome.kind !== 'discovery') { groups['not a discovery'].push(word); continue; }
  const themed = outcome.results.map((row) => row.reasons.some((reason) => reason.label.startsWith('Theme: ')));
  const last = themed.lastIndexOf(true);
  const group = last < 0 ? 'no theme passage' : !themed[0] ? 'a word match leads' : themed.indexOf(false) >= 0 && themed.indexOf(false) < last ? 'a word match stands among them' : 'keeps';
  groups[group].push(word);
}
console.log(`${words.length} one-word wordings, engine ${engine.engineVersion}, layer ${engine.layerFingerprint}`);
for (const [name, held] of Object.entries(groups)) console.log(`${name}: ${held.length}${name === 'keeps' ? '' : ` (${held.join(', ')})`}`);
await engine.close();
