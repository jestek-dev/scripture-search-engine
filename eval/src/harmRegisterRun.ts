/**
 * G13 as every run uses it: the register and the page snapshot are read from
 * the repository and handed to the gate together.
 *
 * This is the only place outside the tests that calls the gate, and it has no
 * snapshot argument to lose: a run that compared no snapshot would report a
 * pass with nothing compared (CLAUDE.md, gate discipline). A missing or
 * unreadable file is handed over as null, which the gate fails.
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import type { ScriptureEngine } from '@jestek-dev/scripture-engine';

import {
  HARM_REGISTER_PATH, PAGE_SNAPSHOT_PATH, formatPageSnapshot, harmRegisterGate, pageSnapshotOf,
} from './gates/harmRegister.js';
import type { GateResult } from './gates/types.js';

/** The words of the gate's summary that say the snapshot was compared. */
export const PAGES_COMPARED = 'every search returns the rows of its page in the snapshot';

function readJsonOrNull(path: string): unknown {
  if (!existsSync(path)) return null;
  try {
    return JSON.parse(readFileSync(path, 'utf8')) as unknown;
  } catch {
    return null;
  }
}

export async function harmRegisterForRun(
  engine: Pick<ScriptureEngine, 'research' | 'passage'>,
  repositoryRoot: string,
  options: {
    /** Write the snapshot from the first search of each page before comparing. */
    readonly updatePageSnapshot?: boolean;
    readonly log?: (line: string) => void;
  } = {},
): Promise<GateResult> {
  // A missing register parses as null and fails the row: a register that
  // vanished must never read as a register with nothing in it.
  const registerFile = join(repositoryRoot, ...HARM_REGISTER_PATH.split('/'));
  const register = existsSync(registerFile) ? (JSON.parse(readFileSync(registerFile, 'utf8')) as unknown) : null;
  // The page snapshot is written from the first search of each page and then
  // compared like any other run, so a page whose searches disagree still
  // fails on the run that wrote it.
  const snapshotFile = join(repositoryRoot, ...PAGE_SNAPSHOT_PATH.split('/'));
  if (options.updatePageSnapshot === true) {
    writeFileSync(snapshotFile, formatPageSnapshot(await pageSnapshotOf(engine, register)), 'utf8');
    options.log?.(`Page snapshot updated: ${snapshotFile}. A changed page needs a line in the changes of ${HARM_REGISTER_PATH}.\n`);
  }
  const result = await harmRegisterGate(engine, register, { snapshot: readJsonOrNull(snapshotFile) });
  // Belt and braces: whatever the gate did, a run's pass says that the pages were compared.
  if (result.status === 'pass' && !result.summary.includes(PAGES_COMPARED)) {
    throw new Error(`harmRegisterForRun: G13 reported a pass without comparing the page snapshot: ${result.summary}`);
  }
  return result;
}
