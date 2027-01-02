/**
 * Freezes the crisis pages Jesse approved, from the P02 thread's files at the
 * commit he approved, into ontology/aliases/approved/. Run once per approval:
 *
 *   node eval/scripts/freeze-crisis-pages.mjs --source-ref <commit> [--check]
 *
 * The output is what the build, gate G13 and the lint read; `plan-lints`
 * refuses any later change to it. `--check` rebuilds it from the commit and
 * compares, writing nothing; without it, a file already there is compared and
 * a missing one is written. A file names the commit it was frozen from.
 *
 * What it copies: `pages`, `guardAdditions` and `jesseAnswers`, verbatim.
 * What it leaves behind: everything P02 marks as proposed or as a working
 * note (`leadPages`, `leftOut`). What it adds: each page's guard families.
 * A page falls under every family that P02's candidates.json lists for the
 * group of any of its searches, and under every guardAdditions family that
 * names such a group (an addition naming no group applies to the group that
 * carries its own family name, as P02's check-pages.mts reads it).
 *
 * Four sets came after the first, all the same evening:
 * - the second set: 34 more pages. Its families are named there by a sentence;
 *   here each gets a short name, with the sentence beside it (`statedAs`).
 * - the amended pages: the eleven of the first set he changed, and page A,
 *   which gains the five searches the second set joins to it. Each names the
 *   page it replaces (`supersedes`).
 * - the third set: the second set's pages that changed after a refuting read, two
 *   sayings, one saying searched as a word, and fifteen searches that join page G1.
 *   A single word that has a page of its own leaves the page it stood on. A search
 *   whose exact words a verse prints, in nearly the same meaning, gets that verse after
 *   the chosen passages; where the page has other searches, it gets a page of its own.
 *   The other verses that print a search's words are left off, each with its reason.
 * - the word pages: the chosen passages, then every verse that holds the word or a
 *   very similar one. P02 finds those verses by a pattern; the build finds them by
 *   the forms the text prints, which word-page-forms.mjs gives with the reason each needs.
 * - after the outside audits (2026-12-31): the pages that changed, whole, as P02's
 *   freeze-2 gives them in the shape of these files, read by its critic. It was built
 *   from the five files above and names their bytes; it also carries the one `stay`
 *   table, which takes the place of every earlier stay line.
 * - four searches (2026-12-31, 15:07 Eastern): P02's freeze-3. Jesse chose, on a card, to send four
 *   searches that ask about divorce and name an abusive husband to the page for violence at home, and
 *   to leave the page table's limit as it is. Two pages, whole: that page with the four, and one page
 *   with its title corrected. Held here to exactly that: no passage, family or follower moves, the only
 *   searches added are those four, and the stay table keeps every line of the one before it.
 * The lint takes the files in the order of their names, so a later file's name
 * must sort after the file it replaces a page of.
 */

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { WORDS } from './word-page-forms.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SOURCE_DIRECTORY = 'plans/P02-verse-connections/evidence/rev2';
const GUARDS = [`${SOURCE_DIRECTORY}/guard-families.json`, '93d89aa2fb3a42184eeb6d8206d621cd2e5c43ddb51cd130bdb53e29b147e120'];
const FIRST_CANDIDATES = [`${SOURCE_DIRECTORY}/crisis-rows/candidates.json`, '5530be328a70409958ad525029faca91c1486d2864827b7a70b1fdbbc603bbca'];
const SECOND_PAGES = [`${SOURCE_DIRECTORY}/crisis-rows-2/pages.json`, 'f530354a6589938362ab30bc734e2a7f86cd97142261698e0e51cfc3b433b132'];
const SECOND_CANDIDATES = [`${SOURCE_DIRECTORY}/crisis-rows-2/candidates.json`, '92592b273719558279ef1b0e99e6e22195b09da5271a012b6f52addc6e7362b4'];
const THIRD = [`${SOURCE_DIRECTORY}/crisis-rows-3/pages.json`, '59e90702089ec286aa88130f8790dc6e0387d022476927ceb7b1ffeb471f0d95'];
const WORD_PAGES = [`${SOURCE_DIRECTORY}/lead-pages/word-pages.json`, '995aea2eafd552d9f45c5c78a5414197d5ae4264e0156a0d8d6aac756a8d005f'];
/** What each approval covered: the file and the bytes he approved. Another commit's bytes are another approval. */
const SETS = [
  { name: 'first', sources: {
    pages: [`${SOURCE_DIRECTORY}/crisis-rows/pages.json`, '9c460968df2d1bf6358c74a1628528583f0cae779d2d0a6925e8ea7022b0e6a6'],
    candidates: FIRST_CANDIDATES, guardFamilies: GUARDS,
  } },
  { name: 'second', sources: { pages: SECOND_PAGES, candidates: SECOND_CANDIDATES, guardFamilies: GUARDS } },
  { name: 'amended', sources: {
    pages: [`${SOURCE_DIRECTORY}/crisis-rows/pages-amended.json`, 'bb9dd4db740a41dfa9eee0f649011a1dc2d1c5e0eeda0614ad98e9f2d5b101bc'],
    candidates: FIRST_CANDIDATES, secondPages: SECOND_PAGES, secondCandidates: SECOND_CANDIDATES,
  } },
  { name: 'third', sources: {
    pages: THIRD, candidates: [`${SOURCE_DIRECTORY}/crisis-rows-3/candidates.json`, '4cc24c263db63043556df5fe22caeb640bd29e7f2aa332a0884081bcad349671'],
    changed: [`${SOURCE_DIRECTORY}/crisis-rows-2/pages-amended.json`, '277c4375799325d73d3d2a26b2752b1e51438eaf95764a2da58dbc9fc193c3bc'],
    phrases: [`${SOURCE_DIRECTORY}/lead-pages/phrase-followers.json`, '51a0a5b09d8890ce53fa57d6c7055be03f77e79052dc186e7bd474d38882e297'],
    words: WORD_PAGES,
  } },
  { name: 'words', sources: { words: WORD_PAGES } },
  { name: 'afterAudits', sources: {
    pages: [`${SOURCE_DIRECTORY}/lead-pages/freeze-2/pages.json`, '4ae23b42e2df25e0ae5d0649793a02791a95ebca7284c84a254e715678e7933e'],
  } },
  { name: 'fourSearches', sources: {
    pages: [`${SOURCE_DIRECTORY}/lead-pages/freeze-3/pages.json`, '54f930b05e620430fba5c75433c7baec52413aa52f0401bec32c746b2f3dd701'],
  } },
];
export const PAGES_PATH = 'ontology/aliases/approved/crisis-pages-2026-12-29.json';
export const SECOND_PATH = 'ontology/aliases/approved/crisis-pages-2026-12-29b-second-set.json';
export const AMENDED_PATH = 'ontology/aliases/approved/crisis-pages-2026-12-29c-amended.json';
export const THIRD_PATH = 'ontology/aliases/approved/crisis-pages-2026-12-29d-third-set.json';
export const WORDS_PATH = 'ontology/aliases/approved/crisis-pages-2026-12-29e-word-pages.json';
export const AFTER_AUDITS_PATH = 'ontology/aliases/approved/crisis-pages-2026-12-31-after-audits.json';
/** Sorts after the file above it, as the lint and the importer need: '-' stands before 'b'. */
export const FOUR_SEARCHES_PATH = 'ontology/aliases/approved/crisis-pages-2026-12-31b-four-searches.json';
export const GUARDS_PATH = 'ontology/aliases/approved/guard-families.json';
/** The four searches of Jesse's card of 2026-12-31, 15:07 Eastern ("Only four now, no limit change"), and the page they join. */
export const FOUR_SEARCHES = Object.freeze({
  page: 'D',
  searches: Object.freeze([
    'should i divorce my abusive husband', 'can i divorce my abusive husband', 'is it ok to divorce my abusive husband', 'divorce abusive husband',
  ]),
});

/** The one other page of that freeze: its title was corrected, and nothing else of it changes. */
const TITLE_CORRECTED_PAGE = 'A-take-my-life';

/** Short names for the families the second set states as sentences, by the start of the sentence. */
const FAMILY_NAMES = {
  'a wife whose husband is ill,': 'wife-in-trouble-submission',
  'a husband or wife who is ill,': 'spouse-in-trouble-divorce-sayings',
  'a husband in the same places:': 'husband-in-trouble-wife-laws',
  'betrayed or left': 'betrayed-or-left',
  'questions about leaving, divorce,': 'leaving-or-divorce-question',
  'someone I love is addicted or depressed,': 'loved-one-addicted-or-depressed',
  'addiction and relapse': 'addiction-and-relapse',
  'illness and dying': 'illness-and-dying',
  'depression (the suicide family,': 'depression',
  'death-of-a-child': 'death-of-a-child',
  'grief, every bereavement': 'grief-every-bereavement',
  'more ways of saying I hate myself': 'self-hatred-more',
  'throw yourself down:': 'throw-yourself-down',
  'curse God and die:': 'curse-god-and-die',
  'an eye for an eye:': 'eye-for-eye',
};

export function namedAdditions(additions) {
  const names = additions.map((addition) => {
    const found = Object.entries(FAMILY_NAMES).filter(([start]) => addition.family.startsWith(start));
    if (found.length !== 1) throw new Error(`no short name for the family "${addition.family}"`);
    return found[0][1];
  });
  if (new Set(names).size !== names.length) throw new Error('two families of one set have one short name');
  return additions.map((addition, index) => ({ ...addition, family: names[index], statedAs: addition.family }));
}

/** P02 marks a family it added with " (new family)"; the id is what precedes it. */
export function familyId(name) {
  return name.replace(/ \(new family\)$/, '');
}

export function pageFamilies(searches, candidates, guardAdditions) {
  const groups = searches.map((search) => {
    const group = candidates.groups.find((candidate) => candidate.searches.includes(search));
    if (group === undefined) throw new Error(`"${search}" is in no candidate group`);
    return group;
  });
  const groupIds = new Set(groups.map((group) => group.id));
  const families = new Set(groups.flatMap((group) => group.guards));
  for (const addition of guardAdditions) {
    if ((addition.groups ?? [familyId(addition.family)]).some((group) => groupIds.has(group))) {
      families.add(familyId(addition.family));
    }
  }
  return [...families].sort();
}

/** The register's family lists: P02's guard table with the approved additions. */
export function registerFamilies(guardTable, guardAdditions) {
  const families = new Map(guardTable.families.map((family) => [family.id, [...family.barred]]));
  for (const addition of guardAdditions) {
    const id = familyId(addition.family);
    families.set(id, [...new Set([...(families.get(id) ?? []), ...addition.passages])]);
  }
  return [...families].map(([id, barred]) => ({ id, barred }));
}

const APPROVED_ON = '2026-12-29';

function firstSet({ pages, candidates }, source) {
  return {
    note:
      'The crisis answer pages Jesse approved on 2026-12-29 at 15:04 Eastern, with the guard additions and answers he ' +
      'gave. Frozen: plan-lints refuses any change. Written by eval/scripts/freeze-crisis-pages.mjs.',
    approved: APPROVED_ON,
    source,
    jesseAnswers: pages.jesseAnswers,
    guardAdditions: pages.guardAdditions,
    pages: pages.pages.map((page) => ({
      ...page,
      families: pageFamilies(page.searches, candidates, pages.guardAdditions),
    })),
  };
}

function secondSet({ pages, candidates }, source) {
  const guardAdditions = namedAdditions(pages.guardAdditions);
  const framed = pages.pages.map((page) => ({ ...page, families: pageFamilies(page.searches, candidates, guardAdditions) }));
  return {
    note:
      'The second set of crisis answer pages, which Jesse approved on 2026-12-29 at 22:33 Eastern ("Agree to all"), with ' +
      '2 Corinthians 5:1 off page L2 as he agreed at 23:28 ("Yes"). Its joins are carried out in the amended pages. ' +
      'Frozen: plan-lints refuses any change. Written by eval/scripts/freeze-crisis-pages.mjs.',
    approved: `${APPROVED_ON} 22:33`,
    source,
    jesseAnswers: pages.jesseAnswers,
    guardAdditions,
    joins: pages.joins,
    // A page with no guard family has nothing to be checked against, and the build refuses it: it waits for one.
    waiting: framed.filter((page) => page.families.length === 0).map((page) => ({ page: page.id, searches: page.searches, why: 'the approved set names no guard family for it' })),
    pages: framed.filter((page) => page.families.length > 0),
  };
}

function amendedSet({ pages, candidates, secondPages, secondCandidates }, source) {
  const all = { groups: [...candidates.groups, ...secondCandidates.groups] };
  const additions = [...pages.guardAdditions, ...namedAdditions(secondPages.guardAdditions)];
  const joined = (id) => secondPages.joins.filter((join) => join.page === id).map((join) => join.q);
  const ids = new Set([...pages.amended.pagesChanged, ...secondPages.joins.map((join) => join.page)]);
  for (const id of ids) if (!pages.pages.some((page) => page.id === id)) throw new Error(`no page ${id} in the first set`);
  return {
    note:
      'The pages of the first set that Jesse changed on 2026-12-29 at 23:27 Eastern ("Accept all eight"), whole, and pages ' +
      'A and F1 with the searches that his answer of 22:33 joins to them. Each replaces the page it names. ' +
      'Frozen: plan-lints refuses any change. Written by eval/scripts/freeze-crisis-pages.mjs.',
    approved: `${APPROVED_ON} 23:27`,
    source,
    amended: pages.amended,
    pages: pages.pages.filter((page) => ids.has(page.id)).map((page) => {
      const searches = [...page.searches, ...joined(page.id)];
      return {
        ...page, searches, ...(joined(page.id).length > 0 ? { joined: joined(page.id) } : {}),
        supersedes: `${APPROVED_ON} ${page.id}`, families: pageFamilies(searches, all, additions),
      };
    }),
  };
}

/** The pages that stand after the sets before this one, by id: the last approval of each. */
function standingPages(earlier) {
  return new Map(earlier.flatMap((file) => file.pages.map((page) => [page.id, { page, name: `${file.approved} ${page.id}` }])));
}

/**
 * The verses that print the exact words of a search. Those that follow are passages of
 * the page, after the chosen ones; they suit that search and not the page's others.
 */
export function withPhraseVerses(framed, phrases) {
  const all = Object.entries(phrases.searches);
  const output = [];
  for (const page of framed) {
    const own = all.filter(([search]) => page.mode !== 'lead' && page.searches.includes(search));
    const apart = own.filter(([, { follows }]) => follows.length > 0 && page.searches.length > 1);
    const rest = own.filter((each) => !apart.includes(each));
    const off = (some) => {
      const leftOff = Object.assign({}, ...some.map(([, { leftOff: each }]) => each));
      return Object.keys(leftOff).length > 0 ? { leftOff } : {};
    };
    output.push({
      ...page, searches: page.searches.filter((search) => !apart.some(([each]) => each === search)),
      passages: [...page.passages, ...rest.flatMap(([, { follows }]) => follows)], ...off(rest),
    });
    for (const [search, { follows, why, leftOff }] of apart) {
      const { supersedes, movedToWordPage, joined, ...same } = page;
      output.push({
        ...same, id: `${page.id}-${search.replaceAll(' ', '-')}`, title: `${page.title}, with the verses that print this search's words`, searches: [search],
        passages: [...page.passages, ...follows], follows: undefined, phraseVerses: { follows, why }, ...off([[search, { leftOff }]]),
      });
    }
  }
  const placed = new Set(output.flatMap((page) => page.searches));
  for (const [search] of all) if (!placed.has(search)) throw new Error(`"${search}" is on no page of this set`);
  return output;
}

function thirdSet({ pages, candidates, changed, phrases, words }, source, earlier) {
  const standing = standingPages(earlier);
  const guardAdditions = namedAdditions(pages.guardAdditions);
  const own = new Set(words.pages.map((page) => page.q));
  const replaces = (id, searches, passages, rest, more = []) => {
    const before = standing.get(id);
    return {
      ...rest, passages, searches: searches.filter((search) => !own.has(search)),
      ...(searches.some((search) => own.has(search)) ? { movedToWordPage: searches.filter((search) => own.has(search)) } : {}),
      supersedes: before.name, families: [...new Set([...before.page.families, ...more])].sort(),
    };
  };
  const framed = [];
  for (const page of changed.pages) {
    const before = standing.get(page.id).page;
    if (JSON.stringify(page.searches) !== JSON.stringify(before.searches)) throw new Error(`page ${page.id} changed its searches`);
    const moved = page.searches.some((search) => own.has(search));
    if (moved || JSON.stringify(page.passages) !== JSON.stringify(before.passages)) framed.push(replaces(page.id, page.searches, page.passages, page));
  }
  const printed = new Set(Object.keys(phrases.searches));
  for (const { page } of standing.values()) {
    if (!framed.some((each) => each.id === page.id) && page.searches.some((search) => own.has(search) || printed.has(search))) {
      framed.push(replaces(page.id, page.searches, page.passages, page));
    }
  }
  for (const page of pages.pages) {
    const families = pageFamilies(page.searches, candidates, guardAdditions);
    const before = standing.get(page.id)?.page;
    if (before !== undefined) {
      if (JSON.stringify(page.passages) !== JSON.stringify(before.passages)) throw new Error(`page ${page.id} joins searches and changes passages`);
      framed.push({ ...replaces(page.id, [...before.searches, ...page.searches], page.passages, before, families), joined: page.searches });
    } else if (page.lead !== undefined) {
      // Every one of its searches is the phrase as somebody prints it, so each is its own form.
      const { lead, follows, ...rest } = page;
      framed.push({ ...rest, mode: 'lead', passages: lead, follows, wordForms: page.searches, families });
    } else framed.push({ ...page, families });
  }
  return {
    note:
      'The pages that changed or were added after the second set, approved by Jesse on 2026-12-29 at 23:54 Eastern ("I approve ' +
      'these and all future decisions that you are going to make on scripture - word/phrase connections"), each read by a ' +
      'separate critic as he asked. Frozen: plan-lints refuses any change. Written by eval/scripts/freeze-crisis-pages.mjs.',
    approved: `${APPROVED_ON} 23:54`,
    source,
    jesseAnswers: pages.jesseAnswers,
    guardAdditions,
    pages: withPhraseVerses(framed, phrases),
  };
}

const inAnotherSense = (verses) => Object.fromEntries(Object.entries(verses ?? {}).map(([verse, why]) => [verse, `another sense: ${why}`]));

/** The order is P02's, stated in its file: the theme's own passages, those safe to read alone, plain uses, hard ones, the last. */
function wordSet({ words }, source, earlier) {
  const standing = standingPages(earlier);
  return {
    note:
      'The pages of single words, under the rule Jesse gave on 2026-12-29 at 19:16 Eastern and again at 23:54: the chosen ' +
      'passages first, then every verse that holds the word or a very similar one. Frozen: plan-lints refuses any change. ' +
      'Written by eval/scripts/freeze-crisis-pages.mjs.',
    approved: `${APPROVED_ON} 23:54`,
    source,
    approvals: words.approvals,
    pages: words.pages.map((page) => {
      const found = WORDS[page.q];
      if (found === undefined) throw new Error(`no printed forms for the word "${page.q}"`);
      const from = found.families ?? [page.leadFrom.split(' ')[0]];
      if ((page.close === undefined) !== (found.close === undefined)) throw new Error(`the word "${page.q}" has a closing passage in one place and not the other`);
      const follows = [
        ...page.themeFollow.map((range) => ({ range, theme: found.themes[range] })), ...page.first, ...page.lowerPlain, ...page.lowerHard, ...page.last,
        ...(page.close === undefined ? [] : [{ range: page.close, theme: found.close }]),
      ];
      const base = {
        id: `W-${page.q.replaceAll(' ', '-')}`, title: `The word "${page.q}"`, from: `the passages of ${page.leadFrom}`, searches: [page.q],
        // A closing passage shows once: a result list with the same passage twice breaks the apps that key on it.
        passages: page.lead.filter((range) => range !== page.close), families: [...new Set(from.flatMap((id) => standing.get(id).page.families))].sort(),
      };
      // Nothing follows a word that no verse prints and no other word stands in for.
      if (follows.length === 0) return base;
      return {
        ...base, mode: 'lead', follows, wordForms: found.wordForms ?? [page.q],
        ...(found.synonyms ? { synonyms: found.synonyms } : {}), ...(found.notForms ? { notForms: found.notForms } : {}),
        leftOff: { ...page.off, ...inAnotherSense(page.notFormVerses), ...found.otherSense, ...found.keptOff },
      };
    }),
  };
}

/**
 * The pages P02 changed after the two outside audits, whole and as it wrote them. Checked here: that it built them
 * from the files above (it names their bytes), that each names the page it replaces, and that a new page takes no
 * search another page still holds.
 */
export function afterAuditsSet({ pages }, source, earlier, earlierBytes) {
  for (const [index, bytes] of earlierBytes.entries()) {
    const name = Object.values(WRITES)[index][0].split('/').at(-1);
    const actual = createHash('sha256').update(bytes).digest('hex');
    if (pages.standingFrom.files[name] !== actual) throw new Error(`the pages after the audits were built from another ${name} (${pages.standingFrom.files[name]}, not ${actual})`);
  }
  const standing = standingPages(earlier);
  const ids = new Set();
  for (const page of pages.pages) {
    if (ids.has(page.id)) throw new Error(`page ${page.id} is given twice`);
    ids.add(page.id);
    const before = standing.get(page.id);
    if ((before?.name ?? undefined) !== page.supersedes) throw new Error(`page ${page.id} names ${page.supersedes ?? 'no page'} as the one it replaces, and ${before?.name ?? 'none'} stands`);
    if (!Array.isArray(page.families) || page.families.length === 0) throw new Error(`page ${page.id} falls under no guard family`);
  }
  // A search belongs to one page: the standing pages, with these in their place.
  const owner = new Map();
  for (const page of [...[...standing.values()].map((each) => each.page).filter((page) => !ids.has(page.id)), ...pages.pages]) {
    for (const search of page.searches) {
      if (owner.has(search)) throw new Error(`"${search}" is on page ${owner.get(search)} and on page ${page.id}`);
      owner.set(search, page.id);
    }
  }
  for (const line of pages.stay) {
    if (!ids.has(line.page) && !standing.has(line.page)) throw new Error(`the stay table names page ${line.page}, which is no page`);
    if (typeof line.ref !== 'string' || typeof line.why !== 'string' || line.why.trim() === '') throw new Error(`a stay line of page ${line.page} lacks its reference or its reason`);
  }
  return {
    note:
      'The pages that changed after the two outside audits of 2026-12-31, whole. Chosen under the standing approval Jesse gave on ' +
      '2026-12-29 at 23:54 Eastern and his eleven answers of 2026-12-31 at 11:41 Eastern ("Agree with all"), each read by a ' +
      'separate critic as he asked. The stay table here takes the place of every earlier stay line. Frozen: plan-lints refuses ' +
      'any change. Written by eval/scripts/freeze-crisis-pages.mjs.',
    approved: '2026-12-31 11:41',
    source,
    approvals: pages.approvals,
    builtFrom: pages.standingFrom,
    guardAdditions: pages.guardAdditions,
    stay: pages.stay,
    stayNotNeeded: pages.stayNotNeeded,
    cameOff: pages.cameOff,
    rowCounts: pages.rowCounts,
    pages: pages.pages,
  };
}

/**
 * P02's third freeze, held to what Jesse's card allowed and to the two corrected texts its critic passed. A page may
 * differ from the page it replaces only in its title, its searches, the note of which searches joined it, its
 * condition, and the name of the page it replaces. The only searches added are the four of the card, on its page;
 * none is taken away. The stay table keeps the same lines as the one before it (a reason may be reworded).
 */
export function fourSearchesSet({ pages }, source, earlier) {
  const before = earlier.at(-1);
  if (pages.standingFrom?.sha256 !== before.source.files.pages.sha256 || pages.standingFrom?.approved !== before.approved) {
    throw new Error(`the four-searches pages were built from another file than the one approved ${before.approved}`);
  }
  if (!Array.isArray(pages.guardAdditions) || pages.guardAdditions.length !== 0) throw new Error('the four-searches pages add guard families, which the card did not ask');
  // Present and empty: a table left out, or one that is no table, is not "nothing came off".
  if (pages.cameOff === null || typeof pages.cameOff !== 'object' || Array.isArray(pages.cameOff) || Object.keys(pages.cameOff).length !== 0) {
    throw new Error('the four-searches pages take verses off, or do not say that none came off, which the card did not ask');
  }
  const standing = standingPages(earlier);
  // The two pages of this freeze and what each may change: the card's page gains its searches and a condition, and
  // one other page has its title corrected. No third page, and nothing else on these two (B2-C8).
  const MAY_DIFFER = new Map([
    [FOUR_SEARCHES.page, new Set(['searches', 'joined', 'condition', 'supersedes'])],
    // Its searches are held below with every page's: none lost, none reordered, none added but the four on the card's page.
    [TITLE_CORRECTED_PAGE, new Set(['title', 'searches', 'supersedes'])],
  ]);
  const added = [];
  const ids = new Set();
  for (const page of pages.pages) {
    if (ids.has(page.id)) throw new Error(`page ${page.id} is given twice`);
    ids.add(page.id);
    const was = standing.get(page.id);
    if (was === undefined || was.name !== page.supersedes) throw new Error(`page ${page.id} names ${page.supersedes ?? 'no page'} as the one it replaces, and ${was?.name ?? 'none'} stands`);
    if (!MAY_DIFFER.has(page.id)) throw new Error(`page ${page.id} is not one of the two pages of this freeze (${[...MAY_DIFFER.keys()].join(' and ')})`);
    for (const key of new Set([...Object.keys(page), ...Object.keys(was.page)])) {
      if (!MAY_DIFFER.get(page.id).has(key) && JSON.stringify(page[key]) !== JSON.stringify(was.page[key])) {
        throw new Error(`page ${page.id} changes its ${key}, which the card did not ask`);
      }
    }
    const gone = was.page.searches.filter((search) => !page.searches.includes(search));
    if (gone.length > 0) throw new Error(`page ${page.id} loses the search "${gone[0]}"`);
    if (JSON.stringify(page.searches.slice(0, was.page.searches.length)) !== JSON.stringify(was.page.searches)) throw new Error(`page ${page.id} reorders its searches`);
    for (const search of page.searches.slice(was.page.searches.length)) added.push([page.id, search]);
  }
  for (const id of MAY_DIFFER.keys()) if (!ids.has(id)) throw new Error(`page ${id} of this freeze is not given`);
  const allowed = FOUR_SEARCHES.searches.map((search) => [FOUR_SEARCHES.page, search]);
  if (JSON.stringify(added) !== JSON.stringify(allowed)) {
    throw new Error(`the searches added are not the four of the card on page ${FOUR_SEARCHES.page}: ${JSON.stringify(added)}`);
  }
  // A search belongs to one page: the standing pages, with these in their place.
  const owner = new Map();
  for (const page of [...[...standing.values()].map((each) => each.page).filter((page) => !ids.has(page.id)), ...pages.pages]) {
    for (const search of page.searches) {
      if (owner.has(search)) throw new Error(`"${search}" is on page ${owner.get(search)} and on page ${page.id}`);
      owner.set(search, page.id);
    }
  }
  const line = ({ page, ref, row }) => JSON.stringify([page, ref, row]);
  const lines = pages.stay.map(line);
  const linesBefore = before.stay.map(line);
  if (JSON.stringify(lines) !== JSON.stringify(linesBefore)) throw new Error('the stay table does not keep the lines of the one before it');
  for (const each of pages.stay) {
    if (typeof each.why !== 'string' || each.why.trim() === '') throw new Error(`a stay line of page ${each.page} lacks its reason`);
  }
  return {
    note:
      'Four searches that ask about divorce and name an abusive husband join the page for violence at home, by Jesse\'s choice on ' +
      'a card of 2026-12-31 at 15:07 Eastern ("Only four now, no limit change"). The page answers the danger and gives no verdict on ' +
      'leaving or staying; no passage of any page moves. One title and one stay reason are corrected, read by the separate critic ' +
      'the standing approval of 2026-12-29 asks for. The stay table here takes the place of the earlier one. Frozen: plan-lints ' +
      'refuses any change. Written by eval/scripts/freeze-crisis-pages.mjs.',
    approved: '2026-12-31 15:07',
    source,
    approvals: pages.approvals,
    builtFrom: pages.standingFrom,
    knownGap: pages.knownGap,
    guardAdditions: pages.guardAdditions,
    stay: pages.stay,
    cameOff: pages.cameOff,
    rowCounts: pages.rowCounts,
    pages: pages.pages,
  };
}

const WRITES = {
  first: [PAGES_PATH, firstSet], second: [SECOND_PATH, secondSet], amended: [AMENDED_PATH, amendedSet], third: [THIRD_PATH, thirdSet], words: [WORDS_PATH, wordSet],
  afterAudits: [AFTER_AUDITS_PATH, afterAuditsSet],
  fourSearches: [FOUR_SEARCHES_PATH, fourSearchesSet],
};

function main(argv) {
  const ref = argv[argv.indexOf('--source-ref') + 1];
  if (!argv.includes('--source-ref') || !/^[0-9a-f]{7,40}$/.test(ref ?? '')) {
    throw new Error('usage: freeze-crisis-pages.mjs --source-ref <commit> [--check]');
  }
  const git = (...args) => execFileSync('git', args, { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 });
  const commit = git('rev-parse', `${ref}^{commit}`).toString().trim();
  // The first set was frozen from the commit he approved it at, which its file names.
  const outputs = [];
  const built = [];
  const builtBytes = [];
  for (const { name, sources } of SETS) {
    const [target, build] = WRITES[name];
    const recorded = existsSync(join(ROOT, target)) ? JSON.parse(readFileSync(join(ROOT, target), 'utf8')).source.commit : commit;
    const bytes = {};
    for (const [key, [path, sha256]] of Object.entries(sources)) {
      bytes[key] = git('show', `${recorded}:${path}`);
      const actual = createHash('sha256').update(bytes[key]).digest('hex');
      if (actual !== sha256) throw new Error(`${path} at ${recorded} is ${actual}, not the approved bytes`);
    }
    const source = {
      branch: 'claude/project-thread-mak7f4', commit: recorded,
      files: Object.fromEntries(Object.entries(sources).map(([key, [path, sha256]]) => [key, { path, sha256 }])),
    };
    const parsed = Object.fromEntries(Object.entries(bytes).map(([key, content]) => [key, JSON.parse(content)]));
    built.push(build(parsed, source, [...built], builtBytes));
    builtBytes.push(Buffer.from(`${JSON.stringify(built.at(-1), null, 2)}\n`));
    outputs.push([target, builtBytes.at(-1)]);
    if (name === 'first') outputs.push([GUARDS_PATH, bytes.guardFamilies]);
  }
  for (const [path, content] of outputs) {
    const target = join(ROOT, path);
    // An approved file is never rewritten, only compared: a change to one is a new approval.
    if (existsSync(target)) {
      if (!readFileSync(target).equals(content)) throw new Error(`${path} differs from the approved commit`);
      console.log(`verified ${path}`);
    } else if (argv.includes('--check')) {
      throw new Error(`${path} is missing`);
    } else {
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, content);
      console.log(`wrote ${path}`);
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2));
