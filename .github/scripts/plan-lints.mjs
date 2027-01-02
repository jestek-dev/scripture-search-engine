/**
 * Register lint: the harm register (eval/registers.json) cannot be weakened
 * unseen. Gate G13 proves the database shows what the register says; this
 * proves what the register says is what was reviewed.
 *
 * It holds five files to each other and to the base commit:
 *   eval/registers.json                      what must be shown, and never shown
 *   ontology/aliases/answers.yaml            what the build puts in the database
 *   docs/rulings/harm-register.yaml          why, and who read it
 *   ontology/aliases/approved/, anchors-base.json, docs/research/torrey-topical/
 *                                            frozen inputs: no change at all
 *
 * Fail-closed: an unreadable file, or a base commit that cannot be resolved,
 * is a failure. Only "the file is absent from a commit that does resolve"
 * reads as empty.
 *
 *   node .github/scripts/plan-lints.mjs [--base <ref>]
 *
 * Without --base the base follows the CI event: the merge-base with the target
 * branch on a pull request, the replaced commit on a push (so a push of
 * several commits is judged as a whole), the merge-base with origin/main on a
 * manual run. Needs `npm ci` and the engine build: search keys are compared
 * with the engine's own normalizedPhrase, never a copy of it.
 */

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

import { parse as parseYaml } from 'yaml';

export const REGISTER_PATH = 'eval/registers.json';
export const ANSWERS_PATH = 'ontology/aliases/answers.yaml';
export const RECORDS_PATH = 'docs/rulings/harm-register.yaml';
export const APPROVED_DIRECTORY = 'ontology/aliases/approved';
/** What the build is told about the approved pages that their files do not say: among it, the themes a page's chosen passages name. */
export const DECLARATIONS_PATH = 'docs/rulings/crisis-page-declarations.yaml';
/** Which bytes of the declarations a second reader read, and where the reading is filed. */
export const DECLARATIONS_READING_PATH = 'docs/rulings/crisis-page-declarations.reading.json';
export const ANCHORS_PATH = 'ontology/aliases/anchors-base.json';
/** What every registered page returns, row by row; gate G13 compares each run with it. */
export const SNAPSHOT_PATH = 'eval/baselines/pages.snapshot.json';
export const FROZEN_PATHS = [
  ANCHORS_PATH,
  APPROVED_DIRECTORY,
  'docs/research/torrey-topical',
];
/** Entry fields whose change needs a line in `changes` that names them. */
const GUARDED_FIELDS = [
  'mode', 'families', 'queries', 'passages', 'barred', 'stay', 'follows', 'negatives', 'conditions',
  'pageQuestion',
];

const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
const isText = (value) => typeof value === 'string' && value.trim().length > 0;
const list = (value) => (Array.isArray(value) ? value : []);
const same = (left, right) => JSON.stringify(left ?? null) === JSON.stringify(right ?? null);
const canonical = (value) => {
  if (Array.isArray(value)) return value.map(canonical);
  if (!isRecord(value)) return value;
  return Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonical(value[key])]));
};
/** A register is only a register with all four lists; anything else must not read as an empty one. */
const isRegister = (value) => isRecord(value)
  && ['families', 'harm', 'retired', 'changes'].every((field) => Array.isArray(value[field]) && value[field].every(isRecord));
/** "Hebrews 6:4-6" and "Matthew 5:43-6:1" as a book and a span of chapter*1000+verse; null when it is not one. */
export function parseSpan(ref) {
  const match = /^(.+?) (\d+):(\d+)(?:-(?:(\d+):)?(\d+))?$/.exec(typeof ref === 'string' ? ref : '');
  if (match === null) return null;
  const start = Number(match[2]) * 1000 + Number(match[3]);
  const end = match[5] === undefined ? start : Number(match[4] ?? match[2]) * 1000 + Number(match[5]);
  return end < start ? null : { book: match[1], start, end };
}
/** The gate judges conditions by verse overlap, so this does too. */
const overlap = (left, right) => {
  const [a, b] = [parseSpan(left), parseSpan(right)];
  return a !== null && b !== null && a.book === b.book && a.start <= b.end && b.start <= a.end;
};
const familyId = (name) => name.replace(/ \(new family\)$/, '');

/**
 * The decision core, free of I/O.
 *
 * @param input.register / baseRegister  parsed registers (base null when absent there)
 * @param input.answers / records        parsed YAML (null when the file is absent)
 * @param input.frozen / baseFrozen      Map of path to Buffer for every frozen file
 * @param input.normalize                the engine's normalizedPhrase
 * @param input.snapshot / baseSnapshot  parsed page snapshots (null when the file is absent). Left
 *                                       out together, the snapshot is not compared.
 * @param input.declarations             {parsed, sha256, reading, reviewExists, reviewText} of the declarations
 *                                       (parsed and sha256 null when the file is absent; reading the
 *                                       parsed reading record, null when absent). Left out, the themes
 *                                       of approved pages are not compared with them.
 * @returns failure messages; empty means pass
 */
export function lintRegister({ register, baseRegister, answers, records, frozen, baseFrozen, normalize, snapshot, baseSnapshot, declarations }) {
  const failures = [];
  const bad = (message) => failures.push(message);

  if (!isRegister(register)) return [`${REGISTER_PATH} must hold families, harm, retired and changes, each a list of objects`];
  // A broken base would compare as empty and let anything through.
  if (baseRegister !== null && !isRegister(baseRegister)) {
    return [`${REGISTER_PATH} at the base commit is not a register; compare with the last commit where it was (--base)`];
  }
  const entries = register.harm;

  // --- one id, one key -------------------------------------------------------
  const ids = new Set();
  const keyOwner = new Map();
  for (const entry of entries) {
    if (!isText(entry.id)) { bad('an entry has no id'); continue; }
    if (ids.has(entry.id)) bad(`entry id "${entry.id}" is used twice`);
    ids.add(entry.id);
    for (const query of list(entry.queries)) {
      if (!isText(query) || normalize(query).length === 0) { bad(`"${entry.id}": a query normalizes to nothing`); continue; }
      const key = normalize(query);
      if (keyOwner.has(key)) bad(`"${entry.id}": query "${query}" has the same key as one of "${keyOwner.get(key)}"`);
      else keyOwner.set(key, entry.id);
    }
  }
  for (const entry of entries) {
    for (const query of list(entry.queries).filter(isText)) {
      for (const form of typographicForms(query)) {
        if (normalize(form) !== normalize(query) && !keyOwner.has(normalize(form))) {
          bad(`"${entry.id}": typed as ${JSON.stringify(form)}, "${query}" misses its key; register that form too`);
        }
      }
    }
  }

  // --- the families are the approved ones ------------------------------------
  const approved = approvedInputs(frozen, normalize, bad);
  // The themes a page's chosen passages name are not in its approved file: the declarations give
  // them, and are held to the bytes a second reader read. Changed after the reading, they are
  // read again before anything rests on them.
  approved.declared = null;
  if (declarations !== undefined) {
    const { parsed, sha256, reading, reviewExists } = declarations;
    if (!isRecord(parsed) || !isRecord(parsed.pages)) {
      if ([...approved.pages.values()].length > 0) bad(`${DECLARATIONS_PATH} is missing or declares no pages, and approved pages take their themes from it`);
    } else if (!isRecord(reading) || !isText(reading.sha256) || !isText(reading.reader) || !isText(reading.review)) {
      bad(`${DECLARATIONS_READING_PATH} must say which declarations were read, by whom and where the reading is filed: {sha256, reader, review}`);
    } else if (reading.sha256 !== sha256) {
      bad(`${DECLARATIONS_PATH} is not the file its reading record names (it is ${sha256}); a second reader reads the changed declarations, and ${DECLARATIONS_READING_PATH} is renewed with that reading`);
    } else if (reviewExists !== true) {
      bad(`${DECLARATIONS_READING_PATH} names the reading ${reading.review}, which is not in the repository`);
    } else if (!reading.review.endsWith('.md') || reading.review === DECLARATIONS_READING_PATH || reading.review === DECLARATIONS_PATH) {
      // The record holds the digest itself, and so would any file that copies it: a reading is a
      // written review, filed apart from the record and from what it read (B2-C9).
      bad(`${DECLARATIONS_READING_PATH} names the reading ${reading.review}, which is not a written reading (a .md file, apart from the record and the declarations)`);
    } else if (!isText(declarations.reviewText) || !declarations.reviewText.includes(sha256)) {
      // The digest says which bytes are meant; the reading must say it read those bytes (B2-C7).
      bad(`${DECLARATIONS_READING_PATH} names the reading ${reading.review}, which does not name the declarations it read by their sha256 (${sha256})`);
    } else {
      let anchors = [];
      try { anchors = list(JSON.parse(frozen.get(ANCHORS_PATH)?.toString('utf8') ?? '[]')).filter(isRecord); } catch { bad(`${ANCHORS_PATH} is not JSON`); }
      approved.declared = { pages: parsed.pages, anchors };
    }
  }
  const familyLists = new Map();
  for (const family of register.families) {
    if (!isText(family.id)) { bad('a family has no id'); continue; }
    if (familyLists.has(family.id)) bad(`family "${family.id}" is defined twice`);
    familyLists.set(family.id, list(family.barred));
  }
  for (const [id, barred] of approved.families) {
    const listed = familyLists.get(id);
    if (listed === undefined) { bad(`family "${id}" of the approved guard table is missing from the register`); continue; }
    for (const ref of barred) if (!listed.includes(ref)) bad(`family "${id}" no longer bars ${ref}, which was approved`);
  }
  for (const [id, barred] of familyLists) {
    for (const ref of barred) {
      if (!approved.families.get(id)?.has(ref)) bad(`family "${id}" bars ${ref}, which no approved file holds`);
    }
  }

  // --- each entry against itself, its answer rows and its record -------------
  const answerEntries = list(answers?.answers).filter(isRecord);
  if (answers !== null && (!isRecord(answers) || !Array.isArray(answers.answers) || answerEntries.length !== answers.answers.length)) {
    bad(`${ANSWERS_PATH} must hold a list of answers`);
  }
  const answerByKey = new Map();
  for (const answer of answerEntries) {
    for (const key of list(answer.keys).filter(isText)) {
      if (answerByKey.has(normalize(key))) bad(`${ANSWERS_PATH}: key "${key}" appears twice`);
      answerByKey.set(normalize(key), answer);
      if (!keyOwner.has(normalize(key))) bad(`${ANSWERS_PATH}: key "${key}" of "${answer.id}" has no register entry`);
    }
  }
  const recordList = list(records?.entries).filter(isRecord);
  if (records !== null && (!isRecord(records) || !Array.isArray(records.entries))) bad(`${RECORDS_PATH} must hold a list of entries`);

  for (const entry of entries) {
    const where = `"${entry.id}"`;
    const passages = list(entry.passages);
    for (const family of list(entry.families)) {
      if (!familyLists.has(family)) bad(`${where}: family "${family}" is not in families`);
    }
    for (const kept of list(entry.stay)) if (!isRecord(kept) || !isText(kept.why)) bad(`${where}: a stay line gives no reason`);
    for (const barred of list(entry.barred)) if (!isRecord(barred) || !isText(barred.why)) bad(`${where}: a barred line gives no reason`);
    for (const condition of list(entry.conditions)) {
      const position = (ref) => passages.findIndex((passage) => overlap(passage, ref)) + 1;
      if (Array.isArray(condition?.mustInclude) && condition.mustInclude.length > 0 && Number.isInteger(condition.withinTop)) {
        for (const ref of condition.mustInclude) {
          if (position(ref) === 0 || position(ref) > condition.withinTop) bad(`${where}: ${ref} is not in its own first ${condition.withinTop} passages`);
        }
      } else if (Array.isArray(condition?.refs) && condition.refs.length > 0 && Number.isInteger(condition.notInFirst)) {
        for (const ref of condition.refs) {
          // A reference it cannot match (a typing slip, a whole chapter) would hold for ever.
          if (position(ref) === 0 && !list(entry.follows).some((follow) => overlap(follow, ref))) {
            bad(`${where}: a condition names ${ref}, which matches no passage or follower of the entry`);
          }
          if (position(ref) > 0 && position(ref) <= condition.notInFirst) bad(`${where}: ${ref} is in its own first ${condition.notInFirst} passages`);
        }
      } else bad(`${where}: a condition has neither checkable form`);
    }

    const seenAnswers = new Set();
    for (const query of list(entry.queries).filter(isText)) {
      const answer = answerByKey.get(normalize(query));
      if (answer === undefined) { bad(`${where}: "${query}" has no answer row in ${ANSWERS_PATH}`); continue; }
      if (seenAnswers.has(answer)) continue;
      seenAnswers.add(answer);
      if (!same(list(answer.passages).map((passage) => passage?.range), passages)) {
        bad(`${where}: its passages differ from those of answer "${answer.id}", or stand in another order`);
      }
      if (answer.mode !== entry.mode) bad(`${where}: its mode differs from answer "${answer.id}"`);
      if (!same(list(answer.follow).map(followRange), list(entry.follows))) bad(`${where}: its follows differ from the follow list of answer "${answer.id}"`);
    }

    const own = recordList.filter((record) => record.id === entry.id);
    if (own.length !== 1) bad(`${where}: ${RECORDS_PATH} holds ${own.length} records for it, expected 1`);
    else checkRecord(entry, [...seenAnswers], own[0], approved, normalize, (message) => bad(`${where}: its record ${message}`));
  }
  for (const record of recordList) {
    if (!ids.has(record.id)) bad(`${RECORDS_PATH}: "${record.id}" is no register entry`);
  }

  // --- every approved page that stands is here, once, with every search it owns ---
  for (const [name, { page, owns }] of approved.live) {
    const claiming = recordList.filter((record) => isRecord(record.approved) && `${record.approved.date} ${record.approved.page}` === name);
    if (claiming.length !== 1) { bad(`approved page ${page.id} (${name}) is claimed by ${claiming.length} records, expected 1`); continue; }
    const entry = entries.find((each) => each.id === claiming[0].id);
    const held = new Set(list(entry?.queries).filter(isText).map(normalize));
    for (const search of owns) if (!held.has(search)) bad(`approved page ${page.id} (${name}) owns "${search}", which "${claiming[0].id}" does not answer`);
  }

  // --- against the base commit -----------------------------------------------
  for (const [path, content] of baseFrozen) {
    const current = frozen.get(path);
    if (current === undefined) bad(`frozen input ${path} is gone`);
    else if (!current.equals(content)) bad(`frozen input ${path} changed`);
  }
  if (baseRegister !== null) compareWithBase(register, baseRegister, normalize, bad, { snapshot, baseSnapshot });
  // With no register at the base the snapshot there, if any, has nothing to be compared through.
  else if (isRecord(baseSnapshot) && !isRecord(snapshot)) bad(`${SNAPSHOT_PATH} is at the base commit and is now missing or is not a page snapshot`);
  return failures;
}

/** How a phone or a word processor writes the same search. */
export function typographicForms(query) {
  return [
    query.replaceAll("'", '\u2019'),
    query.replaceAll("'", '\u2018'),
    query.replace(/"([^"]*)"/g, '\u201c$1\u201d'),
    `\u201c${query}\u201d`,
    query.replaceAll('\u2019', "'"),
  ].filter((form) => form !== query);
}

/** Every guard family and page any frozen approved file holds. */
function approvedInputs(frozen, normalize, bad) {
  const families = new Map();
  const pages = new Map();
  const searches = new Map();
  /** The newest `stay` table any approved file carries, whole; null while none does. */
  let stay = null;
  /** The names of the pages a later page replaced. */
  const replaced = new Set();
  const add = (id, refs) => families.set(id, new Set([...(families.get(id) ?? []), ...refs]));
  for (const [path, content] of frozen) {
    if (!path.startsWith(`${APPROVED_DIRECTORY}/`)) continue;
    let parsed;
    try { parsed = JSON.parse(content.toString('utf8')); } catch { bad(`${path} is not JSON`); continue; }
    for (const family of list(parsed.families)) add(family.id, list(family.barred));
    for (const addition of list(parsed.guardAdditions)) add(familyId(addition.family), list(addition.passages));
    // A table that cannot be read is not "no table": every stay line of every page rests on it.
    if (parsed.stay !== undefined && !Array.isArray(parsed.stay)) bad(`${path}: its stay table is not a list`);
    if (Array.isArray(parsed.stay)) {
      stay = parsed.stay.filter(isRecord);
      if (stay.length !== parsed.stay.length || !stay.every((line) => isText(line.page) && isText(line.ref) && isText(line.why))) bad(`${path}: a line of its stay table lacks its page, its reference or its reason`);
    }
    for (const page of list(parsed.pages)) {
      if (!isText(parsed.approved)) bad(`${path} has no approval date`);
      if (list(page.families).length === 0) bad(`${path}: page ${page.id} falls under no guard family`);
      // A later file must never quietly stand in for a page already approved.
      const name = `${parsed.approved} ${page.id}`;
      if (pages.has(name)) bad(`${path}: page ${page.id} approved ${parsed.approved} is already defined by ${pages.get(name).path}`);
      else pages.set(name, { page, name, sha256: createHash('sha256').update(content).digest('hex'), path });
      // A page approved again gives up every search of the one it replaces; what it no longer lists is free for another page.
      for (const [search, owner] of [...searches]) if (owner.name === page.supersedes) searches.delete(search);
      if (isText(page.supersedes)) replaced.add(page.supersedes);
      for (const search of list(page.searches).filter(isText)) {
        const owner = searches.get(normalize(search));
        // A page approved later may take a search over, but only by naming the page it replaces.
        if (owner !== undefined) bad(`${path}: "${search}" of page ${page.id} is already answered by page ${owner.page.id} (${owner.path})`);
        else searches.set(normalize(search), { page, name, path });
      }
    }
  }
  // The pages that stand: each with the searches it still owns.
  const live = new Map([...pages].filter(([name]) => !replaced.has(name)).map(([name, found]) => [name, { ...found, owns: [] }]));
  for (const [search, owner] of searches) live.get(owner.name)?.owns.push(search);
  return { families, pages, searches, stay, live };
}

/** A follower is written as its reference, or as {range, theme}. */
const followRange = (follow) => (isRecord(follow) ? follow.range : follow);
const followTheme = (follow) => (isRecord(follow) ? follow.theme ?? null : null);
const followThemeRange = (follow) => (isRecord(follow) ? follow.themeRange ?? null : null);
/** A chosen passage of an approved page is written as its reference, or as {range, theme, sameSubject}. */
const passageRange = (passage) => (isRecord(passage) ? passage.range : passage);

function checkRecord(entry, answers, record, approved, normalize, bad) {
  const readers = list(record.readers);
  if (readers.length < 2 || !readers.every(isText)) bad('does not name two readers');
  else if (new Set(readers.map((reader) => reader.trim().toLowerCase())).size !== readers.length) bad('names the same reader twice');

  const oneWord = list(entry.queries).filter((query) => isText(query) && !normalize(query).includes(' '));
  if (oneWord.length > 0 && !isText(record.collisions) && list(record.collisions).length === 0) {
    bad('does not say which words share its one-word key (collisions)');
  }
  if (isText(entry.pageQuestion) && !isText(record.pageAnswer)) bad('does not answer its pageQuestion (pageAnswer)');

  // Every declaration that switched an importer rule off, with its reason and the reader who checked it.
  const declared = list(record.declarations);
  for (const answer of answers) {
    for (const kind of ['replacesTheme', 'quotes', 'notAQuotation', 'asWord', 'asSentence']) {
      for (const key of Object.keys(isRecord(answer[kind]) ? answer[kind] : {})) {
        if (!declared.some((line) => line?.key === key && line.kind === kind && isText(line.reason) && isText(line.reader))) {
          bad(`has no reason and reader for the ${kind} declaration of "${key}"`);
        }
      }
    }
  }

  // A result names a theme only when both readers said its subject is the search's (6.2c rule 3).
  for (const answer of answers) {
    for (const passage of [...list(answer.passages), ...list(answer.follow)].filter(isRecord)) {
      const themes = [passage.theme, passage.sameSubject === true ? passage.warrant?.anchor?.concept : undefined].filter(isText);
      for (const concept of new Set(themes)) {
        const confirmed = list(record.themes).some((line) => line?.range === passage.range && line.concept === concept
          && new Set(list(line.readers).filter((reader) => readers.includes(reader))).size >= 2);
        if (!confirmed) bad(`does not show two of its readers confirming theme "${concept}" for ${passage.range} (themes)`);
      }
    }
  }

  // And a theme both readers confirmed stays named, or a result loses its stated reason with nothing red.
  for (const line of list(record.themes)) {
    const named = answers.every((answer) => [...list(answer.passages), ...list(answer.follow)].filter(isRecord).some((passage) =>
      passage.range === line?.range
      && [passage.theme, passage.sameSubject === true ? passage.warrant?.anchor?.concept : undefined].includes(line.concept)));
    if (!named) bad(`confirms theme "${line?.concept}" for ${line?.range}, which its answer no longer names`);
  }

  // A search with an approved page is answered by that page or by nothing: it
  // cannot be registered as one of our own.
  for (const query of list(entry.queries).filter(isText)) {
    const owner = approved.searches.get(normalize(query));
    if (owner !== undefined && `${record.approved?.date} ${record.approved?.page}` !== owner.name) {
      bad(`does not claim page ${owner.page.id}, which is approved for "${query}"`);
    }
  }
  // The maintainer sees a word's page whole, what it leaves off included, before anyone else does.
  if (entry.mode === 'lead' && record.approved === undefined) bad('is a word\'s page ("lead"), which must claim a page the maintainer approved');
  if (record.approved !== undefined) {
    const { date, page, sha256 } = isRecord(record.approved) ? record.approved : {};
    const found = approved.pages.get(`${date} ${page}`);
    if (!isText(date) || !isText(page) || !isText(sha256)) bad('must give its approval as {date, page, sha256}');
    else if (found === undefined) bad(`claims page ${page} approved ${date}, which no approved file holds`);
    else {
      if (sha256 !== found.sha256) bad(`gives a sha256 that is not the approved file's (${found.sha256})`);
      if (!same(list(found.page.passages).map(passageRange), entry.passages)) bad(`claims page ${page}, but its passages are not that page's`);
      // A barred verse stays only where the newest approved stay table says so, for the reason it gives.
      if (approved.stay !== null) {
        const allowed = approved.stay.filter((line) => line.page === found.page.id).map(({ ref, why }) => ({ ref, why }));
        const kept = list(entry.stay).map((line) => ({ ref: line?.ref, why: line?.why }));
        if (!same(kept, allowed)) bad(`claims page ${page}, but its stay lines are not the ${allowed.length} the approved stay table gives that page`);
      } else if (list(entry.stay).length > 0) {
        // No table is not "no rule": a barred verse stays on an approved page only by an approved line.
        bad(`claims page ${page} and keeps ${list(entry.stay).length} barred verse(s) on it, but no approved file carries a stay table`);
      }
      // The theme a chosen passage names: the first theme the declarations give the page that holds
      // exactly that passage at the base, as the importer takes it. Both ways: a theme dropped, a
      // theme changed and a theme added are each a result whose stated reason is not the one read.
      if (approved.declared !== null && list(found.page.passages).every((chosen) => !isRecord(chosen))) {
        const own = approved.declared.pages[found.page.id];
        if (!isRecord(own)) bad(`claims page ${page}, which ${DECLARATIONS_PATH} does not declare`);
        else {
          const themeOf = (range) => list(own.themes).find((concept) =>
            approved.declared.anchors.some((anchor) => anchor.concept === concept && anchor.range === range)) ?? null;
          for (const answer of answers) {
            for (const [index, range] of list(found.page.passages).entries()) {
              const written = list(answer.passages)[index];
              const named = (isRecord(written) ? written.theme : undefined) ?? null;
              if (named !== themeOf(range)) {
                bad(`claims page ${page}, but ${range} ${named === null ? 'names no theme' : `names theme "${named}"`} where the declarations as read give ${themeOf(range) === null ? 'none' : `"${themeOf(range)}"`}`);
              }
              // Nothing else may credit the passage: a same-subject mark and an anchor warrant name a
              // theme by another route, and a maintainer warrant that is not this page's approval
              // says he approved what he did not (B2-C6).
              if (isRecord(written)) {
                if (written.sameSubject !== undefined) bad(`claims page ${page}, but ${range} carries a same-subject mark, which no approved page states`);
                if (!same(written.warrant, { maintainer: { approved: date, page } })) bad(`claims page ${page}, but the warrant of ${range} is not that page's approval and nothing else`);
              }
            }
          }
        }
      }
      if (entry.mode !== (found.page.mode ?? 'only')) bad(`claims page ${page}, but its mode is not that page's`);
      if (!same(list(entry.follows), list(found.page.follows).map(followRange))) bad(`claims page ${page}, but its follows are not the ones approved with it`);
      // What a word's page leaves off is approved with it, and so is how its verses were found.
      for (const answer of answers) {
        if (!same(list(answer.follow).map(followTheme), list(found.page.follows).map(followTheme))) bad(`claims page ${page}, but a follower names another theme than the one approved with it`);
        if (!same(list(answer.follow).map(followThemeRange), list(found.page.follows).map(followThemeRange))) bad(`claims page ${page}, but a follower names another passage of its theme than the one approved with it`);
        if (!same(list(answer.oppositeWords), list(found.page.oppositeWords))) bad(`claims page ${page}, but its oppositeWords are not the ones approved with it`);
        // Where the approved page itself says which theme a chosen passage names, the answer says the same.
        for (const [index, chosen] of list(found.page.passages).entries()) {
          if (!isRecord(chosen)) continue;
          const written = list(answer.passages)[index];
          if ((written?.theme ?? null) !== (chosen.theme ?? null)) bad(`claims page ${page}, but ${chosen.range} does not name the theme approved with it`);
          if ((written?.sameSubject === true) !== (chosen.sameSubject === true)) bad(`claims page ${page}, but ${chosen.range} does not carry the same-subject mark approved with it`);
        }
        if (!same(list(answer.wordForms), list(found.page.wordForms))) bad(`claims page ${page}, but its wordForms are not the ones approved with it`);
        if (!same(list(answer.synonyms), list(found.page.synonyms))) bad(`claims page ${page}, but its synonyms are not the ones approved with it`);
        if (!same(answer.notForms ?? {}, found.page.notForms ?? {})) bad(`claims page ${page}, but its notForms are not the ones approved with it`);
        if (!same(answer.leftOff ?? {}, found.page.leftOff ?? {})) bad(`claims page ${page}, but what it leaves off is not what was approved`);
      }
      if (!same([...list(entry.families)].sort(), [...list(found.page.families)].sort())) bad(`claims page ${page}, but its families are not that page's`);
      const searches = new Set(list(found.page.searches).map(normalize));
      for (const query of list(entry.queries)) {
        if (!searches.has(normalize(query))) bad(`claims page ${page}, which was not approved for "${query}"`);
      }
    }
    return;
  }
  const measured = record.measured;
  if (!isRecord(measured) || !isText(measured.database) || !['a', 'b'].includes(measured.part) || !isText(measured.verse)
      || !Number.isInteger(measured.position) || measured.position < 1 || measured.position > 25) {
    bad('has no measured harm {database, part: a or b, verse, position}');
  } else if (measured.part === 'b' && measured.position > 5) bad('claims part (b) for a verse below the first five');
  if (!isText(record.removes) && (list(record.removes).length === 0 || !record.removes.every(isText))) {
    bad('does not say what right results the page removes (or "none")');
  }
  for (const field of ['subject', 'page']) if (!isText(record[field])) bad(`lacks ${field}`);
  const read = list(record.passages);
  for (const [index, ref] of list(entry.passages).entries()) {
    const line = read[index];
    if (!isRecord(line) || line.range !== ref) { bad(`does not cover ${ref} at position ${index + 1}`); continue; }
    for (const field of ['warrant', 'point', 'speaker', 'kind', 'extent']) {
      if (!isText(line[field])) bad(`lacks ${field} for ${ref}`);
    }
  }
  if (read.length !== list(entry.passages).length) bad('covers a passage the entry does not show');
}

function compareWithBase(register, base, normalize, bad, { snapshot, baseSnapshot } = {}) {
  const line = (value) => JSON.stringify(canonical(value));
  for (const history of ['retired', 'changes']) {
    const now = list(register[history]).map(line);
    for (const old of list(base[history]).map(line)) {
      if (!now.includes(old)) bad(`${history} is append only: a line of the base commit is gone or edited (${old})`);
    }
  }
  const added = (history) => {
    const old = new Set(list(base[history]).map(line));
    return list(register[history]).filter((value) => isRecord(value) && !old.has(line(value)));
  };
  const newRetired = added('retired');
  const newChanges = added('changes');
  for (const value of [...newRetired, ...newChanges]) if (!isText(value.reason)) bad(`a retired or changes line gives no reason (${line(value)})`);
  const explained = (id, field) => newChanges.some((value) =>
    value.id === id && isText(value.reason) && list(value.what).includes(field));

  const entries = new Map(register.harm.map((entry) => [entry.id, entry]));
  const owners = new Map(register.harm.flatMap((entry) =>
    list(entry.queries).filter(isText).map((query) => [normalize(query), entry])));
  const keys = new Set([...entries.values()].flatMap((entry) => list(entry.queries).filter(isText).map(normalize)));
  for (const old of list(base.harm)) {
    const now = entries.get(old.id);
    const retiredEntry = newRetired.some((value) => value.id === old.id && isText(value.reason));
    if (now === undefined && !retiredEntry) bad(`entry "${old.id}" is gone and not retired in this change`);
    for (const query of list(old.queries)) {
      if (keys.has(normalize(query)) || (now === undefined && retiredEntry)) continue;
      if (!newRetired.some((value) => isText(value.query) && normalize(value.query) === normalize(query) && isText(value.reason))) {
        bad(`query "${query}" of "${old.id}" is gone and not retired in this change`);
      }
    }
    // A search that moved to another entry keeps its guards, or the new entry
    // says what changed: a rename must not be a way to drop them.
    const movedTo = new Set(list(old.queries).map((query) => owners.get(normalize(query)))
      .filter((owner) => owner !== undefined && owner.id !== old.id));
    for (const owner of movedTo) {
      for (const field of GUARDED_FIELDS) {
        if (field !== 'queries' && !same(canonical(owner[field]), canonical(old[field])) && !explained(owner.id, field)) {
          bad(`"${owner.id}" took a search of "${old.id}" with another ${field}, without a new changes line {id: "${owner.id}", what: ["${field}"], reason}`);
        }
      }
    }
    if (now === undefined) continue;
    for (const field of GUARDED_FIELDS) {
      if (!same(canonical(now[field]), canonical(old[field])) && !explained(old.id, field)) {
        bad(`"${old.id}": ${field} changed without a new changes line {id, what: ["${field}"], reason}`);
      }
    }
  }
  // What a page returns is part of the page. A label may change with no field
  // of the register changing, so the snapshot's own rows are compared: the
  // first snapshot passes as the first register does, a deleted one fails, and
  // a page whose rows differ needs a new changes line naming it.
  if (isRecord(baseSnapshot)) {
    if (!isRecord(snapshot) || !isRecord(snapshot.pages)) {
      bad(`${SNAPSHOT_PATH} is at the base commit and is now missing or is not a page snapshot`);
    } else {
      const before = isRecord(baseSnapshot.pages) ? baseSnapshot.pages : {};
      const baseEntries = new Set(list(base.harm).map((entry) => entry.id));
      for (const id of new Set([...Object.keys(before), ...Object.keys(snapshot.pages)])) {
        if (same(before[id], snapshot.pages[id])) continue;
        // A page new in this change has no earlier rows to differ from.
        if (before[id] === undefined && !baseEntries.has(id)) continue;
        // The line says that the page itself changed, as `explained` asks for every other field. A
        // retired line answers only for a page that is gone: one that still stands was not retired.
        const named = explained(id, 'page')
          || (!entries.has(id) && newRetired.some((value) => value.id === id && isText(value.reason)));
        if (!named) {
          bad(`page "${id}": its rows in ${SNAPSHOT_PATH} differ from the base commit without a new changes line {id: "${id}", what: ["page"], reason}`);
        }
      }
    }
  }
  const families = new Map(list(register.families).map((family) => [family.id, family]));
  for (const old of list(base.families)) {
    if (!same(families.get(old.id)?.barred, old.barred) && !explained(old.id, 'barred')) {
      bad(`family "${old.id}": barred changed without a new changes line {id, what: ["barred"], reason}`);
    }
  }
}

// --- I/O ----------------------------------------------------------------------

function git(root, args, encoding) {
  return execFileSync('git', args, { cwd: root, encoding, maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
}

/** Resolves the base commit, or throws: an unknown base is a failure, never an empty one. */
export function resolveBase(root, { base, eventName, baseRef, before }) {
  const commit = (ref) => {
    if (!isText(ref) || /^0+$/.test(ref)) throw new Error(`the base commit is unknown (${JSON.stringify(ref ?? null)})`);
    try {
      return git(root, ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`], 'utf8').trim();
    } catch {
      throw new Error(`the base commit ${ref} does not resolve in this checkout`);
    }
  };
  const mergeBase = (ref) => {
    const target = commit(ref);
    try {
      return git(root, ['merge-base', target, 'HEAD'], 'utf8').trim();
    } catch {
      throw new Error(`HEAD and ${ref} share no commit`);
    }
  };
  if (base !== undefined) return commit(base);
  if (eventName === 'pull_request') return mergeBase(isText(baseRef) ? `origin/${baseRef}` : undefined);
  if (eventName === 'push') return commit(before);
  return mergeBase('origin/main');
}

/** null only when the commit resolves and does not hold the file. */
function fileAt(root, commit, path) {
  const listed = git(root, ['ls-tree', '-z', '--name-only', commit, '--', path], 'utf8');
  return listed.length === 0 ? null : git(root, ['show', `${commit}:${path}`]);
}

export function lintRepository(root, commit, normalize) {
  const text = (path) => (existsSync(join(root, path)) ? readFileSync(join(root, path), 'utf8') : null);
  const register = text(REGISTER_PATH);
  if (register === null) return [`${REGISTER_PATH} is missing`];
  const yaml = (path) => { const content = text(path); return content === null ? null : parseYaml(content); };
  const frozen = new Map();
  const walk = (path) => {
    const absolute = join(root, path);
    if (!existsSync(absolute)) return;
    let names;
    try { names = readdirSync(absolute); } catch { frozen.set(relative(root, absolute).split(sep).join('/'), readFileSync(absolute)); return; }
    for (const name of names) walk(join(path, name));
  };
  FROZEN_PATHS.forEach(walk);
  const baseFrozen = new Map();
  for (const path of FROZEN_PATHS) {
    for (const name of git(root, ['ls-tree', '-r', '-z', '--name-only', commit, '--', path], 'utf8').split('\0').filter(Boolean)) {
      baseFrozen.set(name, git(root, ['show', `${commit}:${name}`]));
    }
  }
  const baseRegister = fileAt(root, commit, REGISTER_PATH);
  const declarationsText = text(DECLARATIONS_PATH);
  const readingText = text(DECLARATIONS_READING_PATH);
  let declared = null;
  try { declared = declarationsText === null ? null : parseYaml(declarationsText); } catch { declared = null; }
  let reading = null;
  try { reading = readingText === null ? null : JSON.parse(readingText); } catch { reading = null; }
  const snapshot = text(SNAPSHOT_PATH);
  const baseSnapshot = fileAt(root, commit, SNAPSHOT_PATH);
  const absentAtBase = (path) => (path === REGISTER_PATH ? baseRegister === null
    : path === SNAPSHOT_PATH ? baseSnapshot === null : !baseFrozen.has(path));
  // A register, a page snapshot or a frozen file deleted in one push must not come back weakened in the next.
  const returned = [REGISTER_PATH, ...(snapshot === null ? [] : [SNAPSHOT_PATH]), ...frozen.keys()].filter((path) =>
    absentAtBase(path)
    && git(root, ['log', '-1', '--full-history', '--format=%H', commit, '--', path], 'utf8').trim() !== '');
  const parsed = (content) => { try { return JSON.parse(content); } catch { return {}; } };
  if (returned.length > 0) {
    return returned.map((path) => `${path} is absent at the base commit but its history holds one; compare with the last commit that has it (--base)`);
  }
  return lintRegister({
    register: JSON.parse(register),
    // Absent is null; anything the file holds, the word null included, must be a register.
    baseRegister: baseRegister === null ? null : JSON.parse(baseRegister.toString('utf8')) ?? {},
    answers: yaml(ANSWERS_PATH),
    records: yaml(RECORDS_PATH),
    frozen, baseFrozen, normalize,
    // Absent is null; a file that does not parse is an empty object, which is no snapshot.
    snapshot: snapshot === null ? null : parsed(snapshot),
    baseSnapshot: baseSnapshot === null ? null : parsed(baseSnapshot.toString('utf8')),
    declarations: {
      parsed: declared,
      // The bytes as git holds them: a checkout that rewrites line endings must not read as a changed file.
      sha256: declarationsText === null ? null : createHash('sha256').update(declarationsText.replaceAll('\r\n', '\n'), 'utf8').digest('hex'),
      reading,
      // A file, not a folder; and its text, so that the reading can be held to the digest it names.
      ...reviewOf(root, reading),
    },
  });
}

/** Whether the reading the record names is a file of the repository, and its text. */
function reviewOf(root, reading) {
  const named = reading !== null && typeof reading === 'object' && typeof reading.review === 'string' && !reading.review.includes('..')
    ? join(root, reading.review) : null;
  const isFile = named !== null && existsSync(named) && statSync(named).isFile();
  return { reviewExists: isFile, reviewText: isFile ? readFileSync(named, 'utf8') : null };
}

async function main(argv) {
  const root = join(import.meta.dirname, '..', '..');
  const { normalizedPhrase } = await import(pathToFileURL(join(root, 'engine', 'dist', 'internal.js')).href);
  const event = process.env.GITHUB_EVENT_PATH ? JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8')) : {};
  const commit = resolveBase(root, {
    base: argv[0] === '--base' ? argv[1] ?? '' : undefined,
    eventName: process.env.GITHUB_EVENT_NAME,
    baseRef: process.env.GITHUB_BASE_REF,
    before: event.before,
  });
  const failures = lintRepository(root, commit, normalizedPhrase);
  for (const path of git(root, ['diff', '--name-only', '--diff-filter=A', commit, '--', ...FROZEN_PATHS], 'utf8').split('\n').filter(Boolean)) {
    console.log(`plan-lints: new frozen input in this change, to be read by its approver: ${path}`);
  }
  for (const failure of failures) console.error(`plan-lints: ${failure}`);
  console.log(`plan-lints: compared with ${commit}: ${failures.length === 0 ? 'pass' : `${failures.length} failure(s)`}`);
  return failures.length === 0 ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (error) => {
    console.error(`plan-lints: ${error.message}`);
    process.exitCode = 1;
  });
}
