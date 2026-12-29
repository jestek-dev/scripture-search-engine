/**
 * The register lint (.github/scripts/plan-lints.mjs): every way a registered
 * search could be weakened unseen must turn it red. Seeded files first, then
 * seeded git histories for the base commit.
 */

import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { normalizedPhrase } from '@jestek-dev/scripture-engine/internal';

import { lintRegister, lintRepository, resolveBase } from '../../.github/scripts/plan-lints.mjs';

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
          passages: ['Psalms 139:13-14'], barred: [], follows: ['Acts 4:11'], mustFollow: ['Acts 4:11'], negatives: [],
        },
      ],
      retired: [], changes: [],
    },
    answers: {
      sourceId: 'standard-curation',
      answers: [
        {
          id: 'approved-page', mode: 'only', keys: ['my son left'],
          passages: ['Luke 15:11-32', 'Luke 15:4-7', 'John 10:28-29', 'Hebrews 6:4-6'].map((range) => ({ range })),
          replacesTheme: { 'my son left': ['backsliding'] },
        },
        {
          id: 'own-page', mode: 'only', keys: ["how to treat god's enemies"],
          passages: [{ range: 'Matthew 5:43-48' }, { range: 'Romans 12:19-21' }],
        },
        { id: 'lead-page', mode: 'lead', keys: ['worthless'], passages: [{ range: 'Psalms 139:13-14' }], follow: ['Acts 4:11'] },
      ],
    },
    records: {
      entries: [
        {
          id: 'approved-page', readers: ['session one', 'session two'], pageAnswer: 'no',
          approved: { date: '2026-12-29', page: 'I1', sha256: 'abc' },
          declarations: [{ key: 'my son left', kind: 'replacesTheme', reason: 'r', reader: 'session two' }],
        },
        { id: 'own-page', readers: ['session one', 'session two'], ...own, passages: ['Matthew 5:43-48', 'Romans 12:19-21'].map(passageRecord) },
        {
          id: 'lead-page', readers: ['session one', 'session two'], ...own, removes: ['Psalms 119:37'],
          collisions: 'none', passages: [passageRecord('Psalms 139:13-14')],
        },
      ],
    },
    frozen: new Map([
      [APPROVED, Buffer.from(JSON.stringify({
        approved: '2026-12-29',
        guardAdditions: [{ family: 'first-family (new family)', passages: ['Hebrews 6:4-6'] }],
        families: [{ id: 'first-family', barred: ['Numbers 25:17-18'] }],
        pages: [{
          id: 'I1', families: ['first-family'], searches: ['My son left'],
          passages: ['Luke 15:11-32', 'Luke 15:4-7', 'John 10:28-29', 'Hebrews 6:4-6'],
        }],
      }))],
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
      stay: (target) => { target.stay = [{ ref: 'Numbers 25:17-18', why: 'x' }]; },
      mustFollow: (target) => { target.mustFollow = []; },
      follows: (target, state) => { target.follows = []; answer(state, 'own-page').follow = []; },
      passages: (target, state) => {
        target.passages = ['Matthew 5:43-48'];
        answer(state, 'own-page').passages.pop();
        record(state, 'own-page').passages.pop();
      },
      mode: (target, state) => { target.mode = 'lead'; answer(state, 'own-page').mode = 'lead'; },
    };
    const base = healthy().register;
    base.harm[1].follows = ['Acts 4:11'];
    base.harm[1].mustFollow = ['Acts 4:11'];
    for (const [field, edit] of Object.entries(edits)) {
      const change = (line?: object) => lint((state) => {
        const target = entry(state, 'own-page');
        target.follows = ['Acts 4:11'];
        target.mustFollow = ['Acts 4:11'];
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

  it('refuses any change to a frozen input, and its disappearance', () => {
    for (const path of [APPROVED, ANCHORS, TORREY]) {
      expect(lint((state) => { state.frozen.set(path, Buffer.from(`${state.frozen.get(path)!.toString()} `)); })).toEqual([`frozen input ${path} changed`]);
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
