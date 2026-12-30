/**
 * CLI for the check of a release database (the mint and the `battery (full
 * artifact)` CI job, through eval/scripts/checkReleaseDatabase.mjs).
 *
 * `release <report.json>` — the SOLE success criterion of both: `check`, and
 * the report must hold a row for every gate of the gauntlet's roster.
 *
 * `check <report.json>` — exits non-zero unless
 * the machine report exists, parses and satisfies `checkReleaseReport`: the
 * battery (G12) and the harm register (G13) ran and passed, the golden
 * fixtures (G3) hold but for pending ones, and no gate failed outside a named
 * advisory list. A missing report (the gauntlet's early-abort path writes
 * none) is red, never green. Every other row and the run verdict are always
 * printed so the REJECT this check tolerates stays visible.
 *
 * `compare <left.json> <right.json>` — byte-compares the two OS legs' G12 +
 * battery sections via canonical JSON.
 */

import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { isAbsolute, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { batteryComparableSection } from './gates/rankMetrics.js';
import { GAUNTLET_GATE_ROSTER } from './gauntletMachineReport.js';
import { ADVISORY_ON_RELEASE, checkReleaseReport } from './gates/releaseReport.js';

const ADVISORY_BANNER = `every other gate; only ${Object.keys(ADVISORY_ON_RELEASE).join(', ')} may fail here`;

// `npm run battery:check --workspace eval` executes with cwd = <repo>/eval,
// while the workflow and the docs pass repository-root-relative report paths
// (`eval/.runs/...`, `reports/linux/...`). Relative arguments therefore
// resolve against the repository root — the same convention gauntlet.ts uses
// via REPO_ROOT — never against process.cwd(). Absolute paths pass through.
const REPO_ROOT = fileURLToPath(new URL('../..', import.meta.url));

function resolveReportPath(path: string): string {
  return isAbsolute(path) ? path : resolve(REPO_ROOT, path);
}

function parseReport(path: string): unknown {
  if (!existsSync(path)) return undefined;
  try {
    return JSON.parse(readFileSync(path, 'utf8')) as unknown;
  } catch {
    return undefined;
  }
}

function emit(lines: readonly string[]): void {
  const text = `${lines.join('\n')}\n`;
  process.stdout.write(text);
  const summaryPath = process.env['GITHUB_STEP_SUMMARY'];
  if (summaryPath) {
    try {
      appendFileSync(summaryPath, `\n${text}`);
    } catch {
      // The check verdict must never be masked by a summary-write failure.
    }
  }
}

function runCheck(path: string, roster: readonly string[] = []): number {
  const resolved = resolveReportPath(path);
  const check = checkReleaseReport(parseReport(resolved), roster);
  const lines = [`## Release database checker — ${path}`, `reading ${resolved}`, '', `### ${ADVISORY_BANNER}`, ...check.advisory, ''];
  if (check.ok) {
    const tolerated = check.advisory.some((line) => line.startsWith('G12-battery warn'));
    lines.push(
      tolerated
        ? 'G12-battery: warn (required, tolerated — read the vacuity advisory above), G13-harm-register: pass — checker green'
        : 'G12-battery: pass (required), G13-harm-register: pass — checker green',
    );
  } else {
    lines.push('### Checker failures');
    lines.push(...check.problems.map((problem) => `- ${problem}`));
  }
  emit(lines);
  return check.ok ? 0 : 1;
}

function runCompare(leftPath: string, rightPath: string): number {
  const leftResolved = resolveReportPath(leftPath);
  const rightResolved = resolveReportPath(rightPath);
  const left = batteryComparableSection(parseReport(leftResolved));
  const right = batteryComparableSection(parseReport(rightResolved));
  if (left === right && left !== 'missing-report' && left !== 'malformed-report') {
    emit([`Battery sections byte-identical across legs (${leftPath} vs ${rightPath}).`]);
    return 0;
  }
  // The resolved absolute paths are printed so a missing-report failure
  // points at the exact file the checker read, not just the argument text.
  emit([
    'Battery cross-leg comparison FAILED.',
    `left  (${leftPath} -> ${leftResolved}): ${left.slice(0, 400)}`,
    `right (${rightPath} -> ${rightResolved}): ${right.slice(0, 400)}`,
  ]);
  return 1;
}

const [mode, ...paths] = process.argv.slice(2);
if (mode === 'check' && paths.length === 1) {
  process.exitCode = runCheck(paths[0]!);
} else if (mode === 'release' && paths.length === 1) {
  process.exitCode = runCheck(paths[0]!, GAUNTLET_GATE_ROSTER.map((definition) => definition.id));
} else if (mode === 'compare' && paths.length === 2) {
  process.exitCode = runCompare(paths[0]!, paths[1]!);
} else {
  process.stderr.write('Usage: battery-check release <report.json> | check <report.json> | compare <left.json> <right.json>\n');
  process.exitCode = 2;
}
