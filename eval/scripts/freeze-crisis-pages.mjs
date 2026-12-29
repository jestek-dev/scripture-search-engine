/**
 * Freezes the crisis pages Jesse approved, from the P02 thread's files at the
 * commit he approved, into ontology/aliases/approved/. Run once per approval:
 *
 *   node eval/scripts/freeze-crisis-pages.mjs --source-ref <commit> [--check]
 *
 * The output is what the build, gate G13 and the lint read; `plan-lints`
 * refuses any later change to it. `--check` rebuilds it from the commit and
 * compares, writing nothing.
 *
 * What it copies: `pages`, `guardAdditions` and `jesseAnswers`, verbatim.
 * What it leaves behind: everything P02 marks as proposed or as a working
 * note (`leadPages`, `leftOut`). What it adds: each page's guard families.
 * A page falls under every family that P02's candidates.json lists for the
 * group of any of its searches, and under every guardAdditions family that
 * names such a group (an addition naming no group applies to the group that
 * carries its own family name, as P02's check-pages.mts reads it).
 */

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SOURCE_DIRECTORY = 'plans/P02-verse-connections/evidence/rev2';
const SOURCES = {
  pages: `${SOURCE_DIRECTORY}/crisis-rows/pages.json`,
  candidates: `${SOURCE_DIRECTORY}/crisis-rows/candidates.json`,
  guardFamilies: `${SOURCE_DIRECTORY}/guard-families.json`,
};
/** The bytes he approved; another commit's bytes are another approval. */
const APPROVED_SHA256 = {
  pages: '9c460968df2d1bf6358c74a1628528583f0cae779d2d0a6925e8ea7022b0e6a6',
  candidates: '5530be328a70409958ad525029faca91c1486d2864827b7a70b1fdbbc603bbca',
  guardFamilies: '93d89aa2fb3a42184eeb6d8206d621cd2e5c43ddb51cd130bdb53e29b147e120',
};
export const PAGES_PATH = 'ontology/aliases/approved/crisis-pages-2026-12-29.json';
export const GUARDS_PATH = 'ontology/aliases/approved/guard-families.json';

/** P02 marks a family it added with " (new family)"; the id is what precedes it. */
export function familyId(name) {
  return name.replace(/ \(new family\)$/, '');
}

export function pageFamilies(searches, candidates, guardAdditions) {
  const groups = searches.map((search) => {
    const group = candidates.groups.find((candidate) => candidate.searches.includes(search));
    if (group === undefined) throw new Error(`"${search}" is in no candidate group`);
    return group;
  });
  const groupIds = new Set(groups.map((group) => group.id));
  const families = new Set(groups.flatMap((group) => group.guards));
  for (const addition of guardAdditions) {
    if ((addition.groups ?? [familyId(addition.family)]).some((group) => groupIds.has(group))) {
      families.add(familyId(addition.family));
    }
  }
  return [...families].sort();
}

/** The register's family lists: P02's guard table with the approved additions. */
export function registerFamilies(guardTable, guardAdditions) {
  const families = new Map(guardTable.families.map((family) => [family.id, [...family.barred]]));
  for (const addition of guardAdditions) {
    const id = familyId(addition.family);
    families.set(id, [...new Set([...(families.get(id) ?? []), ...addition.passages])]);
  }
  return [...families].map(([id, barred]) => ({ id, barred }));
}

function main(argv) {
  const ref = argv[argv.indexOf('--source-ref') + 1];
  if (!argv.includes('--source-ref') || !/^[0-9a-f]{7,40}$/.test(ref ?? '')) {
    throw new Error('usage: freeze-crisis-pages.mjs --source-ref <commit> [--check]');
  }
  const git = (...args) => execFileSync('git', args, { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 });
  const commit = git('rev-parse', `${ref}^{commit}`).toString().trim();
  const bytes = Object.fromEntries(
    Object.entries(SOURCES).map(([name, path]) => [name, git('show', `${commit}:${path}`)]),
  );
  for (const [name, content] of Object.entries(bytes)) {
    const actual = createHash('sha256').update(content).digest('hex');
    if (actual !== APPROVED_SHA256[name]) throw new Error(`${SOURCES[name]} at ${commit} is ${actual}, not the approved bytes`);
  }
  const pages = JSON.parse(bytes.pages);
  const candidates = JSON.parse(bytes.candidates);
  const frozen = {
    note:
      'The crisis answer pages Jesse approved on 2026-12-29 at 15:04 Eastern, with the guard additions and answers he ' +
      'gave. Frozen: plan-lints refuses any change. Written by eval/scripts/freeze-crisis-pages.mjs.',
    approved: '2026-12-29',
    source: {
      branch: 'claude/project-thread-mak7f4',
      commit,
      files: Object.fromEntries(Object.entries(SOURCES).map(([name, path]) => [name, { path, sha256: APPROVED_SHA256[name] }])),
    },
    jesseAnswers: pages.jesseAnswers,
    guardAdditions: pages.guardAdditions,
    pages: pages.pages.map((page) => ({
      ...page,
      families: pageFamilies(page.searches, candidates, pages.guardAdditions),
    })),
  };
  const outputs = [
    [PAGES_PATH, Buffer.from(`${JSON.stringify(frozen, null, 2)}\n`)],
    [GUARDS_PATH, bytes.guardFamilies],
  ];
  for (const [path, content] of outputs) {
    const target = join(ROOT, path);
    if (argv.includes('--check')) {
      if (!existsSync(target) || !readFileSync(target).equals(content)) throw new Error(`${path} differs from the approved commit`);
    } else {
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, content);
    }
    console.log(`${argv.includes('--check') ? 'verified' : 'wrote'} ${path}`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2));
