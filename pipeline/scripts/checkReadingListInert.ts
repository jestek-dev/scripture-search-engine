/**
 * P02 Item 6a, "Done when" 5: the built database is byte-identical with and
 * without `ontology/connections/` and `ontology/reading-list/`.
 *
 * Those two folders hold the reading's lists and records. Nothing in them may
 * change a search result until a later item compiles reviewed records into
 * the build on purpose. This script proves that by building the fixture
 * database twice, once with the folders in place and once with them moved
 * aside, and comparing the bytes.
 *
 * Gate discipline (CLAUDE.md): a check that cannot run says so and exits 2;
 * it never reports a pass it did not earn.
 *
 *   exit 0  identical, and the comparison was shown able to see a change
 *   exit 1  the builds differ: something reads those folders
 *   exit 2  not applicable, with the reason
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PIPELINE_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ONTOLOGY = join(PIPELINE_ROOT, '..', 'ontology');
const DB = join(PIPELINE_ROOT, 'output', 'fixture.db');
/** inside the gitignored build folder, on the same disk, outside `ontology/` */
const ASIDE = join(PIPELINE_ROOT, 'output', 'inert-check-aside');
const INERT = ['connections', 'reading-list'];

function build(): string | null {
  const run = spawnSync('npm run build:fixture --silent', { cwd: PIPELINE_ROOT, shell: true, encoding: 'utf8' });
  if (run.status !== 0) return null;
  return createHash('sha256').update(readFileSync(DB)).digest('hex');
}

function moveAside(from: string, name: string): void {
  mkdirSync(ASIDE, { recursive: true });
  renameSync(from, join(ASIDE, name));
}

/** put back anything a run left aside; returns what it restored */
function restore(): string[] {
  if (!existsSync(ASIDE)) return [];
  const back: string[] = [];
  for (const name of readdirSync(ASIDE)) {
    const home = name.startsWith('alias--') ? join(ONTOLOGY, 'aliases', name.slice(7)) : join(ONTOLOGY, name);
    if (existsSync(home)) throw new Error(`cannot restore ${name}: ${home} exists as well; look at ${ASIDE} by hand`);
    renameSync(join(ASIDE, name), home);
    back.push(name);
  }
  rmdirSync(ASIDE);
  return back;
}

function notApplicable(reason: string): never {
  console.log(`reading-list inert check: NOT APPLICABLE: ${reason}`);
  process.exit(2);
}

const left = restore();
if (left.length > 0) console.log(`restored what an earlier run left aside: ${left.join(', ')}`);

const present = INERT.filter((name) => existsSync(join(ONTOLOGY, name)));
if (present.length === 0) notApplicable('neither ontology/connections nor ontology/reading-list exists, so there is nothing to compare');

const withFolders = build();
if (withFolders === null) notApplicable('the fixture build fails with the folders in place');
const again = build();
if (again !== withFolders) notApplicable('two builds of the same tree differ on this machine, so a comparison would prove nothing');

let without: string | null = null;
let sensitive = false;
try {
  for (const name of present) moveAside(join(ONTOLOGY, name), name);
  without = build();
  // The comparison must be able to fail: take away one file the build does
  // read and see the bytes change (or the build refuse).
  const aliases = readdirSync(join(ONTOLOGY, 'aliases')).filter((name) => name.endsWith('.yaml')).sort();
  const probe = aliases[0];
  if (probe !== undefined) {
    moveAside(join(ONTOLOGY, 'aliases', probe), `alias--${probe}`);
    const changed = build();
    sensitive = changed !== withFolders;
  }
} finally {
  restore();
}
// Leave the database the suites expect, and prove the tree is back as it was.
if (build() !== withFolders) {
  console.log('reading-list inert check: FAIL: after putting the folders back the build no longer gives the first bytes');
  process.exit(1);
}

console.log(`with    ${present.map((name) => `ontology/${name}`).join(' and ')}: ${withFolders}`);
console.log(`without them: ${without ?? 'the build failed'}`);
if (without === null) {
  console.log('reading-list inert check: FAIL: the build does not run without the folders, so it reads them');
  process.exit(1);
}
if (without !== withFolders) {
  console.log('reading-list inert check: FAIL: the built database differs, so something in the build reads the folders');
  process.exit(1);
}
if (!sensitive) notApplicable('removing an alias file the build reads did not change the database, so this comparison cannot see a change');
const absent = INERT.filter((name) => !present.includes(name));
console.log(
  `reading-list inert check: PASS: byte-identical with and without ${present.map((name) => `ontology/${name}`).join(' and ')}` +
    (absent.length > 0 ? ` (${absent.map((name) => `ontology/${name}`).join(', ')} does not exist yet and was not compared)` : '') +
    '; removing one alias file did change the bytes',
);
