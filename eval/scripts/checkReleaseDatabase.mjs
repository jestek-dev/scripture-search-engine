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
import { copyFileSync, existsSync, mkdirSync, readFileSync, realpathSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const TARGET = 'workbench/.artifact/content.db'; // the only path --release-database accepts
const REPORT = 'eval/.runs/battery-report.json';
const at = (path) => join(ROOT, path);
const sha256 = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');
const stop = (why) => { console.error(`::error::release database refused: ${why}`); process.exit(1); };

if (process.argv.length !== 3) stop('usage: node eval/scripts/checkReleaseDatabase.mjs <content.db>');
const database = resolve(process.argv[2]);
if (!existsSync(database)) stop(`there is no file at ${database}`);
const checked = sha256(database);

// The gauntlet refuses this too, but writes no report and so cannot say why.
const descriptor = JSON.parse(readFileSync(at('artifacts/content-artifact.json'), 'utf8'));
if (descriptor.databaseSha256 !== checked) {
  stop(`artifacts/content-artifact.json describes ${descriptor.databaseSha256}, not this file (${checked}); run this right after the build that wrote both`);
}

mkdirSync(dirname(at(TARGET)), { recursive: true });
if (!existsSync(at(TARGET)) || realpathSync(at(TARGET)) !== realpathSync(database)) copyFileSync(database, at(TARGET));
rmSync(at(REPORT), { force: true });

const tsx = at('node_modules/tsx/dist/cli.mjs');
const run = (...args) => spawnSync(process.execPath, [tsx, ...args], { cwd: at('eval'), stdio: 'inherit' });
const gauntlet = run('src/gauntlet.ts', '--json', REPORT, '--release-database', TARGET);
if (gauntlet.error !== undefined || gauntlet.signal !== null) stop(`the gauntlet did not finish: ${gauntlet.error ?? gauntlet.signal}`);
console.log(`gauntlet exit code ${gauntlet.status}, not used; the checker decides`);

if (run('src/batteryJobCheck.ts', 'check', REPORT).status !== 0) stop('the checker is red; its reasons are above');

// Hashed again: what was judged must be what is about to be uploaded.
const { identity, payload } = JSON.parse(readFileSync(at(REPORT), 'utf8'));
const target = identity?.target;
if (!payload.gates.some((gate) => gate.gate === 'G3-golden')) stop('the golden fixtures did not run');
if (target?.kind !== 'release') stop('the report is not about a release database');
if (target.database.sha256 !== sha256(database)) stop(`the report judged ${target.database.sha256}, and the file is now ${sha256(database)}`);
console.log(`release database accepted: ${checked}`);
