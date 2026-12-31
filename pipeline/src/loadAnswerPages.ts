/**
 * Reads the reviewed files a whole-search page is checked against and compiles
 * `ontology/aliases/answers.yaml` with them. Both builders go through here, so
 * the fixture database and a release hold the same pages under the same rules.
 *
 * Every file is required: a page checked against less than all of them has not
 * been checked. A repository with no `answers.yaml` has no pages.
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ANSWERS_FILE_NAME,
  compileAnswerPages,
  type AnswerPageInputs,
  type CompiledAliasRow,
} from './importers/aliasImporter.js';
import type { CompiledOntology } from './importers/ontologyImporter.js';

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const ANCHORS_BASE_PATH = join('ontology', 'aliases', 'anchors-base.json');
const TORREY = join('docs', 'research', 'torrey-topical');
const APPROVED = join('ontology', 'aliases', 'approved');

const json = (root: string, ...path: string[]): unknown => JSON.parse(readFileSync(join(root, ...path), 'utf8'));

/** The inputs that come from reviewed files rather than from the build. */
export function readPageReferences(root = REPO_ROOT): Pick<AnswerPageInputs, 'baseAnchors' | 'torrey' | 'approved' | 'register'> {
  return {
    baseAnchors: json(root, ANCHORS_BASE_PATH) as AnswerPageInputs['baseAnchors'],
    torrey: {
      topics: json(root, TORREY, 'torrey-miller-topics.json') as AnswerPageInputs['torrey']['topics'],
      doubted: ['discrepancies.json', 'review-queue.json'].flatMap((name) =>
        json(root, TORREY, name) as { topic: string; point: string }[]),
    },
    approved: readdirSync(join(root, APPROVED)).filter((name) => name.endsWith('.json')).sort()
      .map((name) => json(root, APPROVED, name) as AnswerPageInputs['approved'][number]),
    register: json(root, 'eval', 'registers.json') as AnswerPageInputs['register'],
  };
}

/** What the build says of its pages: where each verse of a word went, and which verses one reason speaks for. */
export function pageReport({ wordPages, excused }: Pick<ReturnType<typeof compileAnswerPages>, 'wordPages' | 'excused'>): readonly string[] {
  return [
    ...wordPages.map((page) => {
      const opposites = page.opposites ?? [];
      const similar = page.synonyms.length + opposites.length === 0 ? ''
        : opposites.length === 0
          ? `, ${page.holding - page.holdingWord} more hold a similar word (${page.synonyms.join(', ')})`
          : `, ${page.holding - page.holdingWord} more hold a similar word (${page.synonyms.join(', ')}) or an opposite one (${opposites.join(', ')})`;
      const others = Object.entries(page.notForms).map(([word, verses]) => `; set aside as another word: ${word} in ${verses} verses`).join('');
      return `word page: ${page.id}: ${page.holdingWord} verses hold the word (${page.forms.join(', ')})${similar}; ${page.shown} shown, ${page.leftOff} left off${others}`;
    }),
    ...excused.map((each) => `one reason for ${each.verses} verses: ${each.id}: ${each.by} "${each.search}"`),
  ];
}

/** Compiles the repository's pages; throws on any refusal. */
export function loadAnswerPages(options: {
  readonly ontology: CompiledOntology;
  readonly hymnRows: readonly CompiledAliasRow[];
  readonly verses: AnswerPageInputs['verses'];
  readonly root?: string;
}): readonly CompiledAliasRow[] {
  const root = options.root ?? REPO_ROOT;
  const path = join(root, 'ontology', 'aliases', ANSWERS_FILE_NAME);
  if (!existsSync(path)) return [];
  const { rows, errors, wordPages, excused } = compileAnswerPages({
    contents: readFileSync(path, 'utf8'),
    hymnKeys: new Set(options.hymnRows.map((row) => row.normalizedRaw)),
    knownConceptIds: new Set(options.ontology.concepts.map((concept) => concept.id)),
    lexicon: options.ontology.lexicon,
    verses: options.verses,
    ...readPageReferences(root),
  });
  if (errors.length > 0) throw new Error(`whole-search pages refused:\n  ${errors.join('\n  ')}`);
  for (const line of pageReport({ wordPages, excused })) process.stdout.write(`${line}\n`);
  return rows;
}
