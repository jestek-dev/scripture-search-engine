/** Hand-written declarations for plan-lints.mjs (plain JS: it runs in CI with no build of its own). */

export declare const REGISTER_PATH: string;
export declare const ANSWERS_PATH: string;
export declare const RECORDS_PATH: string;
export declare const APPROVED_DIRECTORY: string;
export declare const DECLARATIONS_PATH: string;
export declare const DECLARATIONS_READING_PATH: string;
export declare const ANCHORS_PATH: string;
export declare const SNAPSHOT_PATH: string;
export declare const FROZEN_PATHS: readonly string[];

export declare function lintRegister(input: {
  register: unknown;
  baseRegister: unknown;
  answers: unknown;
  records: unknown;
  frozen: ReadonlyMap<string, Buffer>;
  baseFrozen: ReadonlyMap<string, Buffer>;
  normalize: (text: string) => string;
  /** The parsed page snapshot here and at the base (null when absent). Left out together, it is not compared. */
  snapshot?: unknown;
  baseSnapshot?: unknown;
  /**
   * The page declarations and the record of their second reading: the parsed file, the sha256 of its bytes with LF
   * line endings (both null when the file is absent), the parsed reading record (null when absent), whether the
   * review it names is a file of the repository, and that file's text (null when it is none), which must name the
   * sha256. Left out, the themes of approved pages are not compared with them; `lintRepository` always gives it.
   */
  declarations?: {
    parsed: unknown;
    sha256: string | null;
    reading: unknown;
    reviewExists: boolean;
    reviewText: string | null;
  };
}): string[];

export declare function typographicForms(query: string): string[];

export declare function resolveBase(root: string, event: {
  base?: string;
  eventName?: string;
  baseRef?: string;
  before?: string;
}): string;

export declare function lintRepository(root: string, commit: string, normalize: (text: string) => string): string[];

export declare function parseSpan(ref: string): { book: string; start: number; end: number } | null;
