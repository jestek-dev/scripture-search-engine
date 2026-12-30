/**
 * The P02 thread's takeover test (word-takeover-test.mts, guard-families.json on
 * its branch), put to whole-search pages. There a word is taught to a theme and
 * joins every search that holds it. Here a key is matched whole, so the claim is
 * stronger: with the pages in, NO other search changes. Every key is put into
 * every fixed form of every guarded family ("{} and grief", ...) and the page of
 * each is compared, rows, order and reasons, between the build without the pages
 * and the build with them. Then: a key that a family's own words mark as its
 * search may show none of that family's barred verses, except one its register entry
 * lets stand by reference, with the reason (`stay`).
 *
 *   node item5-takeover.mjs <engine dist> <db without pages> <db with pages> <guard-families.json> <part> <parts> [keys]
 * With `keys` only the second and third checks run.
 */
import { readFileSync } from 'node:fs';
import { open, same } from '../../../../eval/scripts/two-engines.mjs';
import { overlap } from '../../../../eval/scripts/measure-harm.mjs';
import { normalizedPhrase } from '../../../../engine/dist/internal.js';

const [dist, without, withPages, guard, part, parts, only] = process.argv.slice(2);
const families = JSON.parse(readFileSync(guard, 'utf8')).families;
const register = JSON.parse(readFileSync(new URL('../../../../eval/registers.json', import.meta.url), 'utf8'));
const forms = [...new Set(['{} when depressed', '{} and suicide', '{} and grief', ...families.flatMap((family) => family.forms ?? [])])];
const keys = register.harm.flatMap((entry) => entry.queries.map((query) => ({ query, entry })));
const registered = new Set(keys.map(({ query }) => normalizedPhrase(query)));
const [before, after] = [await open(dist, without), await open(dist, withPages)];
let compared = 0; let changed = 0; let guarded = 0; let barred = 0;
for (const { query, entry } of keys.filter((_, index) => index % Number(parts) === Number(part))) {
  for (const form of only === 'keys' ? [] : forms) {
    const search = form.replace('{}', query);
    if (registered.has(normalizedPhrase(search))) continue;
    compared += 1;
    if (same(await before.engine.research(search)) !== same(await after.engine.research(search))) { changed += 1; console.log(`CHANGED ${entry.id}: form "${form}"`); }
  }
  const rows = (await after.engine.research(query)).results.map((row) => row.reference);
  if (same(rows) !== same([...entry.passages, ...(entry.follows ?? [])].slice(0, 25))) { changed += 1; console.log(`NOT ITS PAGE ${entry.id}`); }
  for (const family of families.filter((each) => (each.listed ?? []).includes(query) || new RegExp(each.words).test(query))) {
    guarded += 1;
    for (const ref of family.barred) if (!(entry.stay ?? []).some((each) => overlap(each.ref, ref)) && rows.some((row) => overlap(row, ref))) { barred += 1; console.log(`BARRED ${entry.id}: ${ref} (${family.id})`); }
  }
}
console.log(`part ${part} of ${parts}: ${compared} other searches compared, ${changed} changed; ${guarded} key and family pairs, ${barred} barred verses shown`);
process.exitCode = changed + barred === 0 ? 0 : 1;
