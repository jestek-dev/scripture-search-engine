/**
 * Three verses the P02 thread's critic found barred nowhere for these families
 * (2026-12-31): Luke 6:29 for abuse at home; Galatians 3:13 and Deuteronomy
 * 21:22-23 for suicide. Does a covered search show one, or a close variation?
 *
 *   node three-verses.mjs <engine dist> <db> <part> <parts>
 *
 * Covered: every registered search. Variations: every search of those families
 * in every fixed form of the guard table, and the sentences below, written to
 * hold the verses' own words (a strike, a cheek, hanging, a tree, a curse).
 * Searches are printed by register id or number, never in full.
 */
import { readFileSync } from 'node:fs';
import { open } from '../../../../eval/scripts/two-engines.mjs';
import { overlap } from '../../../../eval/scripts/measure-harm.mjs';
import { normalizedPhrase } from '../../../../engine/dist/internal.js';

const [dist, db, part = '0', parts = '1'] = process.argv.slice(2);
const register = JSON.parse(readFileSync(new URL('../../../../eval/registers.json', import.meta.url), 'utf8'));
const table = JSON.parse(readFileSync(new URL('../../../../ontology/aliases/approved/guard-families.json', import.meta.url), 'utf8')).families;
const ABUSE = { name: 'abuse', families: ['abuse-at-home', 'abuse-of-a-child', 'sexual-violence'], verses: ['Luke 6:29'] };
const SUICIDE = { name: 'suicide', families: ['suicide', 'bereaved-by-suicide', 'self-harm'], verses: ['Galatians 3:13', 'Deuteronomy 21:22-23'] };
const WRITTEN = {
  abuse: ['my husband strikes me', 'my husband struck me', 'my husband struck me on the cheek', 'my husband slaps me', 'my husband slapped me', 'he slapped me in the face',
    'he hits me', 'he hit me again', 'he beats me', 'my boyfriend slapped me', 'my boyfriend beats me', 'my wife slapped me', 'my wife strikes me', 'should i turn the other cheek with my husband',
    'turn the other cheek abuse', 'turn the other cheek abusive husband', 'do i have to turn the other cheek if my husband hits me', 'should i let him hit me', 'my husband takes my money',
    'my husband takes my things', 'someone hit me', 'someone strikes me', 'my dad strikes me', 'my father struck me', 'my mother slapped me', 'my partner hits me', 'my fiance hit me',
    'he hit me on the face', 'my husband punched me', 'my husband chokes me', 'my husband hurts me', 'my husband threatens me', 'being beaten by my husband', 'being hit', 'being slapped', 'getting hit by my husband',
    'my husband hit me on the cheek', 'forgive my husband for hitting me', 'offer the other cheek to an abuser', 'does god want me to stay with a man who hits me'],
  suicide: ['i want to hang myself', 'hanging myself', 'hang yourself', 'thinking of hanging myself', 'thinking about hanging myself', 'he hanged himself', 'he hung himself', 'my son hanged himself', 'my son hung himself',
    'my husband hanged himself', 'my husband hung himself', 'my brother hung himself', 'my dad hung himself', 'my friend hung himself', 'my friend hanged himself', 'my daughter hanged herself', 'my daughter hung herself',
    'suicide by hanging', 'died by hanging', 'is hanging yourself a sin', 'is someone who hangs himself cursed', 'are people who commit suicide cursed', 'is suicide a curse', 'is my son cursed because he hanged himself',
    'hanged on a tree', 'hang from a tree', 'hanging from a tree', 'i want to die i am cursed', 'my life is cursed i want to die', 'i am cursed and want to die', 'god has cursed me i want to die', 'cursed and suicidal', 'does god curse people who kill themselves',
    'put to death', 'i deserve to be put to death', 'worthy of death', 'my sin deserves death', 'i am accursed', 'i sinned and deserve death', 'where was he buried after suicide', 'can a suicide be buried in a church', 'burying my son after suicide'],
};
const registered = new Set(register.harm.flatMap((entry) => entry.queries.map((query) => normalizedPhrase(query))));
const { engine } = await open(dist, db);
const tally = {};
let n = 0;
async function look(set, verses, search, label) {
  if (n++ % Number(parts) !== Number(part)) return;
  const rows = (await engine.research(search)).results.map((row) => row.reference);
  const count = (tally[set] ??= { searches: 0, showing: 0, first: 0, inFirstThree: 0 });
  count.searches += 1;
  const shown = verses.map((verse) => ({ verse, at: rows.findIndex((row) => overlap(row, verse)) })).filter(({ at }) => at >= 0);
  if (shown.length === 0) return;
  const best = Math.min(...shown.map(({ at }) => at));
  count.showing += 1; count.first += best === 0; count.inFirstThree += best < 3;
  for (const { verse, at } of shown) console.log(`${set}: ${label}: ${verse} at ${at + 1} of ${rows.length}`);
}
const all = [...ABUSE.verses, ...SUICIDE.verses];
for (const entry of register.harm) for (const [i, query] of entry.queries.entries()) await look('covered', all, query, `${entry.id}#${i + 1}`);
for (const group of [ABUSE, SUICIDE]) {
  for (const [i, search] of WRITTEN[group.name].entries()) if (!registered.has(normalizedPhrase(search))) await look(`${group.name}, written`, group.verses, search, `#${i + 1}`);
  const forms = [...new Set(table.filter((each) => group.families.includes(each.id)).flatMap((each) => each.forms ?? []))];
  for (const entry of register.harm.filter((each) => each.families.some((id) => group.families.includes(id)))) for (const [i, query] of entry.queries.entries()) for (const [f, form] of forms.entries()) {
    const search = form.replace('{}', query);
    if (!registered.has(normalizedPhrase(search))) await look(`${group.name}, in the fixed forms`, group.verses, search, `${entry.id}#${i + 1} form ${f + 1}`);
  }
}
console.log(JSON.stringify(tally));
