/**
 * Judges a freshly built release database: may these bytes be published?
 * Used by the mint before it attests or uploads anything, by the `battery` CI
 * job on both systems, and by hand.
 *
 *   node eval/scripts/checkReleaseDatabase.mjs <content.db>
 *
 * `artifacts/content-artifact.json` must be the descriptor of this very build,
 * as it is right after `build:artifact`. The gauntlet's own exit code is
 * ignored, because G2 and G8 reject every release database; the checker
 * (eval/src/gates/releaseReport.ts) is the only judge.
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, lstatSync, mkdirSync, readFileSync, realpathSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const TARGET = 'workbench/.artifact/content.db'; // the only path --release-database accepts
const REPORT = 'eval/.runs/battery-report.json';
const sha256 = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');
const stop = (why) => { throw new Error(`release database refused: ${why}`); };

/** Runs one of eval's TypeScript programs to its end. */
const runProgram = (root) => (...args) =>
  spawnSync(process.execPath, [join(root, 'node_modules/tsx/dist/cli.mjs'), ...args], { cwd: join(root, 'eval'), stdio: 'inherit' });

/**
 * Throws unless the file may be published; returns its sha256. `run` stands in
 * for the two programs in tests, which cannot wait a minute for each case.
 */
export function checkReleaseDatabase(path, root = fileURLToPath(new URL('../..', import.meta.url)), run = runProgram(root)) {
  const at = (name) => join(root, name);
  if (path === undefined) stop('usage: node eval/scripts/checkReleaseDatabase.mjs <content.db>');
  if (!existsSync(path)) stop(`there is no file at ${resolve(path)}`);
  const database = realpathSync(path);
  const checked = sha256(database);

  // The gauntlet refuses this too, but writes no report and so cannot say why.
  const descriptor = JSON.parse(readFileSync(at('artifacts/content-artifact.json'), 'utf8'));
  if (descriptor.databaseSha256 !== checked) {
    stop(`artifacts/content-artifact.json describes ${descriptor.databaseSha256}, not this file (${checked}); run this right after the build that wrote both`);
  }

  // Copied to the one accepted place, never through a link to somebody's other file.
  const inPlace = existsSync(at(TARGET)) && !lstatSync(at(TARGET)).isSymbolicLink() && realpathSync(at(TARGET)) === database;
  if (!inPlace) {
    mkdirSync(dirname(at(TARGET)), { recursive: true });
    rmSync(at(TARGET), { force: true });
    copyFileSync(database, at(TARGET));
  }
  rmSync(at(REPORT), { force: true });

  const gauntlet = run('src/gauntlet.ts', '--json', REPORT, '--release-database', TARGET);
  if (gauntlet.error || gauntlet.signal) stop(`the gauntlet did not finish: ${gauntlet.error ?? gauntlet.signal}`);
  console.log(`gauntlet exit code ${gauntlet.status}, not used; the checker decides`);
  if (run('src/batteryJobCheck.ts', 'release', REPORT).status !== 0) stop('the checker is red; its reasons are above');

  // Hashed again: what was judged must be what is about to be uploaded.
  const target = JSON.parse(readFileSync(at(REPORT), 'utf8')).identity?.target;
  if (target?.kind !== 'release') stop('the report is not about a release database');
  if (target.database.sha256 !== sha256(database)) stop(`the report judged ${target.database.sha256}, and the file is now ${sha256(database)}`);
  return checked;
}

if (process.argv[1] !== undefined && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  try {
    console.log(`release database accepted: ${checkReleaseDatabase(process.argv[2])}`);
  } catch (error) {
    console.error(`::error::${error.message}`);
    process.exitCode = 1;
  }
}
