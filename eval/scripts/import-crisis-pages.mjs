/**
 * Writes the crisis pages the maintainer approved into the three files the build
 * and the lint read: ontology/aliases/answers.yaml, eval/registers.json and
 * docs/rulings/harm-register.yaml. Passages, searches, order, families and
 * conditions come from the frozen approved file and from nowhere else; the notes
 * the build asks for come from docs/rulings/crisis-page-declarations.yaml.
 *
 *   node eval/scripts/import-crisis-pages.mjs           writes the three files
 *   node eval/scripts/import-crisis-pages.mjs --check   writes nothing; exits 1 when they differ
 *
 * It replaces only the entries whose id starts with "crisis-". A page the
 * declarations hold back is left out, and named.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { parse, stringify } from 'yaml';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
export const DECLARATIONS = 'docs/rulings/crisis-page-declarations.yaml';
const PREFIX = 'crisis-';
const DECLARED = [
  'held', 'note', 'themes', 'replacesTheme', 'notAQuotation', 'asSentence', 'collisions', 'negatives', 'stay', 'pageAnswer',
];
const HEADERS = {
  answers: '# Whole-search pages. The rules are in README.md beside this file.\n# Entries named "crisis-" are written by eval/scripts/import-crisis-pages.mjs; do not edit them here.\n',
  records: '# Why each fixed page exists, what it shows and who read it (docs/DOCTRINAL-BASIS.md 6.2c, 6.3).\n# removes names the right results that go, as both readers saw them; harm-measurements.json counts the theme passages among them,\n# and the near wordings a page does not reach.\n# Entries named "crisis-" are written by eval/scripts/import-crisis-pages.mjs; do not edit them here.\n',
};
const some = (fields) => Object.fromEntries(Object.entries(fields).filter(([, value]) =>
  value !== undefined && !(typeof value === 'object' && Object.keys(value).length === 0)));

/**
 * The entries for every page that is not held back.
 *
 * @param input.approved      the approved file's bytes
 * @param input.declarations  the parsed declarations
 * @param input.anchors       ontology/aliases/anchors-base.json
 * @param input.wordings      (search) => the themes that search is a wording of
 * @param input.words         (search) => its words, as the engine normalizes them
 */
export function crisisEntries({ approved: bytes, declarations, anchors, wordings, words }) {
  const file = JSON.parse(bytes.toString('utf8'));
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  const wrong = (why) => { throw new Error(`crisis pages not imported: ${why}`); };
  const { readers, declarationAuthor, declarationReader } = declarations;
  for (const id of Object.keys(declarations.pages)) if (!file.pages.some((page) => page.id === id)) wrong(`no page ${id} was approved`);

  const result = { answers: [], harm: [], records: [], held: [] };
  for (const page of file.pages) {
    const own = declarations.pages[page.id];
    if (own === undefined) wrong(`page ${page.id} is neither declared nor held back`);
    for (const field of Object.keys(own)) if (!DECLARED.includes(field)) wrong(`page ${page.id} declares "${field}", which is not known`);
    if (own.held !== undefined) { result.held.push({ page: page.id, searches: page.searches.length, why: own.held }); continue; }
    if (typeof declarationReader !== 'string') wrong('no second reader has read the declarations');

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
    for (const field of ['notAQuotation', 'asSentence']) {
      for (const key of Object.keys(own[field] ?? {})) if (!page.searches.includes(key)) wrong(`page ${page.id}: ${field} names "${key}", which is not one of its searches`);
    }

    result.answers.push(some({
      id, mode: 'only',
      oneWord: page.searches.some((search) => words(search).length === 1) || undefined,
      keys: page.searches, replacesTheme: replaced, notAQuotation: own.notAQuotation, asSentence: own.asSentence,
      passages: page.passages.map((range) => some({
        range, warrant: { maintainer: { approved: file.approved, page: page.id } }, theme: themeOf(range),
      })),
    }));
    // Every condition the approved page carries in a form that can be checked.
    const conditions = [
      ...(page.notInFirstThree ? [{ notInFirst: 3, refs: page.notInFirstThree }] : []),
      ...(page.statesJudgment ? [{ mustInclude: page.statesJudgment, withinTop: page.passages.length }] : []),
    ];
    result.harm.push(some({
      id, families: page.families, mode: 'only', queries: page.searches, passages: page.passages,
      stay: Object.entries(own.stay ?? {}).map(([ref, why]) => ({ ref, why })),
      negatives: own.negatives, conditions, pageQuestion: page.openQuestion,
    }));
    const declared = (kind, reasons) => Object.entries(reasons ?? {}).map(([key, reason]) => ({ key, kind, reason, reader: declarationReader }));
    result.records.push(some({
      id, title: page.title,
      approved: { date: file.approved, page: page.id, sha256 },
      from: page.from, condition: page.condition, note: own.note,
      readers: [...readers, declarationAuthor, declarationReader],
      pageAnswer: own.pageAnswer, collisions: own.collisions,
      themes: page.passages.filter((range) => themeOf(range) !== undefined).map((range) => ({
        range, concept: themeOf(range), readers: [declarationAuthor, declarationReader],
      })),
      declarations: [
        ...declared('replacesTheme', Object.fromEntries(Object.keys(replaced).map((key) => [key, own.replacesTheme]))),
        ...declared('notAQuotation', own.notAQuotation), ...declared('asSentence', own.asSentence),
      ],
    }));
  }
  return result;
}

/** The three files with their crisis entries replaced; everything else in them is kept. */
export function merged({ answers, register, records }, entries) {
  const keep = (list) => (list ?? []).filter((entry) => !entry.id.startsWith(PREFIX));
  const yaml = (value) => stringify(value, { lineWidth: 0, aliasDuplicateObjects: false });
  return {
    answers: HEADERS.answers + yaml({ sourceId: 'standard-curation', answers: [...keep(answers?.answers), ...entries.answers] }),
    register: `${JSON.stringify({ ...register, harm: [...keep(register.harm), ...entries.harm] }, null, 2)}\n`,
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
  const entries = crisisEntries({
    approved: readFileSync(join(ROOT, declarations.approved)), declarations,
    anchors: JSON.parse(read('ontology/aliases/anchors-base.json')),
    words: (search) => normalizedPhrase(search).split(' '),
    wordings: (search) => [...new Set(lexicon.filter((each) =>
      each.asWritten === normalizedPhrase(search) || (tokens(search) !== '' && each.tokens === tokens(search))).map((each) => each.concept))].sort(),
  });
  const now = { answers: read(PATHS.answers), register: read(PATHS.register), records: read(PATHS.records) };
  const next = merged({ answers: parse(now.answers ?? 'null'), register: JSON.parse(now.register), records: parse(now.records ?? 'null') }, entries);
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
