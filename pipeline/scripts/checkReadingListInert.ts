/**
 * P02 Item 6a, "Done when" 5: the built database is byte-identical with and
 * without `ontology/connections/` and `ontology/reading-list/`.
 *
 * Those two folders hold the reading's lists and records. Nothing in them may
 * change a search result until a later item compiles reviewed records into
 * the build on purpose. This script proves that by building the fixture
 * database in a temporary COPY of the tree, first with the folders and then
 * without them, and comparing the bytes. The working tree is only read: a run
 * that is stopped halfway leaves nothing to put back.
 *
 * Gate discipline (CLAUDE.md): a check that cannot run says so and exits 2;
 * it never reports a pass it did not earn.
 *
 *   exit 0  identical, and the comparison was shown able to see a change
 *   exit 1  the builds differ, or the build needs the folders
 *   exit 2  not applicable, with the reason
 *
 * What it cannot see: a build step other than `build:fixture`. The release
 * build (`build:artifact`) needs sources CI does not hold; it reads the
 * ontology through the same loaders.
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const INERT = ['connections', 'reading-list'];
const NOT_COPIED = new Set(['node_modules', 'output', 'dist']);

let copy = '';
function finish(code: 0 | 1 | 2, message: string): never {
  if (copy !== '') rmSync(copy, { recursive: true, force: true });
  console.log(`reading-list inert check: ${message}`);
  process.exit(code);
}
const notApplicable = (reason: string): never => finish(2, `NOT APPLICABLE: ${reason}`);

/** the sha256 of the built database, or what the build said when it failed */
function build(): { hash: string } | { failed: string } {
  const db = join(copy, 'pipeline', 'output', 'fixture.db');
  rmSync(db, { force: true });
  const run = spawnSync('npm run build:fixture --silent', { cwd: join(copy, 'pipeline'), shell: true, encoding: 'utf8' });
  if (run.status !== 0 || !existsSync(db)) return { failed: (run.stderr || run.stdout || '').trim().split('\n').filter((l) => l.trim() !== '').slice(0, 5).join(' ').slice(0, 400) || `exit ${String(run.status)}` };
  return { hash: createHash('sha256').update(readFileSync(db)).digest('hex') };
}

const present = INERT.filter((name) => existsSync(join(REPO, 'ontology', name)));
if (present.length === 0) notApplicable('neither ontology/connections nor ontology/reading-list exists, so there is nothing to compare');
if (!existsSync(join(REPO, 'node_modules'))) notApplicable('the dependencies are not installed (npm ci)');

copy = mkdtempSync(join(tmpdir(), 'reading-list-inert-'));
try {
  for (const name of readdirSync(REPO)) {
    if (!['ontology', 'pipeline', 'engine'].includes(name) && !name.endsWith('.json')) continue;
    cpSync(join(REPO, name), join(copy, name), { recursive: true, filter: (from) => !NOT_COPIED.has(basename(from)) });
  }
  // a junction needs no special right on Windows; elsewhere the type is ignored
  for (const at of ['', 'pipeline', 'engine']) if (existsSync(join(REPO, at, 'node_modules'))) symlinkSync(join(REPO, at, 'node_modules'), join(copy, at, 'node_modules'), 'junction');

  const first = build();
  if ('failed' in first) notApplicable(`the fixture build fails in the copy with the folders in place: ${first.failed}`);
  const withFolders = (first as { hash: string }).hash;
  const again = build();
  if (!('hash' in again) || again.hash !== withFolders) notApplicable('two builds of the same tree differ on this machine, so a comparison would prove nothing');

  for (const name of present) rmSync(join(copy, 'ontology', name), { recursive: true });
  const without = build();
  const named = present.map((name) => `ontology/${name}`).join(' and ');
  console.log(`with ${named}: ${withFolders}`);
  console.log(`without: ${'hash' in without ? without.hash : `the build failed: ${without.failed}`}`);
  if ('failed' in without) finish(1, 'FAIL: the build does not run without the folders, so it reads them');
  if ((without as { hash: string }).hash !== withFolders) finish(1, 'FAIL: the built database differs, so something in the build reads the folders');

  // The comparison must be able to fail: take away one file the build does read. The build must still
  // SUCCEED and give other bytes; a build that breaks would prove only that builds can break.
  const aliases = join(copy, 'ontology', 'aliases');
  const probe = readdirSync(aliases).filter((name) => name.endsWith('.yaml')).sort()[0];
  if (probe === undefined) notApplicable('ontology/aliases holds no file to take away, so the comparison was not shown able to see a change');
  rmSync(join(aliases, probe as string));
  const changed = build();
  if ('failed' in changed) notApplicable(`the build fails without ${String(probe)}, so the comparison was not shown able to see a change: ${changed.failed}`);
  if ((changed as { hash: string }).hash === withFolders) notApplicable('removing an alias file the build reads did not change the database, so this comparison cannot see a change');

  const absent = INERT.filter((name) => !present.includes(name));
  finish(0, `PASS: byte-identical with and without ${named}${absent.length > 0 ? ` (${absent.map((name) => `ontology/${name}`).join(', ')} does not exist yet and was not compared)` : ''}; removing one alias file did change the bytes`);
} finally {
  if (copy !== '') rmSync(copy, { recursive: true, force: true });
}
