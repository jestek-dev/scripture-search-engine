#!/usr/bin/env python3
"""Check ontology/reading-list/disputed-passages.yaml (P02 Item 6a).

  python3 check_disputed.py <repo>            checks, then the self-test, then the reports
  python3 check_disputed.py <repo> --links    also lists every hand link of a mapped theme that no range covers

What is checked (each line of `Problems` names one of these):
  D1  the subjects are exactly the plan's 20 disputed subjects and Jesse's five holds, written in pins.py, each with
      that hold mark; disputed-by-theme.json agrees with the same list
  D2  a disputed subject has a question and two or more readings, each stated; a held subject names none
  D3  every range parses, lies in one book, and every verse of it is in the text
      (a verse this text leaves out may lie INSIDE a range, never at its ends)
  D4  `side` is a reading of the subject, a list of two or more of them, `both` (only where the subject has
      exactly two readings) or `hold-only` (only on a held subject, where it is the only value allowed)
  D5  every reading of a disputed subject has at least one range; every held subject has at least one range
  D6  no two ranges of one subject overlap (each verse is counted once for a side)
  D7  every passage the plan names for a subject is inside a range of that subject, and a `why` that says
      "the plan names" is true of the list below
  D8  a `not_listed` passage parses and does not overlap a listed range of the same subject
  D9  every range has a reason
  D10 every phrase a reason puts in quotation marks stands in the range's own text (the text is the WEB;
      this file spells as Jesse's documents do, so baptised/baptized and the like are read as one word)
  D11 `side_held_with` stands only on a disputed subject and names a subject of this file that is on hold
      (a record that takes a side on the first is held while the second is on hold)
  D12 every verse of every held range written in pins.py is still inside a range of that held subject, and every held
      range is written there: a hold is lifted only by Jesse, never by an edit to one file

Reports (for a person to read; they find nothing by themselves):
  the count of ranges for each reading, and how many of them a theme hand-links today (Item 5's balance counts
  hand links, so a reading with none is named: Decision 14 reports one-sided hand links to Jesse);
  with --links, the hand links of the themes mapped to a subject that no range of the subject covers.
"""
import sys, os, re, json, copy, collections
sys.dont_write_bytecode = True   # python -I leaves this folder off the path; no __pycache__ in the repository
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import duplicate_key_problems, load_yaml, open, plant as common_plant
import pins

REPO = sys.argv[1]
L = os.path.join(REPO, 'ontology', 'reading-list')

verses = json.load(open(os.path.join(REPO, 'pipeline', 'fixtures', 'web-subset.json')))['verses']
BOOKS = []
HAS = set()
TEXT = {}
LAST = collections.defaultdict(int)
for v in verses:
    b = v['book_name']
    if b not in BOOKS: BOOKS.append(b)
    HAS.add((b, v['chapter'], v['verse']))
    TEXT[(b, v['chapter'], v['verse'])] = v['text']
    LAST[(b, v['chapter'])] = max(LAST[(b, v['chapter'])], v['verse'])

REF = re.compile(r'^(.+?) (\d+):(\d+)(?:-(?:(\d+):)?(\d+))?$')

def parse(ref):
    """-> (book, (ch, v), (ch, v)) or a string saying what is wrong"""
    m = REF.match(ref)
    if not m: return 'cannot be read as Book C:V, C:V-V or C:V-C:V'
    b, c1, v1, c2, v2 = m.group(1), int(m.group(2)), int(m.group(3)), m.group(4), m.group(5)
    if b not in BOOKS: return f'"{b}" is not a book of the text'
    a = (c1, v1)
    z = (int(c2) if c2 else c1, int(v2)) if v2 else a
    if z < a: return 'ends before it begins'
    for end in (a, z):
        if (b, end[0], end[1]) not in HAS: return f'{b} {end[0]}:{end[1]} is not in the text'
    for ch in range(a[0], z[0] + 1):
        if (b, ch) not in LAST: return f'{b} {ch} is not in the text'
    return (b, a, z)

SPELL = [('baptise', 'baptize'), ('fulfil ', 'fulfill '), ('fulfilment', 'fulfillment'), ('honour', 'honor'), ('neighbour', 'neighbor'),
         ('judgement', 'judgment'), ('labour', 'labor'), ('wilfully', 'willfully')]
def norm(s):
    s = s.lower().replace('\u2019', '').replace("'", '')
    for a, z in SPELL: s = s.replace(a, z)
    return ' '.join(re.sub(r'[^a-z0-9 ]', ' ', s).split())
def text_of(p):
    b, a, z = p
    return norm(' '.join(t for (bb, c, v), t in TEXT.items() if bb == b and a <= (c, v) <= z))
QUOTE = re.compile(r"'([^']+)'")
def unquoted(why, p):
    """the quoted phrases of a reason that are not in the passage; an apostrophe inside a word is not a quotation mark"""
    t = text_of(p)
    w = re.sub(r"(?<=[A-Za-z])'(?=[A-Za-z])", '\u2019', why)
    if w.count("'") % 2: return ['(the quotation marks do not pair)']
    return [part for q in QUOTE.findall(w) for part in q.split(' ... ') if norm(part) not in t]

def overlap(p, q):
    return p[0] == q[0] and p[1] <= q[2] and q[1] <= p[2]

def inside(p, q):
    """p lies inside q"""
    return p[0] == q[0] and q[1] <= p[1] and p[2] <= q[2]

# The passages DESIGN.md names (Item 5 "Disputed subjects" and "When a disputed subject's records may be
# shown"; Item 6a "Why the held subjects need a hand-written list"; Item 6's worked example of Romans 9).
PLAN = [
    ('gender-roles-in-church-and-home', 'Ephesians 5:21-33'),
    ('gender-roles-in-church-and-home', '1 Corinthians 11:2-16'),      # "1 Corinthians 11"
    ('gender-roles-in-church-and-home', '1 Corinthians 14:34-35'),     # "and 14"
    ('gender-roles-in-church-and-home', '1 Timothy 2:11-12'),          # "1 Timothy 2"
    ('perseverance', 'Hebrews 6:4-6'), ('perseverance', 'Hebrews 10:26-27'),
    ('perseverance', 'John 10:28-29'), ('perseverance', 'Romans 8:38-39'),
    ('baptism-and-salvation', 'Acts 2:38'), ('baptism-and-salvation', '1 Peter 3:21'),
    ('election', 'Romans 9:6-24'), ('held:free-will', 'Romans 9:6-24'),
    ('held:sexual-ethics', 'Romans 1:26-27'), ('held:sexual-ethics', 'Leviticus 18:22'),
    ('held:sexual-ethics', '1 Corinthians 6:9-11'),
    ('held:abortion', 'Psalms 139:13-16'),
    ('held:gender-identity', 'Genesis 1:27'),
    ('held:end-times', 'Matthew 24:1-51'), ('held:end-times', 'Revelation 20:1-15'),
    ('millennial-views', 'Revelation 20:1-10'),
]

def check(doc, by_theme):
    """-> list of problems (strings)"""
    P = []
    subs = doc.get('subjects')
    if not isinstance(subs, list): return ['D1 the file has no list of subjects']
    want = by_theme['subjects']
    ids = [s.get('id') for s in subs]
    theirs = {i: bool(w.get('held')) for i, w in want.items()}
    if theirs != {**{i: False for i in pins.DISPUTED}, **{i: True for i in pins.HELD}}:
        P.append('D1 disputed-by-theme.json does not hold exactly the subjects and hold marks of pins.py')
    want = {**{i: {'held': False} for i in pins.DISPUTED}, **{i: {'held': True} for i in pins.HELD}}
    for i in want:
        if i not in ids: P.append(f'D1 subject {i} is missing')
    for i in ids:
        if i not in want: P.append(f'D1 subject {i} is not on the plan\'s list')
        if ids.count(i) > 1: P.append(f'D1 subject {i} is given twice')
    parsed = {}
    for s in subs:
        i = s.get('id')
        w = want.get(i)
        if not w: continue
        held = bool(w.get('held'))
        if s.get('on_hold') is not held: P.append(f'D1 {i}: on_hold must be {str(held).lower()}')
        readings = s.get('readings')
        if not isinstance(readings, dict):
            P.append(f'D2 {i}: readings must be a map'); readings = {}
        if held:
            if readings: P.append(f'D2 {i}: a held subject names no reading')
        else:
            if not str(s.get('question', '')).strip().endswith('?'): P.append(f'D2 {i}: a disputed subject states its question')
            if len(readings) < 2: P.append(f'D2 {i}: a disputed subject has two or more readings')
            for r, says in readings.items():
                if not isinstance(says, str) or len(says.split()) < 4: P.append(f'D2 {i}: reading {r} is not stated')
                if r in ('both', 'hold-only', 'not-cited-for-a-side'): P.append(f'D2 {i}: reading id {r} is a reserved word')
        got = collections.Counter()
        ps = []
        for n, g in enumerate(s.get('ranges') or []):
            ref, side, why = g.get('ref'), g.get('side'), g.get('why')
            p = parse(str(ref))
            if isinstance(p, str):
                P.append(f'D3 {i}: {ref}: {p}'); continue
            if not isinstance(why, str) or len(why.split()) < 2: P.append(f'D9 {i}: {ref} has no reason')
            else:
                for part in unquoted(why, p): P.append(f'D10 {i}: {ref}: the quoted words are not in the passage: {part}')
            sides = side if isinstance(side, list) else [side]
            if held:
                if side != 'hold-only': P.append(f'D4 {i}: {ref}: a held subject\'s range is hold-only')
            elif side == 'hold-only':
                P.append(f'D4 {i}: {ref}: hold-only is for a held subject')
            elif side == 'both':
                if len(readings) != 2: P.append(f'D4 {i}: {ref}: `both` is for a subject with exactly two readings; list the sides')
                else:
                    for r in readings: got[r] += 1
            else:
                if isinstance(side, list) and (len(side) < 2 or len(set(side)) != len(side)):
                    P.append(f'D4 {i}: {ref}: a list of sides holds two or more different readings')
                for r in sides:
                    if r not in readings: P.append(f'D4 {i}: {ref}: {r!r} is not a reading of this subject')
                    else: got[r] += 1
            for q, qref in ps:
                if overlap(p, q): P.append(f'D6 {i}: {ref} overlaps {qref}')
            ps.append((p, ref))
            if isinstance(why, str) and 'the plan names' in why and not any(pi == i and inside(parse(pr), p) for pi, pr in PLAN):
                P.append(f'D7 {i}: {ref} says the plan names it, and the plan does not')
        shw = s.get('side_held_with')
        if shw is not None:
            other = next((o for o in subs if o.get('id') == shw), None)
            if held: P.append(f'D11 {i}: side_held_with is for a disputed subject; a held subject is held already')
            elif other is None or other.get('on_hold') is not True: P.append(f'D11 {i}: side_held_with names {shw!r}, which is not a subject on hold in this file')
        for k in s:
            if k not in ('id', 'name', 'on_hold', 'question', 'readings', 'note', 'side_held_with', 'ranges', 'not_listed'): P.append(f'D1 {i}: unknown field {k!r}')
        if held and not ps: P.append(f'D5 {i}: a held subject has at least one range')
        for r in readings:
            if not got[r]: P.append(f'D5 {i}: reading {r} has no range')
        for g in s.get('not_listed') or []:
            p = parse(str(g.get('ref')))
            if isinstance(p, str): P.append(f'D8 {i}: not_listed {g.get("ref")}: {p}'); continue
            if not isinstance(g.get('why'), str) or len(g['why'].split()) < 3: P.append(f'D8 {i}: not_listed {g.get("ref")} has no reason')
            for q, qref in ps:
                if overlap(p, q): P.append(f'D8 {i}: {g.get("ref")} is in not_listed and overlaps the listed {qref}')
        parsed[i] = ps
    for i, refs in pins.HELD_RANGES.items():
        have = [q for q, _ in parsed.get(i, [])]
        for r in refs:
            b, a, z = parse(r)
            lost = [f'{c}:{v}' for (bb, c, v) in TEXT if bb == b and a <= (c, v) <= z and not any(q[0] == b and q[1] <= (c, v) <= q[2] for q in have)]
            if lost: P.append(f'D12 {i}: {b} {lost[0]}' + (f' and {len(lost) - 1} more verses' if len(lost) > 1 else '') + f' left the hold (pins.py, {r}); only Jesse lifts a hold')
        for q, qref in parsed.get(i, []):
            if not all(any((lambda s: s[0] == q[0] and s[1] <= (c, v) <= s[2])(parse(r)) for r in refs) for (bb, c, v) in TEXT if bb == q[0] and q[1] <= (c, v) <= q[2]):
                P.append(f'D12 {i}: {qref} is on hold and is not written in pins.py')
    for i, pr in PLAN:
        if i in parsed and not any(inside(parse(pr), q) for q, _ in parsed[i]):
            P.append(f'D7 {i}: the plan names {pr}, and no range of the subject holds it')
    return P

def load():
    return load_yaml(os.path.join(L, 'disputed-passages.yaml')), json.load(open(os.path.join(L, 'disputed-by-theme.json')))

doc, by_theme = load()
problems = check(doc, by_theme)
for p in problems: print('PROBLEM', p)

# ---- self-test: each planted fault must be refused, and for the reason planted
def sub(d, i): return next(s for s in d['subjects'] if s['id'] == i)
def rng(d, i, ref): return next(g for g in sub(d, i)['ranges'] if g['ref'] == ref)
FAULTS = {
    'a subject removed': (lambda d: d['subjects'].remove(sub(d, 'tithing')), 'D1 subject tithing is missing'),
    'a subject not on the list': (lambda d: d['subjects'].append({'id': 'original-sin', 'on_hold': False, 'readings': {}, 'ranges': []}), 'D1 subject original-sin is not'),
    'a held subject marked not held': (lambda d: sub(d, 'held:abortion').__setitem__('on_hold', False), 'D1 held:abortion: on_hold'),
    'a reading named on a held subject': (lambda d: sub(d, 'held:abortion').__setitem__('readings', {'x': 'one two three four'}), 'D2 held:abortion'),
    'one reading only': (lambda d: (sub(d, 'alcohol')['readings'].pop('abstinence')), 'D2 alcohol: a disputed subject has two'),
    'no question': (lambda d: sub(d, 'alcohol').__setitem__('question', 'Alcohol.'), 'D2 alcohol: a disputed subject states'),
    'a verse that is not in the text': (lambda d: rng(d, 'alcohol', 'Proverbs 20:1').__setitem__('ref', 'Proverbs 20:99'), 'D3 alcohol: Proverbs 20:99'),
    'a range that ends at a verse this text leaves out': (lambda d: rng(d, 'baptism-mode-or-subjects', 'Acts 8:38-39').__setitem__('ref', 'Acts 8:37-39'), 'D3 baptism-mode-or-subjects: Acts 8:37-39'),
    'a book that does not exist': (lambda d: rng(d, 'alcohol', 'Proverbs 20:1').__setitem__('ref', 'Psalm 20:1'), 'D3 alcohol: Psalm 20:1'),
    'a side that is not a reading': (lambda d: rng(d, 'alcohol', 'Proverbs 20:1').__setitem__('side', 'teetotal'), "D4 alcohol: Proverbs 20:1: 'teetotal'"),
    'a side borrowed from another subject': (lambda d: rng(d, 'alcohol', 'Proverbs 20:1').__setitem__('side', 'continuity'), "D4 alcohol: Proverbs 20:1: 'continuity'"),
    '`both` on a subject with three readings': (lambda d: rng(d, 'sabbath', 'Acts 20:7').__setitem__('side', 'both'), 'D4 sabbath: Acts 20:7: `both`'),
    'hold-only on a disputed subject': (lambda d: rng(d, 'alcohol', 'Proverbs 20:1').__setitem__('side', 'hold-only'), 'D4 alcohol: Proverbs 20:1: hold-only'),
    'a side named on a held subject': (lambda d: rng(d, 'held:free-will', 'Acts 13:48').__setitem__('side', 'unconditional-election'), 'D4 held:free-will: Acts 13:48'),
    'a reading left with no range': (lambda d: [g.__setitem__('side', 'premillennial') for g in sub(d, 'millennial-views')['ranges']], 'D5 millennial-views: reading amillennial has no range'),
    'a held subject left with no range': (lambda d: sub(d, 'held:gender-identity').__setitem__('ranges', []), 'D5 held:gender-identity'),
    'two ranges that overlap': (lambda d: sub(d, 'alcohol')['ranges'].append({'ref': 'Proverbs 23:31', 'side': 'abstinence', 'why': 'planted fault'}), 'D6 alcohol: Proverbs 23:31 overlaps'),
    'a plan passage removed': (lambda d: sub(d, 'held:gender-identity')['ranges'].remove(rng(d, 'held:gender-identity', 'Genesis 1:27')), 'D7 held:gender-identity: the plan names Genesis 1:27'),
    'a plan passage narrowed': (lambda d: rng(d, 'held:end-times', 'Matthew 24:1-51').__setitem__('ref', 'Matthew 24:1-35'), 'D7 held:end-times: the plan names Matthew 24:1-51'),
    'a false "the plan names"': (lambda d: rng(d, 'alcohol', 'Proverbs 20:1').__setitem__('why', 'the plan names it'), 'D7 alcohol: Proverbs 20:1 says the plan names it'),
    'not_listed and listed at once': (lambda d: sub(d, 'alcohol')['not_listed'].append({'ref': 'Proverbs 20:1', 'why': 'planted fault here'}), 'D8 alcohol: Proverbs 20:1 is in not_listed'),
    'a quotation that is not in the passage': (lambda d: rng(d, 'alcohol', 'Proverbs 20:1').__setitem__('why', "'wine is a blessing'"), 'D10 alcohol: Proverbs 20:1'),
    'side_held_with naming a subject that is not held': (lambda d: sub(d, 'election').__setitem__('side_held_with', 'perseverance'), "D11 election: side_held_with names 'perseverance'"),
    'side_held_with naming no subject': (lambda d: sub(d, 'election').__setitem__('side_held_with', 'held:freewill'), "D11 election: side_held_with names 'held:freewill'"),
    'side_held_with on a held subject': (lambda d: sub(d, 'held:abortion').__setitem__('side_held_with', 'held:free-will'), 'D11 held:abortion: side_held_with is for a disputed subject'),
    'a field the checker does not know': (lambda d: sub(d, 'alcohol').__setitem__('side_held_by', 'held:free-will'), "D1 alcohol: unknown field 'side_held_by'"),
    'most of a hold deleted': (lambda d: sub(d, 'held:sexual-ethics').__setitem__('ranges', sub(d, 'held:sexual-ethics')['ranges'][:4]), 'D12 held:sexual-ethics:'),
    'a held chapter narrowed to one verse': (lambda d: rng(d, 'held:end-times', 'Mark 13:1-37').__setitem__('ref', 'Mark 13:1'), 'D12 held:end-times: Mark 13:2 and 35 more verses left the hold'),
    'a held range nobody pinned': (lambda d: sub(d, 'held:abortion')['ranges'].append({'ref': 'Ruth 1:1', 'side': 'hold-only', 'why': 'planted fault'}), 'D12 held:abortion: Ruth 1:1 is on hold and is not written in pins.py'),
    'a range with no reason': (lambda d: rng(d, 'alcohol', 'Proverbs 20:1').__setitem__('why', ''), 'D9 alcohol: Proverbs 20:1'),
}
refused = 0
for name, (plant, expect) in FAULTS.items():
    d = copy.deepcopy(doc)
    if not common_plant(problems, name, plant, d): print('PROBLEM', problems[-1]); continue
    got = check(d, by_theme)
    new = [g for g in got if g not in problems]
    if any(g.startswith(expect) for g in new): refused += 1
    else: print(f'PROBLEM self-test: planted "{name}" was not refused for its own reason; got {new[:2]}'); problems.append(name)

# a hold lifted in BOTH hand files together, as the preparation critic did it (PC-2)
d, t = copy.deepcopy(doc), copy.deepcopy(by_theme)
sub(d, 'held:sexual-ethics').update(on_hold=False, question='May it?', readings={'one-reading': 'a first invented reading here', 'two-reading': 'a second invented reading here'})
for g in sub(d, 'held:sexual-ethics')['ranges']: g['side'] = 'both'
t['subjects']['held:sexual-ethics']['held'] = False
got = check(d, t)
if any(g.startswith('D1 held:sexual-ethics: on_hold must be true') for g in got) and any(g.startswith('D1 disputed-by-theme.json') for g in got): refused += 1
else: print('PROBLEM self-test: a hold lifted in both hand files was not refused'); problems.append('both files')
for p in duplicate_key_problems(load_yaml, os.path.join(L, 'disputed-passages.yaml')): print('PROBLEM', p); problems.append(p)

# ---- reports
hand = collections.defaultdict(list)
for l in open(os.path.join(L, 'extracts', 'hand-links.jsonl')):
    h = json.loads(l)
    hand[h['theme']].append(((h['book'], (h['chapter'], h['verseStart']), (h['chapterEnd'], h['verseEnd'])), h['ref']))
all_hand = [(p, ref, t) for t, hs in hand.items() for p, ref in hs]
mapped = collections.defaultdict(list)
for t, ss in by_theme['themes'].items():
    for s in ss: mapped[s].append(t)

n_ranges = 0
print('\nRanges for each reading, and how many of them some theme hand-links today')
for s in doc['subjects']:
    i = s['id']
    rs = [(parse(g['ref']), g) for g in s.get('ranges') or []]
    n_ranges += len(rs)
    if s['on_hold']:
        linked = sum(1 for p, g in rs if any(overlap(p, hp) for hp, _, _ in all_hand))
        print(f'  {i}: {len(rs)} ranges, hold-only; {linked} are hand-linked today')
        continue
    line = []
    for r in s['readings']:
        mine = [(p, g) for p, g in rs if g['side'] == 'both' or g['side'] == r or (isinstance(g['side'], list) and r in g['side'])]
        linked = sum(1 for p, g in mine if any(overlap(p, hp) for hp, _, _ in all_hand))
        line.append(f'{r} {len(mine)} ({linked} hand-linked)' + ('  <-- NO HAND LINK TODAY' if not linked else ''))
    print(f'  {i}: {len(rs)} ranges; ' + '; '.join(line))
if '--links' in sys.argv:
    print('\nHand links of the themes mapped to a subject that no range of the subject covers')
    for s in doc['subjects']:
        rs = [parse(g['ref']) for g in s.get('ranges') or []]
        nl = [parse(g['ref']) for g in s.get('not_listed') or []]
        for t in mapped.get(s['id'], []):
            un = [ref + ('*' if any(overlap(p, q) for q in nl) else '') for p, ref in hand.get(t, []) if not any(overlap(p, q) for q in rs)]
            if un: print(f'  {s["id"]} / {t}: ' + ', '.join(un))
    print('  (* = weighed in not_listed)')

print(f'\n{len(doc["subjects"])} subjects ({sum(1 for s in doc["subjects"] if not s["on_hold"])} disputed, {sum(1 for s in doc["subjects"] if s["on_hold"])} held); '
      f'{n_ranges} ranges; faults refused {refused} of {len(FAULTS) + 1}; Problems: {len(problems)}')
sys.exit(1 if problems else 0)
