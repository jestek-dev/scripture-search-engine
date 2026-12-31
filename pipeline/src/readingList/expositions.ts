/**
 * P02 Item 6a: the listed expositors' own words, for the readers and for the
 * check that a quoted sentence is really theirs.
 *
 * The texts are the pinned sources of `pipeline/manifests/` (fetched with
 * `npm run fetch:sources --workspace pipeline`, checksums verified there).
 * They are never committed: this file cuts them into one JSON file a chapter
 * under `pipeline/.cache/` (ignored by git). With no cache the check is
 * reported as not applicable, never as passed.
 *
 * Nothing here is read by the engine build.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { EXPOSITION_SOURCES } from '../expositionSources.js';
import { loadExposition } from '../loadExpositions.js';
import { parseVerseId } from '../verseId.js';
import { slug, type VerseRef } from './records.js';

export interface Comment {
  source: string;
  from: VerseRef;
  to: VerseRef;
  body: string;
}
const key = (r: VerseRef): number => r.chapter * 1000 + r.verse;
const dirOf = (repo: string): string => join(repo, 'pipeline', '.cache', 'reading-expositions');
/** the sources found when the cache was cut; a listed source missing from it is unread, not silent */
const stampOf = (repo: string): string => join(dirOf(repo), 'sources.json');

export function cutExpositions(repo: string, books: readonly string[]): { sources: string[]; missing: string[] } {
  const sources: string[] = [];
  const missing: string[] = [];
  const chapters = new Map<string, Comment[]>();
  for (const spec of EXPOSITION_SOURCES) {
    const loaded = loadExposition(spec, join(repo, 'pipeline', 'sources'));
    if (!loaded) {
      missing.push(spec.id);
      continue;
    }
    sources.push(spec.id);
    for (const d of loaded.documents) {
      const a = parseVerseId(d.startVerseId);
      const b = parseVerseId(d.endVerseId);
      const book = books[a.bookId - 1];
      if (book === undefined || a.bookId !== b.bookId) continue;
      const c: Comment = { source: spec.id, from: { chapter: a.chapter, verse: a.verse }, to: { chapter: b.chapter, verse: b.verse }, body: d.body };
      for (let ch = a.chapter; ch <= b.chapter; ch++) {
        const k = `${slug(book)}/${ch}`;
        chapters.set(k, [...(chapters.get(k) ?? []), c]);
      }
    }
  }
  for (const [k, comments] of chapters) {
    mkdirSync(join(dirOf(repo), k.split('/')[0]!), { recursive: true });
    writeFileSync(join(dirOf(repo), `${k}.json`), JSON.stringify(comments));
  }
  writeFileSync(stampOf(repo), JSON.stringify({ sources, missing }));
  return { sources, missing };
}

export function commentsOn(repo: string, book: string, chapter: number): Comment[] | null {
  if (!existsSync(stampOf(repo))) return null;
  const p = join(dirOf(repo), slug(book), `${chapter}.json`);
  return existsSync(p) ? (JSON.parse(readFileSync(p, 'utf8')) as Comment[]) : [];
}

/** letters and digits of every script: a reader's copy may differ in quotation marks, dashes and spacing, never in a word */
export const bare = (s: string): string =>
  s
    .normalize('NFKD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

/** a full stop after one of these is no end: "( v. 7, 8 )", "2 Tim. iv. 11", "i. e. the law", "St. Paul" */
const ABBREVIATION =
  /(?:^|[\s("'\u201C\u2018])(?:vv?|ver|vers|vs|verse|chh?|chap|cap|cf|comp|sqq?|i\. ?e|e\. ?g|viz|St|Mr|Dr|Messrs|Gen|Exod?|Lev|Num|Deut|Josh?|Judge?s?|Judg|Sam|Kgs|Kings|Chron?|Chr|Ezra|Neh|Esth?|Job|Psa?|Prov|Eccl(?:es)?|Cant|Song|Isa|Jer|Lam|Ezek?|Dan|Hos|Joel|Am(?:os)?|Obad|Jon(?:ah)?|Mic|Nah|Hab|Zeph|Hag|Zech|Mal|Matt?|Mar[ck]?|Luke?|Joh?n|Acts|Rom|Cor|Gal|Eph(?:es)?|Phil(?:ip)?|Col|Thess?|Tim|Tit|Philem|Heb(?:r)?|Ja[ms]|Pet|Rev|LXX|Vulg|Sept|Syr|Targ)\.$/i;
const ROMAN = /(?:^|[\s(])[ivxlc]+\.$/i;
const opened = (s: string): number => (s.match(/\(/g) ?? []).length - (s.match(/\)/g) ?? []).length;

/**
 * a comment as whole sentences, the way `say` prints them (these authors' sentences are long: a semicolon ends one too).
 * A piece that stops at a citation ("( v. 7") is joined to what follows: half a sentence can say the opposite of the whole.
 */
export function sentencesOf(body: string): string[] {
  const out: string[] = [];
  const pieces = body
    .trim()
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?;][)"'\u201D\u2019]?)\s+(?=["'\u201C\u2018([A-Z0-9])/)
    .flatMap((x) => /^(Introduction|Verse \d+) (?=\S)(.+)$/.exec(x)?.slice(1) ?? [x]); // Clarke's own headings
  for (const piece of pieces) {
    const last = out[out.length - 1];
    const goesOn =
      last !== undefined &&
      last.length < 3000 &&
      (ABBREVIATION.test(last) || (ROMAN.test(last) && /^\d/.test(piece)) || /^\d+(?:[-,\s\u2013\d]*)[),]/.test(piece) || (opened(last) > 0 && last.length - last.lastIndexOf('(') < 400));
    if (goesOn) out[out.length - 1] = `${last} ${piece}`;
    else out.push(piece);
  }
  return out.filter((s) => bare(s) !== '');
}

/** is the quotation a run of whole sentences of this comment? Half a sentence can say the opposite of the whole. */
export function wholeSentences(body: string, quoted: string): boolean {
  const want = bare(quoted);
  const parts = sentencesOf(body).map(bare);
  for (let i = 0; i < parts.length; i++) {
    let run = '';
    for (let j = i; j < parts.length && run.length < want.length; j++) {
      run = run === '' ? parts[j]! : `${run} ${parts[j]!}`;
      if (run === want) return true;
    }
  }
  return false;
}

/**
 * Matthew Henry prints the verses of his section (King James, each with its number) before he comments on them; so do
 * Keil and Delitzsch in Job, in their own translation, and in other books they open with the verse in quotation marks. Where
 * they stand in his text: from the first number to the end of the last verse; null when no such run is found. The last
 * verse has no number after it, so it is taken to end with the sentence that brings it to three quarters of the
 * length it has in our own text.
 */
export function printedVerses(c: Comment, lastVerseText: string): { start: number; end: number } | null {
  const quoted = /^\s*(?:[1-3] ?)?[A-Z][a-z]+ \d+:\d+(?:-\d+)?\s+(?:\d+ [a-z] ?\. ?)?[\u201C"][^\u201C\u201D"]+[\u201D"]/.exec(c.source === 'kd' ? c.body : '');
  if (quoted) return { start: 0, end: quoted[0].length };
  if (c.from.chapter !== c.to.chapter) return null;
  const numberAt = (n: number, from: number, within: number): number => {
    const m = new RegExp(`(?:^|\\s)${n}\\s+(?=["'\u201C\u2018(\\[]?\\s?[A-Z])`, 'g');
    m.lastIndex = from;
    const hit = m.exec(c.body);
    return hit && hit.index - from <= within ? hit.index : -1;
  };
  for (let start = numberAt(c.from.verse, 0, Infinity); start >= 0; start = numberAt(c.from.verse, start + 1, Infinity)) {
    if (c.source === 'kd' && start > 200) return null; // theirs stand at the head, or not at all
    let at = start;
    let missed = 0;
    for (let v = c.from.verse + 1; v <= c.to.verse; v++) {
      const next = numberAt(v, at + 1, 900 * (missed + 1));
      if (next < 0) missed++;
      else {
        at = next;
        missed = 0;
      }
    }
    if (missed > 0) continue;
    const want = bare(lastVerseText).split(' ').length * 0.75;
    let end = at;
    let words = 0;
    for (const s of c.body.slice(at).split(/(?<=[.!?;:]["'\u201D\u2019]?\s)/)) {
      end += s.length;
      words += bare(s).split(' ').length;
      if (words >= want && /[.!?]["'\u201D\u2019]?\s*$/.test(s)) break;
    }
    return { start, end };
  }
  return null;
}

/**
 * Is the sentence mostly the Bible's own words? A second test beside `printedVerses`, for the verses these authors
 * quote as they go: compared word by word with each verse commented on, in our own text, so the share is a sign and
 * not a proof.
 */
export function mostlyScripture(sentence: string, verses: readonly string[]): boolean {
  const words = bare(sentence).split(' ').filter((w) => !/^\d+$/.test(w));
  return verses.some((v) => {
    const have = new Set(bare(v).split(' '));
    return words.length > 0 && words.filter((w) => have.has(w)).length / words.length >= 0.7;
  });
}

const PRINTS_VERSES: ReadonlySet<string> = new Set(['mhc', 'kd']);

/** a comment without the verses its author prints first: what he himself says, in whole sentences */
export function ownSentences(c: Comment, verses: readonly string[]): string[] {
  const p = PRINTS_VERSES.has(c.source) ? printedVerses(c, verses[verses.length - 1] ?? '') : null;
  return p ? [...sentencesOf(c.body.slice(0, p.start)), ...sentencesOf(c.body.slice(p.end))] : sentencesOf(c.body);
}
/** is the quotation the Bible's, printed or quoted, and not the author's? */
export function isScripture(c: Comment, quoted: string, verses: readonly string[]): boolean {
  if (mostlyScripture(quoted, verses)) return true;
  if (c.source === 'kd' && /^[\u201C"][^\u201C\u201D"]*[\u201D"]\W*$/.test(quoted.trim())) return true; // their own rendering of the verse, in quotation marks
  const p = PRINTS_VERSES.has(c.source) ? printedVerses(c, verses[verses.length - 1] ?? '') : null;
  return p !== null && sentencesOf(c.body.slice(p.start, p.end)).some((s) => bare(s).length > 12 && (bare(quoted).includes(bare(s)) || bare(s).includes(bare(quoted))));
}

/** this expositor's comments that take in this verse */
export const commentAt = (repo: string, id: string, book: string, at: VerseRef): Comment[] =>
  (commentsOn(repo, book, at.chapter) ?? []).filter((c) => c.source === id && key(c.from) <= key(at) && key(at) <= key(c.to));

/** the listed sources whose texts were not found when the cache was cut; null when there is no cache */
export const missingSources = (repo: string): string[] | null => (existsSync(stampOf(repo)) ? (JSON.parse(readFileSync(stampOf(repo), 'utf8')) as { missing: string[] }).missing : null);

/** null when the texts have not been fetched and cut: the check then cannot run */
export function expositionCheck(repo: string): ((sourceId: string, book: string, at: VerseRef, sentence: string) => boolean) | null {
  if (!existsSync(stampOf(repo))) return null;
  return (id, book, at, sentence) =>
    commentAt(repo, id, book, at).some((c) => wholeSentences(c.body, sentence));
}
