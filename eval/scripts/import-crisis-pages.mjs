/**
 * Writes the crisis pages the maintainer approved into the three files the build
 * and the lint read: ontology/aliases/answers.yaml, eval/registers.json and
 * docs/rulings/harm-register.yaml. Passages, searches, order, families and
 * conditions come from the frozen approved files and from nowhere else; the notes
 * the build asks for come from docs/rulings/crisis-page-declarations.yaml.
 *
 *   node eval/scripts/import-crisis-pages.mjs           writes the three files
 *   node eval/scripts/import-crisis-pages.mjs --check   writes nothing; exits 1 when they differ
 *
 * It replaces only the entries whose id starts with "crisis-", and the register's
 * guard families, which are the approved guard table with every approved addition.
 * A page approved again takes the place of the page it names (`supersedes`). A page
 * the declarations hold back is left out, and named. The barred verses a page may
 * keep (`stay`) come from the newest approved file that carries a `stay` table, whole;
 * once one does, the declarations may not add any.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { parse, stringify } from 'yaml';

import { GUARDS_PATH, registerFamilies } from './freeze-crisis-pages.mjs';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
export const DECLARATIONS = 'docs/rulings/crisis-page-declarations.yaml';
const PREFIX = 'crisis-';
const DECLARED = [
  'held', 'note', 'themes', 'replacesTheme', 'notAQuotation', 'quotes', 'asSentence', 'asWord', 'collisions', 'negatives', 'stay', 'pageAnswer',
];
const HEADERS = {
  answers: '# Whole-search pages. The rules are in README.md beside this file.\n# Entries named "crisis-" are written by eval/scripts/import-crisis-pages.mjs; do not edit them here.\n',
  records: '# Why each fixed page exists, what it shows and who read it (docs/DOCTRINAL-BASIS.md 6.2c, 6.3).\n# removes names the right results that go, as both readers saw them; harm-measurements.json counts the theme passages among them,\n# and the near wordings a page does not reach.\n# Entries named "crisis-" are written by eval/scripts/import-crisis-pages.mjs; do not edit them here.\n# On an approved page, `from` is the approved file\'s own note of where the page began, kept word for word. The passages listed\n# are what was approved: where the two do not add up, the passages hold.\n',
};
/** A follower is written as its reference, or as {range, theme}. */
const rangeOf = (follow) => (typeof follow === 'string' ? follow : follow.range);
const some = (fields) => Object.fromEntries(Object.entries(fields).filter(([, value]) =>
  value !== undefined && !(typeof value === 'object' && Object.keys(value).length === 0)));

/**
 * The entries for every page that is not held back.
 *
 * @param input.approved      the approved files in the order of approval: {bytes, readers}
 * @param input.declarations  the parsed declarations
 * @param input.anchors       ontology/aliases/anchors-base.json
 * @param input.wordings      (search) => the themes that search is a wording of
 * @param input.words         (search) => its words, as the engine normalizes them
 */
export function crisisEntries({ approved, declarations, anchors, wordings, words }) {
  const wrong = (why) => { throw new Error(`crisis pages not imported: ${why}`); };
  const { declarationAuthor, declarationReader } = declarations;
  // The page that stands for each id: the last one approved, which must name the one it replaces.
  const standing = new Map();
  /** The newest approved stay table, or null while no approved file carries one. */
  let stayTable = null;
  for (const { bytes, readers } of approved) {
    const file = JSON.parse(bytes.toString('utf8'));
    if (Array.isArray(file.stay)) stayTable = file.stay;
    const sha256 = createHash('sha256').update(bytes).digest('hex');
    for (const page of file.pages) {
      const before = standing.get(page.id);
      if (before !== undefined && page.supersedes !== `${before.date} ${page.id}`) wrong(`page ${page.id} is approved twice, and the later one does not name the earlier`);
      standing.set(page.id, { page, date: file.approved, sha256, readers });
    }
  }
  for (const id of Object.keys(declarations.pages)) if (!standing.has(id)) wrong(`no page ${id} was approved`);
  for (const line of stayTable ?? []) if (!standing.has(line.page)) wrong(`the approved stay table names page ${line.page}, which is no page`);

  const result = { answers: [], harm: [], records: [], held: [] };
  for (const { page, date, sha256, readers } of standing.values()) {
    const own = declarations.pages[page.id];
    if (own === undefined) wrong(`page ${page.id} is neither declared nor held back`);
    for (const field of Object.keys(own)) if (!DECLARED.includes(field)) wrong(`page ${page.id} declares "${field}", which is not known`);
    if (own.held !== undefined) { result.held.push({ page: page.id, searches: page.searches.length, why: own.held }); continue; }
    if (typeof declarationReader !== 'string') wrong('no second reader has read the declarations');

    if (stayTable !== null && own.stay !== undefined) wrong(`page ${page.id} declares stay lines; the approved stay table holds every one`);
    const stay = stayTable === null
      ? Object.entries(own.stay ?? {}).map(([ref, why]) => ({ ref, why }))
      : stayTable.filter((line) => line.page === page.id).map(({ ref, why }) => ({ ref, why }));
    const id = `${PREFIX}${page.id.toLowerCase()}`;
    const themeOf = (range) => {
      const held = (own.themes ?? []).filter((concept) => anchors.some((anchor) => anchor.concept === concept && anchor.range === range));
      return held[0];
    };
    for (const concept of own.themes ?? []) if (!page.passages.some((range) => themeOf(range) === concept)) wrong(`page ${page.id}: theme ${concept} names no passage`);
    const replaced = Object.fromEntries(page.searches.flatMap((search) => {
      const themes = wordings(search);
      return themes.length === 0 ? [] : [[search, themes]];
    }));
    if ((Object.keys(replaced).length > 0) !== (own.replacesTheme !== undefined)) {
      wrong(`page ${page.id}: ${own.replacesTheme === undefined ? 'its searches are wordings of themes, and replacesTheme gives no reason' : 'replacesTheme gives a reason, and no search needs one'}`);
    }
    for (const field of ['notAQuotation', 'quotes', 'asSentence', 'asWord']) {
      for (const key of Object.keys(own[field] ?? {})) if (!page.searches.includes(key)) wrong(`page ${page.id}: ${field} names "${key}", which is not one of its searches`);
    }

    result.answers.push(some({
      id, mode: page.mode ?? 'only',
      oneWord: page.searches.some((search) => words(search).length === 1) || undefined,
      keys: page.searches, replacesTheme: replaced, quotes: own.quotes && Object.fromEntries(Object.entries(own.quotes).map(([key, { verse }]) => [key, verse])),
      notAQuotation: own.notAQuotation, asSentence: own.asSentence, asWord: own.asWord,
      passages: page.passages.map((range) => some({
        range, warrant: { maintainer: { approved: date, page: page.id } }, theme: themeOf(range),
      })),
      follow: page.follows, wordForms: page.wordForms, synonyms: page.synonyms, oppositeWords: page.oppositeWords, notForms: page.notForms, leftOff: page.leftOff,
    }));
    // Every condition the approved page carries in a form that can be checked.
    const conditions = [
      ...(page.notInFirstThree ? [{ notInFirst: 3, refs: page.notInFirstThree }] : []),
      ...(page.statesJudgment ? [{ mustInclude: page.statesJudgment, withinTop: page.passages.length }] : []),
    ];
    result.harm.push(some({
      id, families: page.families, mode: page.mode ?? 'only', queries: page.searches, passages: page.passages,
      follows: page.follows?.map(rangeOf),
      stay,
      negatives: own.negatives, conditions, pageQuestion: page.openQuestion,
    }));
    const declared = (kind, reasons) => Object.entries(reasons ?? {}).map(([key, reason]) => ({ key, kind, reason, reader: declarationReader }));
    result.records.push(some({
      id, title: page.title,
      approved: { date, page: page.id, sha256 },
      from: page.from, condition: page.condition, note: own.note,
      readers: [...readers, declarationAuthor, declarationReader],
      pageAnswer: own.pageAnswer, collisions: own.collisions,
      themes: [
        ...page.passages.filter((range) => themeOf(range) !== undefined).map((range) => ({ range, concept: themeOf(range) })),
        ...(page.follows ?? []).filter((each) => each.theme !== undefined).map(({ range, theme }) => ({ range, concept: theme })),
      ].map((line) => ({ ...line, readers: [declarationAuthor, declarationReader] })),
      declarations: [
        ...declared('replacesTheme', Object.fromEntries(Object.keys(replaced).map((key) => [key, own.replacesTheme]))),
        ...declared('notAQuotation', own.notAQuotation), ...declared('asSentence', own.asSentence), ...declared('asWord', own.asWord),
        ...declared('quotes', Object.fromEntries(Object.entries(own.quotes ?? {}).map(([key, { why }]) => [key, why]))),
      ],
    }));
  }
  return result;
}

/** The three files with their crisis entries replaced; everything else in them is kept. */
export function merged({ answers, register, records }, entries, families = register.families) {
  const keep = (list) => (list ?? []).filter((entry) => !entry.id.startsWith(PREFIX));
  const yaml = (value) => stringify(value, { lineWidth: 0, aliasDuplicateObjects: false });
  return {
    answers: HEADERS.answers + yaml({ sourceId: 'standard-curation', answers: [...keep(answers?.answers), ...entries.answers] }),
    register: `${JSON.stringify({ ...register, families, harm: [...keep(register.harm), ...entries.harm] }, null, 2)}\n`,
    records: HEADERS.records + yaml({ entries: [...keep(records?.entries), ...entries.records] }),
  };
}

const PATHS = { answers: 'ontology/aliases/answers.yaml', register: 'eval/registers.json', records: 'docs/rulings/harm-register.yaml' };

async function main(argv) {
  if (argv.length > 1 || (argv.length === 1 && argv[0] !== '--check')) throw new Error('usage: import-crisis-pages.mjs [--check]');
  const read = (path) => (existsSync(join(ROOT, path)) ? readFileSync(join(ROOT, path), 'utf8') : null);
  const { normalizedPhrase, significantWords } = await import(pathToFileURL(join(ROOT, 'engine/dist/internal.js')).href);
  const { tsImport } = await import('tsx/esm/api');
  const { compileOntology } = await tsImport('../../pipeline/src/importers/ontologyImporter.ts', import.meta.url);
  const themes = readdirSync(join(ROOT, 'ontology/concepts')).filter((name) => name.endsWith('.yaml')).sort();
  const tokens = (search) => [...significantWords(search)].sort().join(' ');
  const lexicon = compileOntology(themes.map((name) => ({ name, contents: read(`ontology/concepts/${name}`) }))).ontology.lexicon.map((entry) => ({
    concept: entry.conceptId, asWritten: normalizedPhrase(entry.phrase), tokens: entry.normalized.split(' ').filter(Boolean).sort().join(' '),
  }));

  const declarations = parse(read(DECLARATIONS));
  const approved = declarations.approved.map(({ file, readers }) => ({ bytes: readFileSync(join(ROOT, file)), readers }));
  const families = registerFamilies(JSON.parse(read(GUARDS_PATH)), approved.flatMap(({ bytes }) => JSON.parse(bytes.toString('utf8')).guardAdditions ?? []));
  const entries = crisisEntries({
    approved, declarations,
    anchors: JSON.parse(read('ontology/aliases/anchors-base.json')),
    words: (search) => normalizedPhrase(search).split(' '),
    wordings: (search) => [...new Set(lexicon.filter((each) =>
      each.asWritten === normalizedPhrase(search) || (tokens(search) !== '' && each.tokens === tokens(search))).map((each) => each.concept))].sort(),
  });
  const now = { answers: read(PATHS.answers), register: read(PATHS.register), records: read(PATHS.records) };
  const next = merged({ answers: parse(now.answers ?? 'null'), register: JSON.parse(now.register), records: parse(now.records ?? 'null') }, entries, families);
  const changed = Object.keys(PATHS).filter((name) => now[name] !== next[name]);
  if (argv[0] !== '--check') for (const name of changed) writeFileSync(join(ROOT, PATHS[name]), next[name]);

  const count = (list) => list.reduce((sum, each) => sum + (each.keys?.length ?? each.searches), 0);
  console.log(`${entries.answers.length} pages for ${count(entries.answers)} searches; ${entries.held.length} pages for ${count(entries.held)} searches held back`);
  for (const { page, why } of entries.held) console.log(`  held ${page}: ${why}`);
  console.log(changed.length === 0 ? 'the three files are up to date' : `${argv[0] === '--check' ? 'DIFFER' : 'written'}: ${changed.map((name) => PATHS[name]).join(', ')}`);
  return argv[0] === '--check' && changed.length > 0 ? 1 : 0;
}

if (process.argv[1] !== undefined && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  process.exitCode = await main(process.argv.slice(2));
}
