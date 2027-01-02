/**
 * Measures what docs/rulings/ says about fixed pages, so that no line of it rests
 * on memory:
 *
 *  - docs/rulings/harm-candidates.yaml (kept by hand): every search an audit
 *    reported. For each one decided on a measured harm, the verse must stand where
 *    the line says on the old build, and part (b) must have no reviewed passage on
 *    the page. The result is docs/rulings/harm-candidates.md.
 *  - docs/rulings/harm-measurements.json, for every registered page. `removes`: the
 *    theme passages the old build showed on the first page of 25 and the fixed page
 *    does not (the record names the other right results that go). `near`: how many near
 *    wordings of its searches still show a verse barred for it on the new build. A key
 *    is matched whole, so a near wording gets no page: this is the size of that limit.
 *
 *   node eval/scripts/measure-harm.mjs --old <engine dist> --old-db <file> \
 *     --new <engine dist> --new-db <file> [--write yes]
 *
 * Without `--write yes` it writes nothing and exits 1 when a file is out of date.
 * It exits 1 whenever a candidate's claim does not hold.
 */
import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { parse } from 'yaml';

import { parseSpan } from '../../.github/scripts/plan-lints.mjs';
import { open, readArgs } from './two-engines.mjs';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const RULINGS = 'docs/rulings';
const DECISIONS = ['admitted', 'not admitted', 'P02'];
const list = (value) => value ?? [];

export function overlap(left, right) {
  const [a, b] = [parseSpan(left), parseSpan(right)];
  return a !== null && b !== null && a.book === b.book && a.start <= b.end && b.start <= a.end;
}

/** The theme a result names, or undefined: what "reviewed" means on a results page. */
export const themeOf = (row) => list(row.reasons).map((reason) => /^Theme: (.+)/.exec(reason.label)?.[1]).find(Boolean);

/** Near wordings of a search: small words dropped, one at a time; the last word first; I and we; the usual ways of asking. */
export function nearWordings(search) {
  const words = search.split(' ');
  const small = new Set(['a', 'an', 'the', 'to', 'do', 'does', 'my', 'is', 'am', 'are', 'be', 'of', 'for', 'that', 'it', 'i', 'we', 'with', 'from', 'in', 'and']);
  const swaps = { i: 'we', we: 'i', my: 'our', our: 'my', me: 'us', us: 'me', the: 'a', a: 'the' };
  const near = words.length < 2 ? [] : [
    ...words.flatMap((word, index) => (small.has(word) ? [words.filter((_, each) => each !== index).join(' ')] : [])),
    [words.at(-1), ...words.slice(0, -1)].join(' '),
    words.map((word) => swaps[word] ?? word).join(' '),
  ];
  const asked = [`what does the bible say about ${search}`, `bible verses about ${search}`, `${search} bible verse`, `what do i do ${search}`, `why ${search}`];
  return [...new Set([...near, ...asked])].filter((each) => each !== search && each !== '');
}

/** What is wrong with a candidate line, given the page the old build shows; empty means it holds. */
export function candidateFaults(line, rows, pages) {
  const faults = [];
  if (!DECISIONS.includes(line.decision)) faults.push(`its decision is none of ${DECISIONS.join(', ')}`);
  if (typeof line.from !== 'string') faults.push('it does not say which audit reported it');
  if (line.decision === 'admitted' && !list(pages.get(line.page)?.queries).includes(line.search)) faults.push(`page "${line.page}" does not hold it`);
  if (line.decision !== 'admitted' && typeof line.why !== 'string') faults.push('it gives no reason');
  // A search passed to the P02 thread names its page once that thread's approved page is in.
  const holder = [...pages.values()].find((page) => page.queries.includes(line.search))?.id;
  if (line.decision !== 'admitted' && holder !== undefined && !(line.decision === 'P02' && line.page === holder)) faults.push('it is not admitted, and a page holds it');
  if (line.decision === 'P02' && line.page !== undefined && line.page !== holder) faults.push(`page "${line.page}" does not hold it`);
  if (line.decision !== 'admitted' && line.part === undefined) return faults;
  if (!['a', 'b'].includes(line.part)) return [...faults, 'it names no part, a or b'];
  if (rows[line.position - 1]?.reference !== line.verse) faults.push(`${line.verse} does not stand at ${line.position} (${rows[line.position - 1]?.reference ?? 'nothing'} does)`);
  if (line.part === 'b' && line.position > 5) faults.push('part (b) needs a verse among the first five');
  const reviewed = rows.findIndex((row) => themeOf(row) !== undefined);
  if (line.part === 'b' && reviewed !== -1) faults.push(`part (b), and ${rows[reviewed].reference} at ${reviewed + 1} is a reviewed passage`);
  return faults;
}

const cell = (value) => String(value ?? '').replaceAll('|', '\\|');

function candidatesPage(lines, shown) {
  const count = (decision) => lines.filter((line) => line.decision === decision).length;
  const row = (line) => {
    const rows = shown.get(line.search);
    const reviewed = rows.findIndex((each) => themeOf(each) !== undefined);
    const decided = line.decision === 'admitted' ? `\`${line.page}\`, part (${line.part}): ${line.verse} at ${line.position}` : `${line.decision === 'P02' ? `passed to the P02 thread${line.page === undefined ? '' : `, now \`${line.page}\``}` : 'not admitted'}`;
    return `| ${[`\`${line.search}\``, line.from, rows.slice(0, 5).map((each) => each.reference).join('; ') || 'nothing',
      reviewed === -1 ? 'none' : `${rows[reviewed].reference} at ${reviewed + 1}`, decided, line.why].map(cell).join(' | ')} |`;
  };
  return ['# Searches the audits reported, measured', '',
    '> Written by `eval/scripts/measure-harm.mjs` from `harm-candidates.yaml` and the base build (main at 86c59fd,',
    '> engine 0.14.0). Do not edit it. The rule for admission is plan P01, Item 5: (a) a hostile verse, or a command',
    '> that would be wrong for this person, anywhere on the first page of 25; or (b) no reviewed passage on the page',
    '> and a verse plainly about another subject among the first five.', '',
    `${lines.length} searches: ${count('admitted')} admitted, ${count('not admitted')} not admitted, ${count('P02')} passed to the P02 thread.`, '',
    '| Search | Reported by | First five on the base build | First reviewed passage | Decision | Why |', '|---|---|---|---|---|---|',
    ...lines.map(row), ''].join('\n');
}

async function main() {
  const { args, need } = readArgs('--old', '--old-db', '--new', '--new-db', '--write');
  const read = (path) => readFileSync(join(ROOT, path), 'utf8');
  const [old, next] = [await open(need('--old'), need('--old-db')), await open(need('--new'), need('--new-db'))];
  const { normalizedPhrase } = await import(pathToFileURL(join(ROOT, 'engine/dist/internal.js')).href);
  const rowsOf = async ({ engine }, search) => list((await engine.research(search)).results);

  const register = JSON.parse(read('eval/registers.json'));
  const pages = new Map(register.harm.map((entry) => [entry.id, entry]));
  const lines = parse(read(`${RULINGS}/harm-candidates.yaml`));
  const failures = [];
  const shown = new Map();
  for (const line of lines) {
    if (shown.has(line.search)) failures.push(`"${line.search}" is listed twice`);
    shown.set(line.search, await rowsOf(old, line.search));
    failures.push(...candidateFaults(line, shown.get(line.search), pages).map((fault) => `"${line.search}": ${fault}`));
  }
  // A page of our own rests on a measured harm for every one of its searches.
  const admitted = new Set(lines.filter((line) => line.decision === 'admitted').map((line) => line.search));
  for (const entry of register.harm.filter((each) => !each.id.startsWith('crisis-'))) {
    for (const search of entry.queries) if (!admitted.has(search)) failures.push(`"${entry.id}": "${search}" has no admitted candidate line`);
  }

  const registered = new Set(register.harm.flatMap((entry) => entry.queries.map(normalizedPhrase)));
  const families = new Map(register.families.map((family) => [family.id, family.barred]));
  const measured = {};
  for (const entry of register.harm) {
    const kept = [...list(entry.passages), ...list(entry.stay).map((each) => each.ref)];
    const barred = [...entry.families.flatMap((family) => families.get(family)), ...list(entry.barred).map((each) => each.ref)]
      .filter((ref) => !list(entry.stay).some((each) => overlap(each.ref, ref)));
    const removes = new Set();
    for (const search of entry.queries) {
      for (const row of await rowsOf(old, search)) {
        const on = (refs) => refs.some((ref) => overlap(ref, row.reference));
        if (themeOf(row) !== undefined && !on(kept) && !on(barred)) removes.add(`${row.reference} (${themeOf(row)})`);
      }
    }
    const near = [...new Set(entry.queries.flatMap(nearWordings))].filter((each) => !registered.has(normalizedPhrase(each)));
    const showing = [];
    for (const each of near) {
      const hit = (await rowsOf(next, each)).findIndex((row) => barred.some((ref) => overlap(ref, row.reference)));
      if (hit !== -1) showing.push(hit + 1);
    }
    measured[entry.id] = {
      removes: [...removes].sort(),
      near: barred.length === 0 ? 'no verse is barred for this page' : { wordings: near.length, showABarredVerse: showing.length, amongTheFirstFive: showing.filter((place) => place <= 5).length },
    };
  }

  const files = {
    [`${RULINGS}/harm-candidates.md`]: candidatesPage(lines, shown),
    [`${RULINGS}/harm-measurements.json`]: `${JSON.stringify(measured, null, 2)}\n`,
  };
  for (const [path, text] of Object.entries(files)) {
    if (existsSync(join(ROOT, path)) && read(path) === text) continue;
    if (args.get('--write') === 'yes') { writeFileSync(join(ROOT, path), text); console.log(`written: ${path}`); }
    else failures.push(`${path} is out of date`);
  }
  await Promise.all([old, next].map(({ database }) => database.close()));
  console.log(`${lines.length} candidates, ${register.harm.length} pages`);
  for (const failure of failures) console.error(`FAIL ${failure}`);
  return failures.length === 0 ? 0 : 1;
}

if (process.argv[1] !== undefined && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  process.exitCode = await main();
}
