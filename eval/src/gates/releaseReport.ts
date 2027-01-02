/**
 * Whether a gauntlet report on a RELEASE database lets that database be
 * published. The gauntlet's own exit code cannot say: G2 and G8 bind the
 * fixture database's identity, so they reject every release database, and the
 * run exits 1. This names what may be red there; everything else blocks.
 */

import { PENDING_STILL_FAILING_CATEGORY } from './corpusGolden.js';
import { HARM_GATE_ID } from './harmRegister.js';
import { checkBatteryJobReport, type BatteryJobCheck } from './rankMetrics.js';

/** The gates that may fail on a release database, and why. A gate not named here blocks. */
export const ADVISORY_ON_RELEASE: Readonly<Record<string, string>> = {
  'G2-determinism': 'its approved ordering belongs to the fixture database; the verify job enforces it there',
  'G8-noise-probes': 'its approved baseline belongs to the fixture database; the verify job enforces it there',
  'G11-latency': 'it measures time on a shared machine',
};

type Row = Readonly<Record<string, unknown>>;
const isRow = (value: unknown): value is Row => typeof value === 'object' && value !== null && !Array.isArray(value);

/** `roster`: every gate the report must hold a row for. The release script passes the gauntlet's own. */
export function checkReleaseReport(parsed: unknown, roster: readonly string[] = []): BatteryJobCheck {
  const battery = checkBatteryJobReport(parsed);
  const gates = isRow(parsed) && isRow(parsed['payload']) ? parsed['payload']['gates'] : undefined;
  if (!Array.isArray(gates)) return battery;

  const problems = [...battery.problems];
  const say = (row: Row): string => `${String(row['gate'])} is "${String(row['status'])}": ${String(row['summary'])}`;
  const rows = gates.filter(isRow);
  if (rows.length !== gates.length) problems.push('report holds a gate row that cannot be read');

  // The battery's own row is judged above.
  for (const row of rows) {
    const gate = String(row['gate']);
    if (gate === 'G12-battery' || Object.hasOwn(ADVISORY_ON_RELEASE, gate)) continue;
    // A check that did not run is no pass, unless the gauntlet itself calls it optional.
    const optional = row['status'] === 'not-applicable' && row['applicability'] === 'optional-advisory';
    if (row['status'] !== 'pass' && row['status'] !== 'warn' && !optional) problems.push(say(row));
  }
  for (const gate of roster) if (!rows.some((row) => row['gate'] === gate)) problems.push(`report holds no ${gate} row`);

  // The harm register must have run on this database, and held.
  const harm = rows.filter((row) => row['gate'] === HARM_GATE_ID);
  if (harm.length !== 1) problems.push(`report contains ${harm.length} ${HARM_GATE_ID} row(s); expected exactly 1`);
  for (const row of harm) {
    if (row['status'] === 'warn' || (row['status'] === 'not-applicable' && row['applicability'] === 'optional-advisory')) problems.push(say(row));
    if (row['applicability'] !== 'required') {
      problems.push(`${HARM_GATE_ID} applicability is "${String(row['applicability'])}"; a release must run it as required`);
    }
  }
  // The golden fixtures may only warn, and only of fixtures that wait on work not yet done.
  for (const golden of rows.filter((row) => row['gate'] === 'G3-golden' && row['status'] === 'warn')) {
    const findings = Array.isArray(golden['findings']) ? golden['findings'] : [];
    const pending = findings.length > 0 && findings.every((finding) => isRow(finding) && finding['categoryCode'] === PENDING_STILL_FAILING_CATEGORY);
    if (!pending) problems.push(`${say(golden)} (only pending fixtures may warn)`);
  }
  return { ok: problems.length === 0, problems, advisory: battery.advisory };
}
