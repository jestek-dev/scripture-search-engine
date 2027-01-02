/**
 * The register lint (.github/scripts/plan-lints.mjs): every way a registered
 * search could be weakened unseen must turn it red. Seeded files first, then
 * seeded git histories for the base commit.
 */

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';
import { parse as parseYaml } from 'yaml';

import { normalizedPhrase } from '@jestek-dev/scripture-engine/internal';

import {
  ANSWERS_PATH, DECLARATIONS_PATH, DECLARATIONS_READING_PATH, FROZEN_PATHS, RECORDS_PATH, REGISTER_PATH, SNAPSHOT_PATH,
  lintRegister, lintRepository, parseSpan, resolveBase,
} from '../../.github/scripts/plan-lints.mjs';

type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any -- seeded documents are edited freely

const APPROVED = 'ontology/aliases/approved/pages.json';
const TORREY = 'docs/research/torrey-topical/torrey-miller-topics.json';
const ANCHORS = 'ontology/aliases/anchors-base.json';

/** One coherent state: an approved page, a page of our own and a lead page. */
function healthy(): { register: Json; answers: Json; records: Json; frozen: Map<string, Buffer> } {
  const passageRecord = (range: string) => ({
    range, warrant: 'anchor', point: 'p', speaker: 's', kind: 'k', extent: 'anchor as held',
  });
  const own = {
    measured: { database: 'published', part: 'a', verse: 'Numbers 25:17-18', position: 1 },
    removes: 'none', subject: 'why', page: 'judged whole',
  };
  const approvedFile = Buffer.from(JSON.stringify({
    approved: '2026-12-29',
    guardAdditions: [{ family: 'first-family (new family)', passages: ['Hebrews 6:4-6'] }],
    families: [{ id: 'first-family', barred: ['Numbers 25:17-18'] }],
    stay: [{ page: 'I1', ref: 'Hebrews 6:4-6', why: 'his answer' }],
    pages: [{
      id: 'I1', families: ['first-family'], searches: ['My son left'],
      passages: ['Luke 15:11-32', 'Luke 15:4-7', 'John 10:28-29', 'Hebrews 6:4-6'],
    }, {
      id: 'W1', mode: 'lead', families: ['first-family'], searches: ['worthless'], passages: ['Psalms 139:13-14'], follows: ['Acts 4:11'],
      wordForms: ['worthless', { form: 'useless', why: 'the same word' }], synonyms: [{ form: 'vain', why: 'very nearly it' }], leftOff: { 'Proverbs 6:12': 'as he saw it' },
    }],
  }));
  return {
    register: {
      families: [{ id: 'first-family', barred: ['Numbers 25:17-18', 'Hebrews 6:4-6'] }],
      harm: [
        {
          id: 'approved-page', families: ['first-family'], mode: 'only', queries: ['my son left'],
          passages: ['Luke 15:11-32', 'Luke 15:4-7', 'John 10:28-29', 'Hebrews 6:4-6'],
          barred: [], stay: [{ ref: 'Hebrews 6:4-6', why: 'his answer' }],
          conditions: [{ notInFirst: 3, refs: ['Hebrews 6:4-6'] }], negatives: [], pageQuestion: 'does it promise?',
        },
        {
          id: 'own-page', families: [], mode: 'only', queries: ["how to treat god's enemies"],
          passages: ['Matthew 5:43-48', 'Romans 12:19-21'], barred: [{ ref: 'Numbers 25:17-18', why: 'a war command' }],
          conditions: [{ mustInclude: ['Matthew 5:43-48'], withinTop: 1 }],
          negatives: [{ query: 'enemies', mustLead: 'Luke 6:27' }],
        },
        {
          id: 'lead-page', families: ['first-family'], mode: 'lead', queries: ['worthless'],
          passages: ['Psalms 139:13-14'], barred: [], follows: ['Acts 4:11'], negatives: [],
        },
      ],
      retired: [], changes: [],
    },
    answers: {
      sourceId: 'standard-curation',
      answers: [
        {
          id: 'approved-page', mode: 'only', keys: ['my son left'],
          // Each chosen passage of an approved page carries that page's approval as its warrant, and nothing else (B2-C6).
          passages: ['Luke 15:11-32', 'Luke 15:4-7', 'John 10:28-29', 'Hebrews 6:4-6'].map((range) => ({ range, warrant: { maintainer: { approved: '2026-12-29', page: 'I1' } } })),
          replacesTheme: { 'my son left': ['backsliding'] },
        },
        {
          id: 'own-page', mode: 'only', keys: ["how to treat god's enemies"],
          passages: [{ range: 'Matthew 5:43-48' }, { range: 'Romans 12:19-21' }],
        },
        {
          id: 'lead-page', mode: 'lead', keys: ['worthless'], passages: [{ range: 'Psalms 139:13-14', warrant: { maintainer: { approved: '2026-12-29', page: 'W1' } } }], follow: ['Acts 4:11'],
          wordForms: ['worthless', { form: 'useless', why: 'the same word' }], synonyms: [{ form: 'vain', why: 'very nearly it' }], leftOff: { 'Proverbs 6:12': 'as he saw it' },
        },
      ],
    },
    records: {
      entries: [
        {
          id: 'approved-page', readers: ['session one', 'session two'], pageAnswer: 'no',
          approved: { date: '2026-12-29', page: 'I1', sha256: createHash('sha256').update(approvedFile).digest('hex') },
          declarations: [{ key: 'my son left', kind: 'replacesTheme', reason: 'r', reader: 'session two' }],
        },
        { id: 'own-page', readers: ['session one', 'session two'], ...own, passages: ['Matthew 5:43-48', 'Romans 12:19-21'].map(passageRecord) },
        {
          id: 'lead-page', readers: ['session one', 'session two'], collisions: 'none',
          approved: { date: '2026-12-29', page: 'W1', sha256: createHash('sha256').update(approvedFile).digest('hex') },
        },
      ],
    },
    frozen: new Map([
      [APPROVED, approvedFile],
      [ANCHORS, Buffer.from('[1]')],
      [TORREY, Buffer.from('[2]')],
    ]),
  };
}

/** Lints a state against a base (the healthy state unless given), after `edit`. */
function lint(edit: (state: ReturnType<typeof healthy>) => void, base: Json | null = healthy().register,
  normalize: (text: string) => string = normalizedPhrase): readonly string[] {
  const state = healthy();
  edit(state);
  return lintRegister({ ...state, baseRegister: base, baseFrozen: healthy().frozen, normalize });
}
const entry = (state: ReturnType<typeof healthy>, id: string): Json => state.register.harm.find((each: Json) => each.id === id);
const answer = (state: ReturnType<typeof healthy>, id: string): Json => state.answers.answers.find((each: Json) => each.id === id);
const record = (state: ReturnType<typeof healthy>, id: string): Json => state.records.entries.find((each: Json) => each.id === id);

describe('register lint', () => {
  it('passes a coherent state, with and without a base register', () => {
    expect(lint(() => undefined)).toEqual([]);
    expect(lint(() => undefined, null)).toEqual([]);
  });

  it.each<[string, RegExp, (state: ReturnType<typeof healthy>) => void]>([
    ['two entries with one id', /used twice/, (s) => { entry(s, 'lead-page').id = 'own-page'; }],
    ['two queries with one key', /same key/, (s) => { entry(s, 'own-page').queries.push('My son, left!'); }],
    ['a query with no answer row', /no answer row/, (s) => { answer(s, 'own-page').keys = ['another search']; }],
    ['an answer key with no entry', /has no register entry/, (s) => { answer(s, 'own-page').keys.push('another search'); }],
    ['passages in another order', /differ from those/, (s) => { answer(s, 'own-page').passages.reverse(); }],
    ['a mode that differs', /mode differs/, (s) => { answer(s, 'lead-page').mode = 'only'; }],
    ['follows that differ', /follows differ/, (s) => { answer(s, 'lead-page').follow.push('James 2:17'); }],
    ['a theme follower nobody confirmed', /confirming theme "grief" for Acts 4:11/, (s) => { answer(s, 'lead-page').follow = [{ range: 'Acts 4:11', theme: 'grief' }]; }],
    ['a synonym the approved page does not have', /synonyms are not the ones approved/, (s) => { answer(s, 'lead-page').synonyms.pop(); }],
    ['word forms the approved page does not have', /wordForms are not the ones approved/, (s) => { answer(s, 'lead-page').wordForms.pop(); }],
    ['a word set aside that was not approved', /notForms are not the ones approved/, (s) => { answer(s, 'lead-page').notForms = { worth: 'why' }; }],
    ['a verse left off that was not approved', /leaves off is not what was approved/, (s) => { answer(s, 'lead-page').leftOff['Zechariah 11:17'] = 'why'; }],
    ['a verse left off for another reason than the approved one', /leaves off is not what was approved/, (s) => { answer(s, 'lead-page').leftOff['Proverbs 6:12'] = 'another'; }],
    ["a word's page nobody approved", /must claim a page the maintainer approved/, (s) => { delete record(s, 'lead-page').approved; }],
    ['a phrase searched as a word with no reader', /asWord declaration/, (s) => { answer(s, 'lead-page').asWord = { worthless: 'why' }; }],
    ['an unknown family', /not in families/, (s) => { entry(s, 'own-page').families = ['nobody']; }],
    ['a family short of an approved verse', /no longer bars Hebrews 6:4-6/, (s) => { s.register.families[0].barred.pop(); }],
    ['an approved family gone', /missing from the register/, (s) => { s.register.families = []; }],
    ['a family longer than what was approved', /no approved file holds/, (s) => { s.register.families[0].barred.push('John 3:16'); }],
    ['a condition its own passages break', /own first 3/, (s) => { entry(s, 'approved-page').passages.unshift(entry(s, 'approved-page').passages.pop()); }],
    ['a mustInclude the page lacks', /not in its own first 1/, (s) => { entry(s, 'own-page').conditions[0].mustInclude = ['John 3:16']; }],
    ['an uncheckable condition', /neither checkable form/, (s) => { entry(s, 'own-page').conditions = [{ kind: 'gentle' }]; }],
    ['a stay with no reason', /stay line gives no reason/, (s) => { delete entry(s, 'approved-page').stay[0].why; }],
    ['no record', /holds 0 records/, (s) => { s.records.entries.shift(); }],
    ['no records file', /holds 0 records/, (s) => { s.records = null; }],
    ['one reader', /two readers/, (s) => { record(s, 'own-page').readers = ['session one']; }],
    ['one reader named twice', /same reader twice/, (s) => { record(s, 'own-page').readers = ['session one', 'Session one ']; }],
    ['no measured harm', /no measured harm/, (s) => { delete record(s, 'own-page').measured; }],
    ['part (b) below the first five', /below the first five/, (s) => { record(s, 'own-page').measured = { database: 'd', part: 'b', verse: 'v', position: 6 }; }],
    ['no statement of what is removed', /what right results/, (s) => { delete record(s, 'own-page').removes; }],
    ['a passage with no speaker', /lacks speaker/, (s) => { delete record(s, 'own-page').passages[1].speaker; }],
    ['a passage left unread', /does not cover Romans/, (s) => { record(s, 'own-page').passages.pop(); }],
    ['a one-word key with no collisions', /share its one-word key/, (s) => { delete record(s, 'lead-page').collisions; }],
    ['an unanswered page question', /pageQuestion/, (s) => { delete record(s, 'approved-page').pageAnswer; }],
    ['an unread declaration', /replacesTheme declaration/, (s) => { record(s, 'approved-page').declarations[0].reader = ''; }],
    ['an approval no file holds', /no approved file holds/, (s) => { record(s, 'approved-page').approved.page = 'I9'; }],
    ['an approval whose hash is not the file\'s', /sha256 that is not/, (s) => { record(s, 'approved-page').approved.sha256 = '0'.repeat(64); }],
    ['an approved search registered as one of our own', /does not claim page I1/, (s) => {
      const { readers, declarations, pageAnswer } = record(s, 'approved-page');
      s.records.entries[0] = {
        id: 'approved-page', readers, declarations, pageAnswer, removes: 'none', subject: 'w', page: 'w',
        measured: { database: 'd', part: 'a', verse: 'v', position: 1 },
        passages: entry(s, 'approved-page').passages.map((range: string) => ({ range, warrant: 'w', point: 'p', speaker: 's', kind: 'k', extent: 'e' })),
      };
    }],
    ['a condition broken by a verse inside a passage', /own first 3/, (s) => {
      entry(s, 'approved-page').passages.unshift(entry(s, 'approved-page').passages.pop());
      entry(s, 'approved-page').conditions[0].refs = ['Hebrews 6:4'];
    }],
    ...['Hebrews 6', 'Hebrews 6:4 - 6', 'Heb 6:4', 'Psalm 34:18'].map((ref): [string, RegExp, (s: ReturnType<typeof healthy>) => void] => [
      `a condition on "${ref}", which it cannot match`, /matches no passage or follower/, (s) => { entry(s, 'approved-page').conditions[0].refs = [ref]; },
    ]),
    ['an approved page shown in another mode', /its mode is not that page's/, (s) => {
      entry(s, 'approved-page').mode = 'lead'; answer(s, 'approved-page').mode = 'lead';
    }],
    ['a follower under a theme the approved page does not give it', /names another theme than the one approved/, (s) => {
      answer(s, 'lead-page').follow = [{ range: 'Acts 4:11', theme: 'grief' }];
    }],
    ['a follower the approved page does not have', /follows are not the ones approved/, (s) => {
      entry(s, 'approved-page').follows = ['Numbers 25:17']; answer(s, 'approved-page').follow = ['Numbers 25:17'];
    }],
    ['an approval for other passages', /not that page's/, (s) => {
      for (const list of [entry(s, 'approved-page').passages, answer(s, 'approved-page').passages]) list.splice(1, 1);
    }],
    ['an approval for another search', /was not approved for/, (s) => {
      entry(s, 'approved-page').queries.push('my dog left'); answer(s, 'approved-page').keys.push('my dog left');
    }],
    ['an approved page under fewer families', /families are not/, (s) => { entry(s, 'approved-page').families = []; }],
  ])('fails on %s', (_name, message, edit) => {
    // No base: these are faults of the state itself.
    expect(lint(edit, null).join('\n')).toMatch(message);
  });

  /** Rewrites the approved file of a state, and the hash its records give for it. */
  const reapprove = (state: ReturnType<typeof healthy>, edit: (file: Json) => void): void => {
    const file = JSON.parse(state.frozen.get(APPROVED)!.toString('utf8'));
    edit(file);
    const bytes = Buffer.from(JSON.stringify(file));
    state.frozen.set(APPROVED, bytes);
    for (const each of state.records.entries) if (each.approved !== undefined) each.approved.sha256 = createHash('sha256').update(bytes).digest('hex');
  };
  /** As `lint`, with the base's frozen files the state's own: a fault of the state, not a changed frozen file. */
  const lintOwn = (edit: (state: ReturnType<typeof healthy>) => void): string => {
    const state = healthy();
    edit(state);
    return lintRegister({ ...state, baseRegister: null, baseFrozen: state.frozen, normalize: normalizedPhrase }).join('\n');
  };
  const stayTable = (file: Json): void => { file.stay = [{ page: 'I1', ref: 'Hebrews 6:4-6', row: 'Hebrews 6:4-6', why: 'his answer' }]; };

  it('holds every stay line of an approved page to the newest approved stay table (amendment B2.1)', () => {
    expect(lintOwn((s) => reapprove(s, stayTable))).toBe('');
    // Google's finding 5: a stay added to an approved page, with a changes line that names it, lifted a family bar unseen.
    expect(lintOwn((s) => {
      reapprove(s, stayTable);
      entry(s, 'lead-page').stay = [{ ref: 'Numbers 25:17-18', why: 'it prints the word' }];
      s.register.changes.push({ id: 'lead-page', field: 'stay', why: 'kept', date: '2026-12-31' });
    })).toMatch(/"lead-page": its record claims page W1, but its stay lines are not the 0 the approved stay table gives that page/);
    expect(lintOwn((s) => { reapprove(s, stayTable); entry(s, 'approved-page').stay[0].why = 'another reason'; })).toMatch(/stay lines are not the 1 the approved/);
    expect(lintOwn((s) => { reapprove(s, stayTable); entry(s, 'approved-page').stay = []; })).toMatch(/stay lines are not the 1 the approved/);
    expect(lintOwn((s) => reapprove(s, (file) => { file.stay = [{ page: 'I1', ref: 'Hebrews 6:4-6' }]; }))).toMatch(/stay table lacks its page, its reference or its reason/);
    // A later file's table takes the place of an earlier one, whole.
    const later = (s: ReturnType<typeof healthy>, stay: Json[]) => {
      reapprove(s, stayTable);
      s.frozen.set('ontology/aliases/approved/pages-later.json', Buffer.from(JSON.stringify({ approved: '2026-12-31', stay, pages: [] })));
    };
    expect(lintOwn((s) => later(s, []))).toMatch(/stay lines are not the 0 the approved/);
    expect(lintOwn((s) => { later(s, []); entry(s, 'approved-page').stay = []; })).not.toMatch(/stay lines/);
  });

  it('holds opposite words, and the passage of a follower\'s theme, to the approved page (amendment B2.1)', () => {
    expect(lintOwn((s) => { answer(s, 'lead-page').oppositeWords = [{ form: 'worthy', why: 'the opposite' }]; })).toMatch(/oppositeWords are not the ones approved/);
    const wider = (s: ReturnType<typeof healthy>, themeRange: string | undefined) => {
      reapprove(s, (file) => { file.pages[1].follows = [{ range: 'Acts 4:11-12', theme: 'grief', themeRange: 'Acts 4:11' }]; });
      entry(s, 'lead-page').follows = ['Acts 4:11-12'];
      answer(s, 'lead-page').follow = [{ range: 'Acts 4:11-12', theme: 'grief', ...(themeRange === undefined ? {} : { themeRange }) }];
      record(s, 'lead-page').themes = [{ range: 'Acts 4:11-12', concept: 'grief', readers: ['session one', 'session two'] }];
    };
    expect(lintOwn((s) => wider(s, 'Acts 4:11'))).toBe('');
    expect(lintOwn((s) => wider(s, 'Acts 4:12'))).toMatch(/names another passage of its theme than the one approved/);
    expect(lintOwn((s) => wider(s, undefined))).toMatch(/names another passage of its theme than the one approved/);
  });

  it('wants every approved page that stands to be claimed once, with every search it owns (amendment B2.2)', () => {
    // Codex's row: an approved page deleted from the answers, the register and the records together.
    expect(lintOwn((s) => {
      for (const list of [s.register.harm, s.answers.answers, s.records.entries]) list.splice(list.findIndex((each: Json) => each.id === 'approved-page'), 1);
    })).toMatch(/approved page I1 \(2026-12-29 I1\) is claimed by 0 records, expected 1/);
    expect(lintOwn((s) => reapprove(s, (file) => { file.pages[0].searches.push('My daughter left'); })))
      .toMatch(/approved page I1 \(2026-12-29 I1\) owns "my daughter left", which "approved-page" does not answer/);
    expect(lintOwn((s) => { s.records.entries.push({ ...record(s, 'approved-page'), id: 'own-page' }); })).toMatch(/is claimed by 2 records/);
    // A page a later one replaced is not looked for; the one that stands is.
    const replacedBy = (s: ReturnType<typeof healthy>) => s.frozen.set('ontology/aliases/approved/pages-later.json', Buffer.from(JSON.stringify({
      approved: '2026-12-31', pages: [{ id: 'I1', supersedes: '2026-12-29 I1', families: ['first-family'], searches: ['My son left'], passages: ['Luke 15:11-32'] }],
    })));
    expect(lintOwn(replacedBy)).toMatch(/approved page I1 \(2026-12-31 I1\) is claimed by 0 records/);
    expect(lintOwn(replacedBy)).not.toMatch(/\(2026-12-29 I1\) is claimed/);
  });

  it('holds a chosen passage to the theme and same-subject mark its approved page states (amendment B2.3)', () => {
    const themed = (s: ReturnType<typeof healthy>, written: Json) => {
      reapprove(s, (file) => { file.pages[0].passages[0] = { range: 'Luke 15:11-32', theme: 'prodigal', sameSubject: true }; });
      answer(s, 'approved-page').passages[0] = { range: 'Luke 15:11-32', ...written };
      record(s, 'approved-page').themes = written.theme === undefined ? [] : [{ range: 'Luke 15:11-32', concept: written.theme, readers: ['session one', 'session two'] }];
    };
    expect(lintOwn((s) => themed(s, { theme: 'prodigal', sameSubject: true }))).toBe('');
    expect(lintOwn((s) => themed(s, { sameSubject: true }))).toMatch(/Luke 15:11-32 does not name the theme approved with it/);
    expect(lintOwn((s) => themed(s, { theme: 'prodigal' }))).toMatch(/Luke 15:11-32 does not carry the same-subject mark approved with it/);
  });

  it('wants two readers behind every theme a result names', () => {
    const named = (themes: unknown, passage: object = { theme: 'vengeance' }) => lint((state) => {
      Object.assign(answer(state, 'own-page').passages[1], passage);
      record(state, 'own-page').themes = themes;
    }).join('\n');
    const line = { range: 'Romans 12:19-21', concept: 'vengeance', readers: ['session one', 'session two'] };
    const widened = { sameSubject: true, warrant: { anchor: { concept: 'vengeance', range: 'Romans 12:19' } } };
    for (const passage of [{ theme: 'vengeance' }, widened]) {
      expect(named([line], passage)).toBe('');
      expect(named(undefined, passage)).toMatch(/confirming theme "vengeance"/);
      expect(named([{ ...line, readers: ['session one', 'session one'] }], passage)).toMatch(/confirming theme/);
      expect(named([{ ...line, readers: ['session one', 'a passer-by'] }], passage)).toMatch(/confirming theme/);
      expect(named([{ ...line, range: 'Matthew 5:43-48' }], passage)).toMatch(/confirming theme/);
      expect(named([{ ...line, concept: 'enemies' }], passage)).toMatch(/confirming theme/);
    }
    // The other way round: a reason taken off a result is as visible as one put on it.
    expect(named([line], {})).toMatch(/confirms theme "vengeance" for Romans 12:19-21, which its answer no longer names/);
    expect(named([line], { ...widened, sameSubject: undefined })).toMatch(/no longer names/);
    expect(named([line, { ...line, range: 'Matthew 5:43-48' }])).toMatch(/confirms theme "vengeance" for Matthew 5:43-48/);
  });

  it('fails when the curly-apostrophe form of a search misses its key', () => {
    const straightOnly = (text: string) => text.toLowerCase().replaceAll("'", '').replace(/[^a-z ]/g, ' ').split(/ +/).filter(Boolean).join(' ');
    expect(lint(() => undefined, null, straightOnly).join('\n')).toMatch(/misses its key/);
    expect(lint(() => undefined, null)).toEqual([]);
  });

  it('fails on every guarded change, until a new changes line names that field', () => {
    const edits: Record<string, (target: Json, state: ReturnType<typeof healthy>) => void> = {
      barred: (target) => { target.barred = []; },
      families: (target) => { target.families = ['first-family']; },
      negatives: (target) => { target.negatives = []; },
      conditions: (target) => { target.conditions = []; },
      pageQuestion: (target, state) => { target.pageQuestion = 'why?'; record(state, 'own-page').pageAnswer = 'a'; },
      stay: (target) => { target.stay = [{ ref: 'Numbers 25:17-18', why: 'x' }]; },
      follows: (target, state) => { target.follows = []; answer(state, 'own-page').follow = []; },
      passages: (target, state) => {
        target.passages = ['Matthew 5:43-48'];
        answer(state, 'own-page').passages.pop();
        record(state, 'own-page').passages.pop();
      },
      mode: () => undefined, // The base's own mode is the other one, below: a new word's page needs an approval of its own.
    };
    const base = healthy().register;
    base.harm[1].follows = ['Acts 4:11'];
    for (const [field, edit] of Object.entries(edits)) {
      base.harm[1].mode = field === 'mode' ? 'lead' : 'only';
      const change = (line?: object) => lint((state) => {
        const target = entry(state, 'own-page');
        target.follows = ['Acts 4:11'];
        answer(state, 'own-page').follow = ['Acts 4:11'];
        edit(target, state);
        if (line) state.register.changes.push(line);
      }, base);
      expect(change(), field).toEqual([expect.stringContaining(`"own-page": ${field} changed`)]);
      expect(change({ id: 'own-page', what: ['other'], reason: 'r' }), field).toHaveLength(1);
      expect(change({ id: 'own-page', what: [field] }).length, field).toBeGreaterThan(0);
      expect(change({ id: 'own-page', what: [field], reason: 'r' }), field).toEqual([]);
    }
  });

  it('does not accept a changes line the base already had, nor a rewritten history', () => {
    const old = { id: 'own-page', what: ['barred'], reason: 'an earlier change' };
    const base = healthy().register;
    base.changes = [old];
    const weaken = (changes: object[]) => lint((state) => {
      entry(state, 'own-page').barred = [];
      state.register.changes = changes;
    }, base).join('\n');
    expect(weaken([old])).toMatch(/barred changed without a new changes line/);
    expect(weaken([{ ...old, reason: 'edited' }])).toMatch(/append only/);
    expect(weaken([old, { ...old, reason: 'a new reason' }])).toBe('');
  });

  it('lets an entry or a query go only by retiring it in the same change', () => {
    const drop = (retired: object[], base = healthy().register) => lint((state) => {
      state.register.harm.splice(1, 1); state.answers.answers.splice(1, 1); state.records.entries.splice(1, 1);
      state.register.retired = retired;
    }, base).join('\n');
    expect(drop([])).toMatch(/entry "own-page" is gone/);
    expect(drop([{ id: 'own-page' }])).toMatch(/gives no reason/);
    expect(drop([{ id: 'own-page', reason: 'r' }])).toBe('');
    const base = healthy().register;
    base.retired = [{ id: 'own-page', reason: 'r' }];
    expect(drop(base.retired, base)).toMatch(/entry "own-page" is gone/);

    const rename = (retired: object[], changes: object[]) => lint((state) => {
      entry(state, 'own-page').queries = ['other words']; answer(state, 'own-page').keys = ['other words'];
      Object.assign(state.register, { retired, changes });
    }).join('\n');
    const line = { id: 'own-page', what: ['queries'], reason: 'r' };
    expect(rename([], [line])).toMatch(/query .* is gone/);
    expect(rename([{ query: "how to treat god's enemies", reason: 'r' }], [])).toMatch(/queries changed/);
    expect(rename([{ query: "how to treat god's enemies", reason: 'r' }], [line])).toBe('');
  });

  it('counts a mustInclude verse inside a longer passage, as the gate does', () => {
    expect(lint((state) => { entry(state, 'own-page').conditions[0].mustInclude = ['Matthew 5:44']; }, null)).toEqual([]);
    expect(parseSpan('Matthew 5:43-6:1')).toEqual({ book: 'Matthew', start: 5043, end: 6001 });
    for (const bad of ['Psalms 88', 'Matthew 5:48-43', 'words', '']) expect(parseSpan(bad), bad).toBeNull();
  });

  it('keeps a search guarded when its entry is renamed or it moves to another', () => {
    const line = (...what: string[]) => ({ id: 'new-name', what, reason: 'r' });
    // Retire "own-page" as renamed and register its search under a new id.
    const rename = (changes: object[], edit: (target: Json) => void) => lint((state) => {
      for (const each of [entry(state, 'own-page'), answer(state, 'own-page'), record(state, 'own-page')]) each.id = 'new-name';
      edit(state.register.harm[1]);
      Object.assign(state.register, { retired: [{ id: 'own-page', reason: 'renamed' }], changes });
    });
    expect(rename([], () => undefined)).toEqual([]);
    const weaker = (target: Json) => { target.barred = []; target.conditions = []; };
    expect(rename([], weaker)).toEqual([
      expect.stringContaining('"new-name" took a search of "own-page" with another barred'),
      expect.stringContaining('"new-name" took a search of "own-page" with another conditions'),
    ]);
    expect(rename([line('barred')], weaker)).toEqual([expect.stringContaining('another conditions')]);
    expect(rename([line('barred', 'conditions')], weaker)).toEqual([]);

    // Split one search off into a new, weaker entry while the old one stays.
    const base = healthy();
    entry(base, 'own-page').queries.push('second search');
    const split = lint((state) => {
      const weak = { ...entry(state, 'own-page'), id: 'new-name', queries: ['second search'], barred: [] };
      state.register.harm.push(weak);
      state.answers.answers.push({ ...answer(state, 'own-page'), id: 'new-name', keys: ['second search'] });
      state.records.entries.push({ ...record(state, 'own-page'), id: 'new-name' });
      state.register.changes = [{ id: 'own-page', what: ['queries'], reason: 'split' }];
    }, base.register);
    expect(split).toEqual([expect.stringContaining('another barred')]);
  });

  it('refuses a base that is not a register, rather than reading it as empty', () => {
    const { harm, ...rest } = healthy().register;
    for (const base of [{ ...rest, entries: harm }, { ...rest, harm: {} }, { ...rest, harm: [null] }, [], 'x']) {
      expect(lint(() => undefined, base)).toEqual([expect.stringContaining('at the base commit is not a register')]);
    }
  });

  it('refuses a second approved page for the same name or the same search, unless it names the page it replaces', () => {
    // `claimed`: the page also has its entry, answer and record, as every approved page that stands must (amendment B2.2).
    const second = (page: object, approved = '2026-12-30', claimed = false) => lint((state) => {
      const file = Buffer.from(JSON.stringify({
        approved, pages: [{ id: 'Z1', families: ['first-family'], searches: ['another search'], passages: ['John 3:16'], ...page }],
      }));
      state.frozen.set('ontology/aliases/approved/pages-2.json', file);
      if (!claimed) return;
      state.register.harm.push({ id: 'second-page', families: ['first-family'], mode: 'only', queries: ['another search'], passages: ['John 3:16'], barred: [], negatives: [] });
      state.answers.answers.push({ id: 'second-page', mode: 'only', keys: ['another search'], passages: [{ range: 'John 3:16' }] });
      state.records.entries.push({ id: 'second-page', readers: ['session one', 'session two'], approved: { date: approved, page: 'Z1', sha256: createHash('sha256').update(file).digest('hex') } });
    }).join('\n');
    expect(second({}, undefined, true)).toBe('');
    expect(second({ id: 'I1' }, '2026-12-29')).toMatch(/already defined by/);
    expect(second({ searches: ['MY SON, left'] })).toMatch(/already answered by page I1/);
    expect(second({ searches: ['my son left'], supersedes: '2026-12-29 I2' })).toMatch(/already answered by page I1/);
    // Named, it takes the search over, and the entry must then follow it.
    const replaced = second({ searches: ['my son left'], supersedes: '2026-12-29 I1' });
    expect(replaced).not.toMatch(/already answered/);
    expect(replaced).toMatch(/does not claim page Z1/);
    // A search it no longer lists is free for another page, and only then.
    const freed = (searches: string[]) => second({ supersedes: '2026-12-29 I1', searches, passages: ['John 3:16'] });
    expect(freed(['my son left', 'the rest'])).toMatch(/does not claim page Z1/);
    const moved = lint((state) => {
      state.frozen.set('ontology/aliases/approved/pages-2.json', Buffer.from(JSON.stringify({
        approved: '2026-12-30', pages: [
          { id: 'Z1', families: ['first-family'], searches: ['the rest'], passages: ['John 3:16'], supersedes: '2026-12-29 I1' },
          { id: 'Z2', families: ['first-family'], searches: ['my son left'], passages: ['John 3:16'] },
        ],
      })));
    }).join('\n');
    expect(moved).not.toMatch(/already answered/);
    expect(moved).toMatch(/does not claim page Z2/);
  });

  it('refuses any change to a frozen input, and its disappearance', () => {
    for (const path of [APPROVED, ANCHORS, TORREY]) {
      expect(lint((state) => { state.frozen.set(path, Buffer.from(`${state.frozen.get(path)!.toString()} `)); })).toContain(`frozen input ${path} changed`);
      expect(lint((state) => { state.frozen.delete(path); }).join('\n')).toContain(`frozen input ${path} is gone`);
    }
    expect(lint((state) => { state.frozen.set('docs/research/torrey-topical/new.json', Buffer.from('1')); })).toEqual([]);
  });

  it('fails when an approved page falls under no family', () => {
    expect(lint((state) => {
      const pages = JSON.parse(state.frozen.get(APPROVED)!.toString());
      pages.pages[0].families = [];
      state.frozen.set(APPROVED, Buffer.from(JSON.stringify(pages)));
    }, null).join('\n')).toMatch(/falls under no guard family/);
  });
});

/** Amendment B1.4: what a page returns is held to the base commit through the page snapshot. */
describe('the page snapshot against the base commit', () => {
  const rows = (label: string) => [{ reference: 'Psalms 139:13-14', score: 2, reasons: [{ label, provenance: null }], verses: [] }];
  const snapshotOf = (label = 'Chosen for this search') => ({
    pages: { 'approved-page': rows('Chosen for this search'), 'own-page': rows('Chosen for this search'), 'lead-page': rows(label) },
  });
  const lintWith = (snapshot: Json | null, baseSnapshot: Json | null, edit: (state: ReturnType<typeof healthy>) => void = () => {}) => {
    const state = healthy();
    edit(state);
    return lintRegister({ ...state, baseRegister: healthy().register, baseFrozen: healthy().frozen, normalize: normalizedPhrase, snapshot, baseSnapshot });
  };

  it('passes the first snapshot, as it passes the first register, and an unchanged one', () => {
    expect(lintWith(snapshotOf(), null)).toEqual([]);
    expect(lintWith(snapshotOf(), snapshotOf())).toEqual([]);
    // Neither given: the snapshot is not part of this comparison.
    expect(lint(() => {})).toEqual([]);
  });

  it('refuses a snapshot that was at the base commit and is gone, or is no longer one', () => {
    for (const gone of [null, {}, { pages: [] }]) {
      expect(lintWith(gone, snapshotOf()).join('\n')).toContain('eval/baselines/pages.snapshot.json is at the base commit and is now missing or is not a page snapshot');
    }
    // With no register at the base either, a snapshot there still may not vanish.
    const state = healthy();
    expect(lintRegister({ ...state, baseRegister: null, baseFrozen: state.frozen, normalize: normalizedPhrase, snapshot: null, baseSnapshot: snapshotOf() }).join('\n'))
      .toContain('is now missing or is not a page snapshot');
  });

  it('refuses a page whose rows changed, though no field of the register did, until a changes line names it', () => {
    const failure = 'page "lead-page": its rows in eval/baselines/pages.snapshot.json differ from the base commit without a new changes line {id: "lead-page", what: ["page"], reason}';
    expect(lintWith(snapshotOf('Chosen for this search.'), snapshotOf())).toEqual([failure]);
    // A line for another page, or one with no reason, does not answer for this one.
    expect(lintWith(snapshotOf('Chosen for this search.'), snapshotOf(), (state) => {
      state.register.changes.push({ id: 'own-page', what: ['page'], reason: 'its label was reworded' });
    })).toEqual([failure]);
    expect(lintWith(snapshotOf('Chosen for this search.'), snapshotOf(), (state) => {
      state.register.changes.push({ id: 'lead-page', what: ['page'], reason: 'the label of its theme was reworded' });
    })).toEqual([]);
    // A page that lost its rows, and one whose rows appeared for an entry the base already had.
    const without = { pages: { 'approved-page': snapshotOf().pages['approved-page'], 'own-page': snapshotOf().pages['own-page'] } };
    expect(lintWith(without, snapshotOf())).toEqual([failure]);
    expect(lintWith(snapshotOf(), without)).toEqual([failure]);
  });

  it('takes only a line that says the page changed: not one about another field, one with no what, or a retired line while the page stands', () => {
    const failure = 'page "lead-page": its rows in eval/baselines/pages.snapshot.json differ from the base commit without a new changes line {id: "lead-page", what: ["page"], reason}';
    const changedWith = (line: Json, history: 'changes' | 'retired' = 'changes') =>
      lintWith(snapshotOf('Chosen for this search.'), snapshotOf(), (state) => { state.register[history].push(line); });
    expect(changedWith({ id: 'lead-page', what: ['conditions'], reason: 'a condition was reworded' })).toEqual([failure]);
    expect(changedWith({ id: 'lead-page', reason: 'something changed' })).toEqual([failure]);
    expect(changedWith({ id: 'lead-page', what: 'page', reason: 'not a list' })).toEqual([failure]);
    expect(changedWith({ id: 'lead-page', what: ['conditions', 'page'], reason: 'a condition and the label of its theme were reworded' })).toEqual([]);
    // The page still stands in the register, so a retired line with its id explains nothing.
    expect(changedWith({ id: 'lead-page', reason: 'retired' }, 'retired')).toEqual([failure]);
    // A page that is gone from the register and from the snapshot is answered for by its retired line.
    const gone = { pages: { 'approved-page': snapshotOf().pages['approved-page'], 'own-page': snapshotOf().pages['own-page'] } };
    const retire = (state: ReturnType<typeof healthy>) => {
      state.register.harm = state.register.harm.filter((each: { id: string }) => each.id !== 'lead-page');
      state.register.retired.push({ id: 'lead-page', reason: 'the page was withdrawn' });
    };
    expect(lintWith(gone, snapshotOf(), retire).filter((line) => line.includes('pages.snapshot.json'))).toEqual([]);
  });
});

/** B2-C1: the themes of an approved page's chosen passages are the ones the declarations give, as a second reader read them. */
describe('the themes of an approved page against the declarations', () => {
  const read = (pages: Json) => {
    const text = JSON.stringify({ pages });
    const sha256 = createHash('sha256').update(text).digest('hex');
    return {
      parsed: { pages }, sha256, reading: { sha256, reader: 'second reader', review: 'reviews/reading.md' },
      reviewExists: true, reviewText: `read: the declarations at sha256 ${sha256}`,
    };
  };
  /** The warrant every chosen passage of the approved page I1 carries: that page's approval and nothing else. */
  const OWN = { maintainer: { approved: '2026-12-29', page: 'I1' } };
  /** The approved page I1 with the theme of its first passage declared, held at the base and named in the answer and the record. */
  const themed = (edit: (state: ReturnType<typeof healthy>) => void = () => {}, declarations: Json = read({ I1: { themes: ['backsliding'] }, W1: {} })) => {
    const state = healthy();
    state.frozen.set(ANCHORS, Buffer.from(JSON.stringify([{ concept: 'backsliding', range: 'Luke 15:11-32' }, { concept: 'grief', range: 'Luke 15:4-7' }])));
    answer(state, 'approved-page').passages[0] = { range: 'Luke 15:11-32', warrant: OWN, theme: 'backsliding' };
    record(state, 'approved-page').themes = [{ range: 'Luke 15:11-32', concept: 'backsliding', readers: ['session one', 'session two'] }];
    const base = { register: structuredClone(state.register), frozen: new Map(state.frozen) };
    edit(state);
    return lintRegister({ ...state, baseRegister: base.register, baseFrozen: base.frozen, normalize: normalizedPhrase, declarations }).join('\n');
  };

  it('passes where answer, record and declarations agree', () => {
    expect(themed()).toBe('');
  });

  it('refuses a theme dropped, changed or added in the answer and its record together', () => {
    // Google's finding 11.1: the theme goes from the answer and from the record in one change.
    expect(themed((s) => {
      answer(s, 'approved-page').passages[0] = { range: 'Luke 15:11-32', warrant: OWN };
      record(s, 'approved-page').themes = [];
    })).toMatch(/"approved-page": its record claims page I1, but Luke 15:11-32 names no theme where the declarations as read give "backsliding"/);
    expect(themed((s) => {
      answer(s, 'approved-page').passages[0] = { range: 'Luke 15:11-32', warrant: OWN, theme: 'grief' };
      record(s, 'approved-page').themes = [{ range: 'Luke 15:11-32', concept: 'grief', readers: ['session one', 'session two'] }];
    })).toMatch(/Luke 15:11-32 names theme "grief" where the declarations as read give "backsliding"/);
    // A theme the declarations do not give the page, though the base holds that passage for it.
    expect(themed((s) => {
      answer(s, 'approved-page').passages[1] = { range: 'Luke 15:4-7', warrant: OWN, theme: 'grief' };
      record(s, 'approved-page').themes.push({ range: 'Luke 15:4-7', concept: 'grief', readers: ['session one', 'session two'] });
    })).toMatch(/Luke 15:4-7 names theme "grief" where the declarations as read give none/);
  });

  it('refuses declarations that are not the ones read, or that leave the page out', () => {
    const changed = read({ I1: {}, W1: {} });
    // Changed after the reading: the record still names the earlier bytes.
    expect(themed(() => {}, { ...changed, reading: read({ I1: { themes: ['backsliding'] }, W1: {} }).reading }))
      .toMatch(/crisis-page-declarations\.yaml is not the file its reading record names/);
    expect(themed(() => {}, read({ W1: {} }))).toMatch(/claims page I1, which docs\/rulings\/crisis-page-declarations\.yaml does not declare/);
    expect(themed(() => {}, { parsed: null, sha256: null, reading: null, reviewExists: false, reviewText: null })).toMatch(/is missing or declares no pages/);
    expect(themed(() => {}, { ...read({ I1: { themes: ['backsliding'] }, W1: {} }), reviewExists: false, reviewText: null })).toMatch(/which is not in the repository/);
    expect(themed(() => {}, { ...read({ I1: { themes: ['backsliding'] }, W1: {} }), reading: { sha256: 'x' } })).toMatch(/must say which declarations were read/);
  });

  it('refuses a reading that does not name the declarations it read (B2-C7)', () => {
    // The digest in the record was renewed and the reading left as it was: the reader named there never saw these bytes.
    const renewed = read({ I1: { themes: ['backsliding'] }, W1: {} });
    expect(themed(() => {}, { ...renewed, reviewText: `read: the declarations at sha256 ${read({ I1: {}, W1: {} }).sha256}` }))
      .toMatch(/names the reading reviews\/reading\.md, which does not name the declarations it read by their sha256/);
    expect(themed(() => {}, { ...renewed, reviewText: 'read' })).toMatch(/does not name the declarations it read by their sha256/);
  });

  it('refuses the record, or any file that is no written review, as the reading (B2-C9)', () => {
    const renewed = read({ I1: { themes: ['backsliding'] }, W1: {} });
    for (const review of ['docs/rulings/crisis-page-declarations.reading.json', 'docs/rulings/crisis-page-declarations.yaml', 'reviews/reading.txt']) {
      expect(themed(() => {}, { ...renewed, reading: { ...renewed.reading, review }, reviewText: `sha256 ${renewed.sha256}` }), review)
        .toMatch(/which is not a written reading \(a \.md file, apart from the record and the declarations\)/);
    }
  });

  it('refuses a same-subject mark or another warrant on a chosen passage of an approved page (B2-C6)', () => {
    // A passage with no theme of its own, credited to a theme by the other route, with the record line beside it.
    expect(themed((s) => {
      answer(s, 'approved-page').passages[1] = { range: 'Luke 15:4-7', sameSubject: true, warrant: { anchor: { concept: 'grief', range: 'Luke 15:4-7' } } };
      record(s, 'approved-page').themes.push({ range: 'Luke 15:4-7', concept: 'grief', readers: ['session one', 'session two'] });
    })).toMatch(/claims page I1, but Luke 15:4-7 carries a same-subject mark, which no approved page states/);
    // A false approval: another day, another page, or something added beside it.
    for (const warrant of [
      { maintainer: { approved: '2026-12-30', page: 'I1' } }, { maintainer: { approved: '2026-12-29', page: 'W1' } },
      { ...OWN, anchor: { concept: 'grief', range: 'Luke 15:4-7' } }, undefined,
    ]) {
      expect(themed((s) => { answer(s, 'approved-page').passages[1] = { range: 'Luke 15:4-7', warrant }; }))
        .toMatch(/claims page I1, but the warrant of Luke 15:4-7 is not that page's approval and nothing else/);
    }
  });
});

/** B2-C1 to C4 on the repository's own files, held against themselves as the base: the audits' mutations are each red. */
describe('the lint on the repository\'s own files', () => {
  const ROOT = join(import.meta.dirname, '..', '..');
  const text = (path: string) => readFileSync(join(ROOT, ...path.split('/')), 'utf8').replaceAll('\r\n', '\n');
  const walk = (path: string): string[] => (statSync(join(ROOT, ...path.split('/'))).isDirectory()
    ? readdirSync(join(ROOT, ...path.split('/'))).sort().flatMap((name) => walk(`${path}/${name}`)) : [path]);
  /** The newest approved file, which carries the stay table in force. */
  const NEWEST = 'ontology/aliases/approved/crisis-pages-2026-12-31b-four-searches.json';
  const real = () => {
    const frozen = new Map(FROZEN_PATHS.flatMap(walk).map((path) => [path, readFileSync(join(ROOT, ...path.split('/')))] as [string, Buffer]));
    const reading = JSON.parse(text(DECLARATIONS_READING_PATH)) as { sha256: string; reader: string; review: string };
    return {
      register: JSON.parse(text(REGISTER_PATH)) as Json, answers: parseYaml(text(ANSWERS_PATH)) as Json, records: parseYaml(text(RECORDS_PATH)) as Json,
      frozen, snapshot: JSON.parse(text(SNAPSHOT_PATH)) as Json,
      declarations: {
        parsed: parseYaml(text(DECLARATIONS_PATH)) as Json, sha256: createHash('sha256').update(text(DECLARATIONS_PATH), 'utf8').digest('hex'),
        reading, reviewExists: true, reviewText: text(reading.review),
      },
    };
  };
  const base = real();
  const lintReal = (edit: (state: ReturnType<typeof real>) => void = () => {}) => {
    const state = real();
    edit(state);
    return lintRegister({ ...state, baseRegister: base.register, baseFrozen: base.frozen, baseSnapshot: base.snapshot, normalize: normalizedPhrase });
  };
  const answerOf = (state: ReturnType<typeof real>, id: string): Json => state.answers.answers.find((each: Json) => each.id === id);
  const recordOf = (state: ReturnType<typeof real>, id: string): Json => state.records.entries.find((each: Json) => each.id === id);
  const entryOf = (state: ReturnType<typeof real>, id: string): Json => state.register.harm.find((each: Json) => each.id === id);

  it('passes as committed, and the reading record names the committed declarations and a filed reading', () => {
    expect(lintReal()).toEqual([]);
    expect(base.declarations.reading.sha256).toBe(base.declarations.sha256);
    expect(statSync(join(ROOT, ...base.declarations.reading.review.split('/'))).isFile()).toBe(true);
  });

  it('refuses a theme of crisis-a dropped or renamed in the answers and the record together, and every theme dropped at once', () => {
    const themedAt = (state: ReturnType<typeof real>) => answerOf(state, 'crisis-a').passages.findIndex((passage: Json) => passage.theme !== undefined);
    expect(themedAt(base)).toBeGreaterThanOrEqual(0);
    const dropped = lintReal((state) => {
      const passage = answerOf(state, 'crisis-a').passages[themedAt(state)];
      recordOf(state, 'crisis-a').themes = recordOf(state, 'crisis-a').themes.filter((line: Json) => line.range !== passage.range);
      delete passage.theme;
    });
    expect(dropped).toEqual([expect.stringMatching(/"crisis-a": its record claims page A, but .+ names no theme where the declarations as read give "/)]);
    const renamed = lintReal((state) => {
      const passage = answerOf(state, 'crisis-a').passages[themedAt(state)];
      for (const line of recordOf(state, 'crisis-a').themes) if (line.range === passage.range) line.concept = 'grief-and-loss';
      passage.theme = 'grief-and-loss';
    });
    expect(renamed).toEqual([expect.stringMatching(/"crisis-a": its record claims page A, but .+ names theme "grief-and-loss" where the declarations as read give "/)]);
    const every = lintReal((state) => {
      for (const each of state.answers.answers) {
        const own = recordOf(state, each.id);
        if (own?.approved === undefined) continue;
        for (const passage of each.passages) {
          if (passage.theme === undefined) continue;
          own.themes = own.themes.filter((line: Json) => line.range !== passage.range);
          delete passage.theme;
        }
      }
    });
    expect(every.length).toBeGreaterThan(20);
    expect(every.every((line) => /names no theme where the declarations as read give "/.test(line))).toBe(true);
  });

  it('refuses the declarations changed after their reading, whatever the importer then writes', () => {
    const failures = lintReal((state) => {
      delete state.declarations.parsed.pages.J3.themes;
      state.declarations.sha256 = createHash('sha256').update('the changed file').digest('hex');
    });
    expect(failures).toEqual([expect.stringContaining('is not the file its reading record names')]);
  });

  it('refuses the condition of crisis-h removed and a bar of treating-an-enemy lifted, with a base that holds the register (B2.4)', () => {
    expect(entryOf(base, 'crisis-h').conditions.length).toBeGreaterThan(0);
    expect(lintReal((state) => { entryOf(state, 'crisis-h').conditions = []; }))
      .toEqual([expect.stringContaining('"crisis-h": conditions changed without a new changes line')]);
    expect(entryOf(base, 'treating-an-enemy').barred.length).toBeGreaterThan(0);
    expect(lintReal((state) => { entryOf(state, 'treating-an-enemy').barred.pop(); }).join('\n'))
      .toContain('"treating-an-enemy": barred changed without a new changes line');
  });

  it('refuses a stay added to crisis-a, also where the newest approved table is renamed or is no list', () => {
    const add = (state: ReturnType<typeof real>) => {
      entryOf(state, 'crisis-a').stay = [...(entryOf(state, 'crisis-a').stay ?? []), { ref: 'Matthew 27:5', why: 'it prints the word' }];
    };
    expect(lintReal(add).join('\n')).toMatch(/"crisis-a": its record claims page A, but its stay lines are not the \d+ the approved stay table gives that page/);
    // Two approved files carry a stay table since the four searches (2026-12-31); the change is made to each, or the
    // earlier table would stand in for the newest.
    const table = (change: (file: Json) => void) => (state: ReturnType<typeof real>) => {
      const carrying = [...state.frozen.keys()].filter((path) => path.startsWith('ontology/aliases/approved/crisis-pages-')
        && (JSON.parse(state.frozen.get(path)!.toString('utf8')) as Json).stay !== undefined);
      expect(carrying).toContain(NEWEST);
      expect(carrying.sort().at(-1)).toBe(NEWEST);
      for (const path of carrying) {
        const file = JSON.parse(state.frozen.get(path)!.toString('utf8')) as Json;
        change(file);
        state.frozen.set(path, Buffer.from(JSON.stringify(file)));
      }
      add(state);
    };
    // Renamed: no approved file carries a table any more, and every page that keeps a barred verse says so.
    const renamed = lintReal(table((file) => { file.stays = file.stay; delete file.stay; })).join('\n');
    expect(renamed).toMatch(/"crisis-a": its record claims page A and keeps \d+ barred verse\(s\) on it, but no approved file carries a stay table/);
    const object = lintReal(table((file) => { file.stay = { lines: file.stay }; })).join('\n');
    expect(object).toContain(`${NEWEST}: its stay table is not a list`);
    expect(object).toMatch(/"crisis-a": its record claims page A and keeps \d+ barred verse/);
  });
});

describe('the approved files', () => {
  // Until they are on main the lint has nothing to compare them with, so their bytes are pinned here.
  const PINNED: [string, string][] = [
    ['crisis-pages-2026-12-29.json', '60d689369f0f73de51efd41482e0353438d99a55a45b48dbf9a8b893a71f42da'],
    ['crisis-pages-2026-12-29b-second-set.json', '60427f3f8ebe9c5bc574957471a1a51e4d1b5063fdce4da966865c26dd942599'],
    ['crisis-pages-2026-12-29c-amended.json', '4388ba0b04a8da2265e83ce4baf1644b505fedbd49377ca9edc422057ae3f5b5'],
    ['crisis-pages-2026-12-29d-third-set.json', '1163d37c4ce4b3cea7c43e9705674b3793bc87454239513c297f559eb2e352e4'],
    ['crisis-pages-2026-12-29e-word-pages.json', '9bdce8267377ddcfb44f9bb9b37ccfb24dd1a1e0f2ac83d730b93a1bb71623b8'],
    ['crisis-pages-2026-12-31-after-audits.json', '14ef2f214b02476f4fb5b2e0c0291dfb1cbfd39e0281bd73202f7e5094e4fa44'],
    ['crisis-pages-2026-12-31b-four-searches.json', 'aabe5ff8b6180c7c57b02cfd2c6adc0756a77a18e54d6392b064afe1a0f3ff60'],
    ['guard-families.json', '93d89aa2fb3a42184eeb6d8206d621cd2e5c43ddb51cd130bdb53e29b147e120'],
  ];
  it('are each pinned: a new approved file is not held by anything until its line is added here', () => {
    const held = readdirSync(join(import.meta.dirname, '..', '..', 'ontology', 'aliases', 'approved')).sort();
    expect(held).toEqual(PINNED.map(([name]) => name).sort());
  });
  it.each(PINNED)('%s is the approved file: by Jesse page by page, or under his standing approval once a separate critic had read it', (name, sha256) => {
    const content = readFileSync(join(import.meta.dirname, '..', '..', 'ontology', 'aliases', 'approved', name));
    expect(createHash('sha256').update(content).digest('hex')).toBe(sha256);
  });
});

describe('register lint against a git history', () => {
  const roots: string[] = [];
  afterEach(() => { for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true, maxRetries: 3 }); });

  function repository() {
    const root = mkdtempSync(join(tmpdir(), 'plan-lints-'));
    roots.push(root);
    const git = (...args: string[]) => execFileSync('git', [
      '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgsign=false', '-c', 'core.autocrlf=false', ...args,
    ], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    git('init', '-q', '-b', 'main');
    const write = (path: string, content: string | Buffer) => {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), content);
    };
    const save = (state: ReturnType<typeof healthy> | null, message: string): string => {
      if (state === null) write('README.md', message);
      else {
        write('eval/registers.json', JSON.stringify(state.register));
        write('ontology/aliases/answers.yaml', JSON.stringify(state.answers));
        write('docs/rulings/harm-register.yaml', JSON.stringify(state.records));
        for (const [path, content] of state.frozen) write(path, content);
        // The declarations as a second reader read them, and the record of that reading (B2-C1).
        const declarations = JSON.stringify({ pages: { I1: {}, W1: {} } });
        write(DECLARATIONS_PATH, declarations);
        const read = createHash('sha256').update(declarations).digest('hex');
        write('reviews/reading.md', `read: the declarations at sha256 ${read}`);
        write(DECLARATIONS_READING_PATH, JSON.stringify({ sha256: read, reader: 'second reader', review: 'reviews/reading.md' }));
      }
      git('add', '-A');
      git('commit', '-q', '-m', message);
      return git('rev-parse', 'HEAD');
    };
    return { root, git, save };
  }
  const weakened = (note: string) => {
    const state = healthy();
    entry(state, 'own-page').barred = [];
    state.register.note = note;
    return state;
  };

  it('reads a register absent from a base that resolves as empty', () => {
    const { root, save } = repository();
    const first = save(null, 'before the register');
    save(healthy(), 'the register');
    expect(lintRepository(root, first, normalizedPhrase)).toEqual([]);
  });

  it('refuses a base whose register is emptied, broken or deleted, whatever comes after', () => {
    for (const broken of ['null', '[]', '{}', '0', null]) {
      const { root, git, save } = repository();
      const honest = save(healthy(), 'good');
      if (broken === null) git('rm', '-q', 'eval/registers.json');
      else writeFileSync(join(root, 'eval/registers.json'), broken);
      git('add', '-A');
      git('commit', '-q', '-m', 'broken');
      const base = git('rev-parse', 'HEAD');
      save(weakened('restored'), 'restored, weakened');
      expect(lintRepository(root, base, normalizedPhrase), String(broken)).toEqual([expect.stringMatching(/at the base commit/)]);
      expect(lintRepository(root, honest, normalizedPhrase), String(broken)).toEqual([expect.stringContaining('barred changed')]);
    }
  });

  it('refuses a frozen file deleted in one push and changed on its return', () => {
    const { root, git, save } = repository();
    save(healthy(), 'good');
    git('rm', '-q', ANCHORS);
    git('commit', '-q', '-m', 'deleted');
    const base = git('rev-parse', 'HEAD');
    const state = healthy();
    state.frozen.set(ANCHORS, Buffer.from('[1, 2]'));
    save(state, 'returned');
    expect(lintRepository(root, base, normalizedPhrase)).toEqual([expect.stringContaining(`${ANCHORS} is absent at the base commit`)]);
  });

  /** B1-C3: the snapshot rule as CI runs it, read from the working tree and from the base commit. */
  describe('reads the page snapshot from the repository', () => {
    const SNAPSHOT = 'eval/baselines/pages.snapshot.json';
    const rows = (label: string) => [{ reference: 'Psalms 139:13-14', score: 2, reasons: [{ label, provenance: null }], verses: [] }];
    const pages = (label = 'Chosen for this search') => JSON.stringify({
      pages: { 'approved-page': rows('Chosen for this search'), 'own-page': rows('Chosen for this search'), 'lead-page': rows(label) },
    });
    const put = (root: string, content: string) => {
      mkdirSync(dirname(join(root, SNAPSHOT)), { recursive: true });
      writeFileSync(join(root, SNAPSHOT), content);
    };
    const named = (reason: string) => {
      const state = healthy();
      state.register.changes.push({ id: 'lead-page', what: ['page'], reason });
      return state;
    };

    it('passes the first snapshot and an unchanged one', () => {
      const { root, save } = repository();
      const before = save(healthy(), 'the register, no snapshot yet');
      put(root, pages());
      const first = save(healthy(), 'the first snapshot');
      expect(lintRepository(root, before, normalizedPhrase)).toEqual([]);
      expect(lintRepository(root, first, normalizedPhrase)).toEqual([]);
    });

    it('refuses rows that differ from the base commit until a changes line names the page', () => {
      const { root, save } = repository();
      put(root, pages());
      const base = save(healthy(), 'good');
      put(root, pages('Chosen for this search.'));
      save(healthy(), 'one label changed, and no word about it');
      expect(lintRepository(root, base, normalizedPhrase)).toEqual([expect.stringContaining(`page "lead-page": its rows in ${SNAPSHOT} differ from the base commit`)]);
      save(named('the label of its theme was reworded'), 'and the line that says so');
      expect(lintRepository(root, base, normalizedPhrase)).toEqual([]);
    });

    it('refuses a snapshot deleted or emptied in the change', () => {
      for (const broken of [null, '{}', 'not json', '{"pages": []}']) {
        const { root, git, save } = repository();
        put(root, pages());
        const base = save(healthy(), 'good');
        if (broken === null) git('rm', '-q', SNAPSHOT);
        else put(root, broken);
        save(healthy(), 'the snapshot is gone');
        expect(lintRepository(root, base, normalizedPhrase), String(broken)).toEqual([expect.stringContaining(`${SNAPSHOT} is at the base commit and is now missing or is not a page snapshot`)]);
      }
    });

    it('refuses a snapshot deleted in one push and back with other rows in the next', () => {
      const { root, git, save } = repository();
      put(root, pages());
      const honest = save(healthy(), 'good');
      git('rm', '-q', SNAPSHOT);
      git('commit', '-q', '-m', 'deleted');
      const base = git('rev-parse', 'HEAD');
      put(root, pages('Chosen for this search.'));
      save(healthy(), 'returned with another label');
      // Against the commit that lacks it, it would read as a first snapshot: the history says otherwise.
      expect(lintRepository(root, base, normalizedPhrase)).toEqual([expect.stringContaining(`${SNAPSHOT} is absent at the base commit but its history holds one`)]);
      expect(lintRepository(root, honest, normalizedPhrase)).toEqual([expect.stringContaining('page "lead-page": its rows')]);
    });
  });

  it('holds the declarations to the bytes a second reader read', () => {
    const { root, save } = repository();
    const base = save(healthy(), 'good');
    expect(lintRepository(root, base, normalizedPhrase)).toEqual([]);
    const original = readFileSync(join(root, DECLARATIONS_PATH), 'utf8');
    // A theme declared after the reading: the lint does not take it until the changed file is read.
    writeFileSync(join(root, DECLARATIONS_PATH), JSON.stringify({ pages: { I1: { themes: ['backsliding'] }, W1: {} } }));
    expect(lintRepository(root, base, normalizedPhrase)).toEqual([expect.stringContaining(`${DECLARATIONS_PATH} is not the file its reading record names`)]);
    // The same bytes with another system's line endings are the same file.
    writeFileSync(join(root, DECLARATIONS_PATH), original);
    expect(lintRepository(root, base, normalizedPhrase)).toEqual([]);
    for (const [name, content, why] of [
      [DECLARATIONS_READING_PATH, null, 'must say which declarations were read'],
      [DECLARATIONS_READING_PATH, '{', 'must say which declarations were read'],
      [DECLARATIONS_READING_PATH, JSON.stringify({ sha256: createHash('sha256').update(original).digest('hex'), reader: 'second reader' }), 'must say which declarations were read'],
      [DECLARATIONS_READING_PATH, JSON.stringify({ sha256: createHash('sha256').update(original).digest('hex'), reader: 'second reader', review: 'reviews/absent.md' }), 'which is not in the repository'],
      [DECLARATIONS_READING_PATH, JSON.stringify({ sha256: createHash('sha256').update(original).digest('hex'), reader: 'second reader', review: '../outside.md' }), 'which is not in the repository'],
      // B2-C7: a folder is no reading, and a reading that does not name these bytes is not theirs.
      [DECLARATIONS_READING_PATH, JSON.stringify({ sha256: createHash('sha256').update(original).digest('hex'), reader: 'second reader', review: 'reviews' }), 'which is not in the repository'],
      ['reviews/reading.md', 'read', 'does not name the declarations it read by their sha256'],
      // B2-C9: the record holds the digest, so it would pass as its own reading; so would any file that is no review.
      [DECLARATIONS_READING_PATH, JSON.stringify({ sha256: createHash('sha256').update(original).digest('hex'), reader: 'second reader', review: DECLARATIONS_READING_PATH }), 'which is not a written reading'],
      [DECLARATIONS_READING_PATH, JSON.stringify({ sha256: createHash('sha256').update(original).digest('hex'), reader: 'second reader', review: DECLARATIONS_PATH }), 'which is not a written reading'],
      [DECLARATIONS_PATH, null, 'is missing or declares no pages'],
      [DECLARATIONS_PATH, '{}', 'is missing or declares no pages'],
    ] as [string, string | null, string][]) {
      const kept = readFileSync(join(root, name), 'utf8');
      if (content === null) rmSync(join(root, name));
      else writeFileSync(join(root, name), content);
      expect(lintRepository(root, base, normalizedPhrase).join('\n'), `${name}: ${content}`).toContain(why);
      writeFileSync(join(root, name), kept);
    }
    expect(lintRepository(root, base, normalizedPhrase)).toEqual([]);
  });

  it('compares a push of several commits with the commit it replaced', () => {
    const { root, save } = repository();
    const before = save(healthy(), 'good');
    const middle = save(weakened('one'), 'weakened first');
    save(weakened('two'), 'and something else after');
    // Judged against its own parent the last commit is clean; the push is not.
    expect(lintRepository(root, middle, normalizedPhrase)).toEqual([]);
    const base = resolveBase(root, { eventName: 'push', before });
    expect(base).toBe(before);
    expect(lintRepository(root, base, normalizedPhrase)).toEqual([expect.stringContaining('barred changed')]);
  });

  it('uses the merge-base on a pull request and on a manual run', () => {
    const { root, git, save } = repository();
    const fork = save(healthy(), 'fork point');
    git('checkout', '-q', '-b', 'work');
    save(weakened('work'), 'work');
    git('checkout', '-q', 'main');
    git('update-ref', 'refs/remotes/origin/main', save(null, 'main moved on'));
    git('checkout', '-q', 'work');
    expect(resolveBase(root, { eventName: 'pull_request', baseRef: 'main' })).toBe(fork);
    expect(resolveBase(root, { eventName: 'workflow_dispatch' })).toBe(fork);
    expect(resolveBase(root, {})).toBe(fork);
  });

  it('throws when the base cannot be resolved, whatever the event', () => {
    const { root, save } = repository();
    save(healthy(), 'only commit');
    const unknown = 'd'.repeat(40);
    for (const event of [
      { eventName: 'push', before: unknown },
      { eventName: 'push', before: '0'.repeat(40) },
      { eventName: 'push' },
      { eventName: 'pull_request', baseRef: 'main' },
      { eventName: 'pull_request' },
      { eventName: 'workflow_dispatch' },
      { base: unknown },
      { base: '' },
    ]) expect(() => resolveBase(root, event), JSON.stringify(event)).toThrow(/base commit/);
  });
});
