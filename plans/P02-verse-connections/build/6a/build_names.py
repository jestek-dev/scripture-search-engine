#!/usr/bin/env python3
"""names.yaml (P02 Item 6a): the names people know passages by.

    python3 build_names.py <repo>            write ontology/reading-list/names.yaml
    python3 build_names.py <repo> --check    verify the committed file is what the sources give

Sources: plans/P02-verse-connections/evidence/rev2/theme-list/names-proposed.yaml, which check-names.py writes
from names.txt (the list Jesse approved with the final theme list, 2026-12-30), and the hand file
ontology/reading-list/names-by-hand.yaml, which holds what the theological critic's reading changed and added
(each entry names its finding, so what Jesse approved and what the reading changed stay apart). The script
re-checks every passage against the text the readers read (the WEB fixture, not the test database
check-names.py used), and reports what a reviewer should see:

  N1  every name and other name is plain lower case and is given once in the whole file
  N2  every passage and parallel parses, lies in one book, and both its ends are verses of the text
  N3  a name in the HELD section is marked `held: true`; a reader may not use or propose it
  N4  a name NOT held whose passage or parallel overlaps a range of a subject on hold is reported (a name is a
      locator, so the overlap is allowed; any record on that passage is still held by the passage)
  N5  a name NOT held whose passage or parallel overlaps a barred passage of guards.yaml and has no note, or a
      note that says nothing of the guard, is reported (critic's findings NM-33, NM-41): the note is where a
      caution for the person searching stands
  N6  the hand file: a change names a listed name and its finding, uses only known keys, and changes something
      (an `also` it removes is there, one it adds is not, a new passage differs); an addition names its finding
      and a known section; a finding is written as in the ledger (NM-…, held-overlap); `held` is true or absent; a
      new note may not drop the guard caution an approved note carried
  N8  the held names, their other names included, are exactly those written in pins.py
  N7  the names that are not held and touch a held range are exactly those written in pins.py
"""
import json, os, re, sys
import yaml
sys.dont_write_bytecode = True   # python -I leaves this folder off the path; no __pycache__ in the repository
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import duplicate_key_problems, load_yaml, open, plant as common_plant
import pins

repo = sys.argv[1]
L = os.path.join(repo, 'ontology', 'reading-list')
SRC = os.path.join(repo, 'plans', 'P02-verse-connections', 'evidence', 'rev2', 'theme-list', 'names-proposed.yaml')
web = json.load(open(os.path.join(repo, 'pipeline', 'fixtures', 'web-subset.json')))['verses']
VERSES = {(v['book_name'], v['chapter'], v['verse']) for v in web}
BOOKS = []
for v in web:
    if v['book_name'] not in BOOKS: BOOKS.append(v['book_name'])

def parse(ref):
    """-> (book, (c1, v1), (c2, v2)) or an error string"""
    m = re.fullmatch(r'(.+?) (\d+):(\d+)(?:-(?:(\d+):)?(\d+))?', str(ref))
    if not m: return 'does not parse'
    b, c1, v1 = m.group(1), int(m.group(2)), int(m.group(3))
    c2 = int(m.group(4) or c1); v2 = int(m.group(5) or v1)
    if b not in BOOKS: return f'no book named {b!r} in the text'
    if (c2, v2) < (c1, v1): return 'ends before it begins'
    if (b, c1, v1) not in VERSES: return f'{b} {c1}:{v1} is not a verse of the text'
    if (b, c2, v2) not in VERSES: return f'{b} {c2}:{v2} is not a verse of the text'
    return (b, (c1, v1), (c2, v2))

def overlap(p, q):
    return p[0] == q[0] and p[1] <= q[2] and q[1] <= p[2]

SECTIONS = ('Parables of Jesus', 'Sayings and teaching of Jesus known by a title', 'The life of Jesus',
            'The Old Testament', 'Acts and the letters', 'HELD')
CHANGE_KEYS = {'name', 'finding', 'remove_also', 'add_also', 'passage', 'parallels', 'add_parallels', 'note', 'add_note'}
FINDING = re.compile(r'NM-(\d+|missing)|held-overlap')
GUARD_WORDS = re.compile(r'guard table|must not (answer|carry|be carried|be used)')
ADD_KEYS = {'name', 'finding', 'also', 'passage', 'parallels', 'section', 'note', 'held'}

def apply_hand(src, hand):
    """the approved rows with the reading's changes and additions -> (rows, problems)"""
    import copy
    rows, P = copy.deepcopy(src), []
    by = {str(r.get('name')): r for r in rows}
    for c in hand.get('changes') or []:
        n = str(c.get('name'))
        if set(c) - CHANGE_KEYS: P.append(f'N6 change {n}: unknown key {sorted(set(c) - CHANGE_KEYS)}')
        if not FINDING.fullmatch(str(c.get('finding') or '')): P.append(f'N6 change {n}: no finding named')
        r = by.get(n)
        if r is None: P.append(f'N6 change {n}: no such name in the approved list'); continue
        before, old_note = json.dumps(r, sort_keys=True), r.get('note') or ''
        also = [str(a) for a in (r.get('also') or [])]
        for a in c.get('remove_also') or []:
            if str(a) not in also: P.append(f'N6 change {n}: `{a}` is not an other name of this row')
            else: also.remove(str(a))
        for a in c.get('add_also') or []:
            if str(a) in also: P.append(f'N6 change {n}: `{a}` is already an other name of this row')
            else: also.append(str(a))
        if also: r['also'] = also
        else: r.pop('also', None)
        if 'passage' in c: r['passage'] = c['passage']
        if 'parallels' in c: r['parallels'] = list(c['parallels'])
        for q in c.get('add_parallels') or []:
            if q in (r.get('parallels') or []): P.append(f'N6 change {n}: {q} is already a parallel')
            else: r.setdefault('parallels', []).append(q)
        if 'note' in c:
            if c['note']: r['note'] = c['note']
            else: r.pop('note', None)
        if c.get('add_note'): r['note'] = (r['note'].rstrip('.') + '. ' if r.get('note') else '') + c['add_note']
        if GUARD_WORDS.search(old_note) and not GUARD_WORDS.search(r.get('note') or ''): P.append(f'N6 change {n}: the new note drops the guard caution')
        if json.dumps(r, sort_keys=True) == before: P.append(f'N6 change {n}: it changes nothing')
    for a in hand.get('additions') or []:
        n = str(a.get('name'))
        if set(a) - ADD_KEYS: P.append(f'N6 addition {n}: unknown key {sorted(set(a) - ADD_KEYS)}')
        if not FINDING.fullmatch(str(a.get('finding') or '')): P.append(f'N6 addition {n}: no finding named')
        if 'held' in a and a['held'] is not True: P.append(f'N6 addition {n}: held is true or absent')
        if a.get('section') not in SECTIONS: P.append(f'N6 addition {n}: unknown section {a.get("section")!r}')
        r = {'name': n, 'status': 'held' if a.get('held') else 'proposed', 'section': a.get('section')}
        for k in ('also', 'passage', 'parallels', 'note'):
            if a.get(k): r[k] = a[k]
        rows.append(r)
    return rows, P

def holds_held(name):
    """a held name in another spelling or inside a longer name ("anti christ"): as holdsHeldName in records.ts"""
    ws, want = name.split(), {h.replace(' ', '') for h in pins.HELD_NAMES}
    return any(''.join(ws[i:j]) in want for i in range(len(ws)) for j in range(i + 1, len(ws) + 1))

def build(src, held_ranges, bars=()):
    """-> (document, problems, report lines)"""
    P, R, out, seen = [], [], [], {}
    for r in src:
        # a name of digits only ("144000") is read by YAML as a number: it is a name
        r = dict(r, name=str(r.get('name')), also=[str(a) for a in (r.get('also') or [])])
        name = r.get('name')
        held = r.get('status') == 'held'
        if r.get('status') not in ('proposed', 'held'): P.append(f'N3 {name}: status must be proposed or held')
        if held != (r.get('section') == 'HELD'): P.append(f'N3 {name}: the HELD section and the held status must agree')
        for x in [name] + list(r.get('also') or []):
            if not isinstance(x, str) or not re.fullmatch(r'[a-z0-9]+( [a-z0-9]+)*', x): P.append(f'N1 {name}: not plain lower case: {x!r}')
            elif x in seen: P.append(f'N1 the name {x!r} is given twice ({seen[x]} and {name})')
            else: seen[x] = name
        refs = [r.get('passage')] + list(r.get('parallels') or [])
        parsed = []
        for ref in refs:
            p = parse(ref)
            if isinstance(p, str): P.append(f'N2 {name}: {ref}: {p}')
            else: parsed.append((ref, p))
        e = {'name': name}
        if r.get('also'): e['also'] = list(r['also'])
        e['passage'] = r.get('passage')
        if r.get('parallels'): e['parallels'] = list(r['parallels'])
        if held: e['held'] = True
        e['section'] = r.get('section')
        if r.get('note'): e['note'] = r['note']
        out.append(e)
        if not held:
            for ref, p in parsed:
                for subject, hr, q in held_ranges:
                    if overlap(p, q): R.append(f'N4 {name}: {ref} overlaps {hr}, held under {subject}')
            # NM-41: a note that says nothing of the guard is reported too
            if not GUARD_WORDS.search(r.get('note') or ''):
                hit = sorted({f'{bref} ({fam})' for ref, p in parsed for fam, bref, q in bars if overlap(p, q)})
                kind = 'a note, but not about the guard' if r.get('note') else 'no note'
                if hit: R.append(f'N5 {name}: {kind}, and it overlaps {len(hit)} barred passage(s): ' + '; '.join(hit[:4]) + (' ...' if len(hit) > 4 else ''))
    if bars:   # the whole list, not a self-test's piece of it
        touch = {x[3:].split(':')[0] for x in R if x.startswith('N4')}
        for n in sorted(touch - set(pins.NAMES_ON_A_HELD_RANGE)): P.append(f'N7 {n}: touches a held range, is not held, and is not written in pins.py')
        for n in sorted(set(pins.NAMES_ON_A_HELD_RANGE) - touch): P.append(f'N7 {n}: is written in pins.py and touches no held range')
        held_now = {x for e in out if e.get('held') for x in [e['name']] + e.get('also', [])}
        for n in sorted(set(pins.HELD_NAMES) - held_now): P.append(f'N8 {n}: is on hold in pins.py and not here; only Jesse lifts a hold')
        for n in sorted(held_now - set(pins.HELD_NAMES)): P.append(f'N8 {n}: is held here and is not written in pins.py')
        for n in sorted(x for e in out if not e.get('held') for x in [e['name']] + e.get('also', []) if re.search(pins.HELD_WORDS, x) or holds_held(x)):
            P.append(f'N8 {n}: holds a name or word of a subject on hold and is not held')
    return {'names': out}, P, R

def held_ranges():
    dp = load_yaml(os.path.join(L, 'disputed-passages.yaml'))
    hr = []
    for s in dp['subjects']:
        if s['on_hold']:
            for g in s['ranges']:
                m = re.fullmatch(r'(.+?) (\d+):(\d+)-(\d+):(\d+)', g['ref'])
                q = (m.group(1), (int(m.group(2)), int(m.group(3))), (int(m.group(4)), int(m.group(5)))) if m else parse(g['ref'])
                hr.append((s['id'], g['ref'], q))
    return hr

def guard_bars():
    g = load_yaml(os.path.join(L, 'guards.yaml'))
    out = []
    for b in g['bars']:
        for ref in b['passages']:
            q = parse(ref)
            if not isinstance(q, str): out.append(('/'.join(b['families']), ref, q))
    return out

HEAD = '''# GENERATED by plans/P02-verse-connections/build/6a/build_names.py from
# plans/P02-verse-connections/evidence/rev2/theme-list/names-proposed.yaml (the names Jesse approved) and
# ontology/reading-list/names-by-hand.yaml (what the critic's reading changed and added). Do not edit by hand.
#
# A name is a locator: the passage people mean when they type it. It is not a theme, a grade or a connection, and
# it adds nothing to any search (the engine build does not read this file; P01 owns the alias layer the names are
# candidates for). A reader's record may carry a name from this list in its `names` field, or propose a new one.
# `held: true` marks a name of a subject Jesse has on hold: a reader may neither use nor propose it.
'''

if __name__ == '__main__':
    approved = load_yaml(SRC)
    hand = load_yaml(os.path.join(L, 'names-by-hand.yaml'))
    src, hand_problems = apply_hand(approved, hand)
    BARS = guard_bars()
    doc, problems, report = build(src, held_ranges(), BARS)
    problems = hand_problems + problems
    text = HEAD + yaml.safe_dump(doc, sort_keys=False, allow_unicode=True, width=200)
    path = os.path.join(L, 'names.yaml')
    if '--check' in sys.argv:
        if not os.path.exists(path) or open(path).read() != text: problems.append('names.yaml is not what the sources give: run build_names.py')
    elif not problems:   # a list with a problem is never written over the reviewed one
        open(path, 'w').write(text)

    # ---- self-test: each planted fault must be refused, for the reason planted
    import copy
    def row(d, n): return next(r for r in d if r['name'] == n)
    FAULTS = {
        'a name given twice': (lambda d: row(d, 'good samaritan').__setitem__('also', ['prodigal son']), "N1 the name 'prodigal son' is given twice"),
        'a name with a capital letter': (lambda d: row(d, 'good samaritan').__setitem__('name', 'Good Samaritan'), 'N1 Good Samaritan: not plain lower case'),
        'a passage that is not in the text': (lambda d: row(d, 'good samaritan').__setitem__('passage', 'Luke 10:25-99'), 'N2 good samaritan: Luke 10:25-99'),
        'a parallel in a book that does not exist': (lambda d: row(d, 'lost sheep').__setitem__('parallels', ['Mathew 18:10-14']), 'N2 lost sheep: Mathew 18:10-14'),
        'a passage that ends at a verse this text leaves out': (lambda d: row(d, 'good samaritan').__setitem__('passage', 'Acts 8:26-37'), 'N2 good samaritan: Acts 8:26-37'),
        'a held name marked proposed': (lambda d: row(d, 'olivet discourse').__setitem__('status', 'proposed'), 'N3 olivet discourse: the HELD section and the held status must agree'),
        'an open name moved onto a held chapter': (lambda d: row(d, 'good samaritan').__setitem__('passage', 'Matthew 24:1-14'), 'N7 good samaritan: touches a held range'),
        'a name of pins.py moved off its passage': (lambda d: row(d, 'seven churches').__setitem__('passage', 'Revelation 2:1-29'), 'N7 seven churches: is written in pins.py'),
        'a held name set free': (lambda d: row(d, 'antichrist').update(status='proposed', section='Teaching'), 'N8 antichrist: is on hold in pins.py'),
        'an open name that holds a held one': (lambda d: row(d, 'good samaritan').__setitem__('also', ['the olivet discourse']), 'N8 the olivet discourse: holds a name or word'),
        'a held name spelled apart': (lambda d: row(d, 'good samaritan').__setitem__('also', ['anti christ']), 'N8 anti christ: holds a name or word'),
        'an open name with a word of a held subject': (lambda d: row(d, 'good samaritan').__setitem__('also', ['gay marriage passage']), 'N8 gay marriage passage: holds a name or word'),
        'a new held name that is not pinned': (lambda d: row(d, 'good samaritan').update(status='held', section='HELD'), 'N8 good samaritan: is held here and is not written in pins.py'),
        'a status that is neither': (lambda d: row(d, 'good samaritan').__setitem__('status', 'approved'), 'N3 good samaritan: status must be'),
    }
    refused = 0
    for what, (plant, want) in FAULTS.items():
        d = copy.deepcopy(src)
        if not common_plant(problems, what, plant, d): continue
        _, got, _ = build(d, held_ranges(), BARS)
        if any(want in g for g in got): refused += 1
        else: problems.append(f'self-test: the planted fault "{what}" was not refused ({want})')
    HAND_FAULTS = {
        'a change to a name that is not listed': ({'changes': [{'name': 'no such name', 'finding': 'NM-1', 'add_note': 'x'}]}, 'N6 change no such name: no such name'),
        'a change that changes nothing': ({'changes': [{'name': 'good samaritan', 'finding': 'NM-1', 'passage': 'Luke 10:25-37'}]}, 'N6 change good samaritan: it changes nothing'),
        'a change with no finding': ({'changes': [{'name': 'good samaritan', 'add_note': 'x'}]}, 'N6 change good samaritan: no finding named'),
        'a change that removes an other name the row does not have': ({'changes': [{'name': 'good samaritan', 'finding': 'NM-1', 'remove_also': ['lost son']}]}, 'N6 change good samaritan: `lost son` is not an other name'),
        'a change with a key the script does not know': ({'changes': [{'name': 'good samaritan', 'finding': 'NM-1', 'passages': 'Luke 10:25-38'}]}, 'N6 change good samaritan: unknown key'),
        'a finding that is only a letter': ({'changes': [{'name': 'good samaritan', 'finding': 'x', 'add_note': 'x'}]}, 'N6 change good samaritan: no finding named'),
        'a change that drops a guard caution': ({'changes': [{'name': 'absalom', 'finding': 'NM-10', 'note': 'his rebellion'}]}, 'N6 change absalom: the new note drops the guard caution'),
        'an addition whose held mark is a word': ({'additions': [{'name': 'a new name', 'finding': 'NM-1', 'passage': 'Luke 10:25-37', 'section': 'The life of Jesus', 'held': 'no'}]}, 'N6 addition a new name: held is true or absent'),
        'an addition with no finding': ({'additions': [{'name': 'a new name', 'passage': 'Luke 10:25-37', 'section': 'The life of Jesus'}]}, 'N6 addition a new name: no finding named'),
        'an addition in a section that does not exist': ({'additions': [{'name': 'a new name', 'finding': 'NM-1', 'passage': 'Luke 10:25-37', 'section': 'Other'}]}, 'N6 addition a new name: unknown section'),
        'an addition that repeats a listed name': ({'additions': [{'name': 'prodigal son', 'finding': 'NM-1', 'passage': 'Luke 15:11-32', 'section': 'Parables of Jesus'}]}, "N1 the name 'prodigal son' is given twice"),
    }
    for what, (h, want) in HAND_FAULTS.items():
        d, got = apply_hand(approved, h)
        got = got + build(d, held_ranges())[1]
        if any(want in g for g in got): refused += 1
        else: problems.append(f'self-test: the planted fault "{what}" was not refused ({want})')
    for f in ('names-by-hand.yaml', 'guards.yaml', 'disputed-passages.yaml'): problems += duplicate_key_problems(load_yaml, os.path.join(L, f))
    # N5 must fire: a row with no note on a barred passage
    d = copy.deepcopy(src); d.append({'name': 'a test name', 'status': 'proposed', 'section': 'The Old Testament', 'passage': 'Genesis 9:20-27'})
    if any(x.startswith('N5 a test name: no note') for x in build(d, held_ranges(), BARS)[2]): refused += 1
    else: problems.append('self-test: a name with no note on a barred passage was not reported (N5)')
    d[-1]['note'] = 'a note about something else'
    if any(x.startswith('N5 a test name: a note, but not about the guard') for x in build(d, held_ranges(), BARS)[2]): refused += 1
    else: problems.append('self-test: a name whose note is silent on the guard was not reported (N5)')

    for r in report: print(r)
    for p in problems: print('PROBLEM', p)
    names = doc['names']
    print(f'{len(names)} names ({sum(1 for n in names if n.get("held"))} held); other names {sum(len(n.get("also", [])) for n in names if not n.get("held"))}; '
          f'passages named {sum(1 + len(n.get("parallels", [])) for n in names if not n.get("held"))}; names on a held passage {len({r.split(":")[0] for r in report if r.startswith("N4")})}; '
          f'names on a barred passage with no word of the guard {sum(1 for r in report if r.startswith("N5"))}; '
          f'faults refused {refused} of {len(FAULTS) + len(HAND_FAULTS) + 2}; Problems: {len(problems)}')
    sys.exit(1 if problems else 0)
