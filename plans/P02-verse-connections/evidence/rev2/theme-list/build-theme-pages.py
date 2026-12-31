# Builds theme-pages.json: the new themes Jesse agreed to on 2026-12-29 (Decision 16), the pages that
# answer their searches, and the single-word pages under his word rule (chosen passages first, then
# every verse that prints the word or a very similar word, in a sound order).
#   python3 -I build-theme-pages.py <repo>
# Nothing here is built into the engine. The pages are in the shape the build thread already imports
# (evidence/rev2/lead-pages/word-pages.json).
import ast, json, os, re, sqlite3, sys
D = ast.literal_eval(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data.py'), encoding='utf-8').read())
THEMES, PAGES, WORDS, JOINS, LEFT = D['THEMES'], D['PAGES'], D['WORDS'], D['JOINS'], D['LEFT']

repo = sys.argv[1]
c = sqlite3.connect('file:%s/pipeline/output/fixture.db?mode=ro' % repo, uri=True)
books = [r[0] for r in c.execute('select name from books order by id')]
VERSES = c.execute("select b.name, v.chapter, v.verse, v.text from verses v join books b on b.id=v.book_id where v.translation_id=1 order by b.id, v.chapter, v.verse").fetchall()
TEXT = {(b, ch, v): t for b, ch, v, t in VERSES}

def norm(r):
    m = re.match(r'^(.+?) (\d+):(\d+)(?:-(\d+))?$', r)
    if not m: raise SystemExit('bad reference: ' + r)
    b, ch, a, z = m.group(1), int(m.group(2)), int(m.group(3)), int(m.group(4) or m.group(3))
    if b not in books: raise SystemExit('unknown book: ' + r)
    for v in range(a, z + 1):
        if (b, ch, v) not in TEXT: raise SystemExit('not in the Bible text: ' + r)
    return b, ch, a, z
def covers(r):
    b, ch, a, z = norm(r); return [(b, ch, v) for v in range(a, z + 1)]
def name(k): return '%s %d:%d' % k
def order(k): return books.index(k[0]), k[1], k[2]
def rowkey(r): b, ch, a, _ = norm(r); return books.index(b), ch, a

problems = []
# guard families: the base table plus the additions approved with the first batch of crisis pages
_here = os.path.dirname(os.path.abspath(__file__))
BARRED = {f['id']: list(f['barred']) for f in json.load(open(os.path.join(_here, '..', 'guard-families.json')))['families']}
for a_ in json.load(open(os.path.join(_here, '..', 'crisis-rows', 'pages.json')))['guardAdditions']:
    fam = a_['family'].replace(' (new family)', '')
    for g_ in set([fam] + (a_.get('groups') or [])):
        if g_ in BARRED: BARRED[g_] += [b for b in a_['passages'] if re.match(r'^(.+?) (\d+):(\d+)(?:-(\d+))?$', b)]
# bars ruled after Release A froze (later-set/changes.json), e.g. Luke 6:29 and Galatians 3:13 from the critic's round 13
for a_ in json.load(open(os.path.join(_here, '..', 'later-set', 'changes.json'))).get('guardAdditions', []):
    for g_ in set([a_['family']] + (a_.get('groups') or [])):
        if g_ in BARRED: BARRED[g_] += list(a_['passages'])
# no search may be answered twice: not by two pages here, and not by a page here and an approved crisis page
_seen = {}
def _walk(o, src):
    if isinstance(o, dict):
        for k_ in ('searches', 'qs', 'wordings'):
            if isinstance(o.get(k_), list):
                for q_ in o[k_]:
                    if isinstance(q_, str): _seen.setdefault(q_.lower(), []).append('%s:%s' % (src, o.get('id') or o.get('page') or ''))
        for v_ in o.values(): _walk(v_, src)
    elif isinstance(o, list):
        for v_ in o: _walk(v_, src)
for f_ in ('crisis-rows/pages-amended.json', 'crisis-rows-2/pages-amended.json', 'crisis-rows-3/pages.json'):
    _walk(json.load(open(os.path.join(_here, '..', f_))), f_.split('/')[0])
for pid_, p_ in PAGES.items():
    for q_ in p_.get('searches', []): _seen.setdefault(q_.lower(), []).append('here:' + pid_)
for j_ in JOINS: _seen.setdefault(j_['search'].lower(), []).append('here:join to ' + j_['page'])
for q_, where_ in sorted(_seen.items()):
    if len(where_) > 1 and any(x.startswith('here:') for x in where_) and len(set(where_)) > 1:
        problems.append('search "%s" is answered twice: %s' % (q_, ', '.join(where_)))
out = {'note': 'Theme work before the freeze (DESIGN.md Item 9). Not built. Chosen passages and orders are verified by the separate critical reader (second-reader-ledger.md).',
       'themes': THEMES, 'pages': [], 'wordPages': [], 'joins': JOINS, 'leftAlone': LEFT}

for pid, p in PAGES.items():
    for r in p['passages']: norm(r)
    if len(p['passages']) > 10: problems.append('%s has more than ten passages' % pid)
    seen = set()
    for r in p['passages']:
        for k in covers(r):
            if k in seen: problems.append('%s shows %s twice' % (pid, name(k)))
            seen.add(k)
    for r in p['passages']:  # a page that carries guard families shows nothing those families bar, unless the exception is written down
        for fam in p.get('guards', []):
            if any(set(covers(r)) & set(covers(b)) for b in BARRED.get(fam, [])) and r not in p.get('guardExceptions', {}):
                problems.append('%s: %s is barred for the %s family' % (pid, r, fam))
    out['pages'].append(dict(id=pid, **p))

import copy
def _overlaps(r, refs): return any(set(covers(r)) & set(covers(x)) for x in refs)
for i_, w_ in enumerate(WORDS):  # a page that takes another word page's rows under its own chosen passages
    if 'like' in w_:
        base = copy.deepcopy(next(x for x in WORDS if x['qs'][0] == w_['like']))
        newLead = PAGES[w_['page']]['passages']
        for k_ in ('first', 'plainTop', 'plain', 'plainEnd', 'hardTop', 'hard', 'hardEnd', 'last'):
            if k_ in base: base[k_] = [r for r in base[k_] if not _overlaps(r, newLead)]
        base['first'] = w_.get('firstTop', []) + base.get('first', [])
        base['plain'] = base.get('plain', []) + w_.get('plainAdd', [])
        base['notes'] = [n_ for n_ in base.get('notes', []) if not any(d_ in n_ for d_ in w_.get('notesDrop', []))] + w_.get('notesAdd', [])
        base.update({k_: v_ for k_, v_ in w_.items() if k_ not in ('like', 'firstTop', 'plainAdd', 'notesAdd', 'notesDrop')})
        WORDS[i_] = base
for w in WORDS:
    rx = re.compile(w['forms'], re.I)
    extra = set()
    for form, refs in w.get('synonyms', {}).items():
        for r in refs: extra.update(covers(r))
    holding = [(b, ch, v) for b, ch, v, t in VERSES if rx.search(t)]
    holding = sorted(set(holding) | extra, key=order)
    lead = PAGES[w['page']]['passages']
    close = w.get('close')
    if close and close not in lead: problems.append('%s: close %s is not a chosen passage' % (w['qs'][0], close))
    inLead = set(k for r in lead for k in covers(r))
    aside = {}
    for r, why in w.get('setAside', {}).items():
        for k in covers(r): aside[k] = why
    asideRx = [(re.compile(p, re.I), why) for p, why in w.get('setAsideRx', [])]
    off = {}
    for r, why in w.get('off', {}).items():
        for k in covers(r): off[k] = why
    used = {}
    def take(rows, group):
        res = []
        for r in rows:
            ks = covers(r)
            hit = [k for k in ks if k in holding]
            if not hit: problems.append('%s: %s (%s) prints no counted word' % (w['qs'][0], r, group))
            for k in ks:
                if k in used: problems.append('%s: %s is shown twice (%s and %s)' % (w['qs'][0], name(k), used[k], group))
                if k in inLead: problems.append('%s: %s (%s) is already inside a chosen passage' % (w['qs'][0], name(k), group))
                if k in off or k in aside: problems.append('%s: %s (%s) is also left off or set aside' % (w['qs'][0], name(k), group))
                used[k] = group
            res.append(r)
        return res
    first = take(w.get('first', []), 'first')
    last = take(w.get('last', []), 'last')
    plainTop = take(w.get('plainTop', []), 'plain')
    hardTop = take(w.get('hardTop', []), 'hard')
    hardEnd = take(w.get('hardEnd', []), 'hard')
    plainEnd = take(w.get('plainEnd', []), 'plain')
    plainX = take(w.get('plain', []), 'plain')
    hardX = take(w.get('hard', []), 'hard')
    showAs = {}
    for v, psg in w.get('showAs', {}).items():
        for k in covers(v): showAs[k] = psg
    G = re.compile(w['hardRx'], re.I) if w.get('hardRx') else None
    restPlain, restHard, setAside = [], [], {}
    for k in holding:
        if k in inLead or k in used or k in off: continue
        if k in aside: setAside[name(k)] = aside[k]; continue
        t = TEXT[k]
        hitAside = next((why for p, why in asideRx if p.search(t) and not re.search(w.get('keepRx', r'$^'), t, re.I)), None)
        if hitAside: setAside[name(k)] = hitAside; continue
        row = showAs.get(k, name(k))
        for kk in covers(row):
            if kk in used and kk != k and used[kk] != 'auto:' + row: problems.append('%s: %s is shown twice (%s and in %s)' % (w['qs'][0], name(kk), used[kk], row))
            used[kk] = 'auto:' + row
        tgt = restHard if (G and G.search(t)) else restPlain
        if row not in tgt and row not in restPlain and row not in restHard: tgt.append(row)
    plain = plainTop + sorted(plainX + restPlain, key=rowkey) + plainEnd
    hard = hardTop + sorted(hardX + restHard, key=rowkey) + hardEnd
    if close:
        shownLead = [r for r in lead if r != close]
    else:
        shownLead = list(lead)
    if w.get('row25'):  # what an app that names no number stops on: put this row at place 25 (order within a group is free)
        r25 = w['row25']; grp = first if r25 in first else plain if r25 in plain else None
        start = len(shownLead) + (0 if grp is first else len(first))
        if grp is None or not (start <= 24 < start + len(grp)): problems.append('%s: row25 %s cannot stand at row 25 (its group runs from row %s)' % (w['qs'][0], r25, start + 1 if grp is not None else '?'))
        else: grp.remove(r25); grp.insert(24 - start, r25)
    # every verse holding a counted word is on the page once, set aside with a reason, or left off with a reason
    onPage = set(k for r in shownLead + first + plain + hard + last + ([close] if close else []) for k in covers(r))
    for k in holding:
        if k not in onPage and name(k) not in setAside and k not in off:
            problems.append('%s: %s holds a counted word and is nowhere' % (w['qs'][0], name(k)))
    rows = shownLead + first + plain + hard + last + ([close] if close else [])
    seen = {}
    for r in rows:
        for k in covers(r):
            if k in seen: problems.append('%s: %s appears in two rows (%s, %s)' % (w['qs'][0], name(k), seen[k], r))
            seen[k] = r
    for q in w['qs']:
        out['wordPages'].append({'q': q, 'word': w['forms'], 'counts': w['counts'], 'leadFrom': w['page'], 'lead': shownLead,
                                 'themeFollow': [], 'first': first, 'lowerPlain': plain, 'lowerHard': hard, 'last': last,
                                 'off': {name(k): why for k, why in sorted(off.items(), key=lambda x: order(x[0]))},
                                 'notFormVerses': setAside, 'close': close, 'closeWhy': w.get('closeWhy'),
                                 'synonyms': w.get('synonyms', {}), 'notes': w.get('notes', []),
                                 'rows': len(rows), 'holding': len(holding), 'row25': rows[24] if len(rows) > 24 else None})

json.dump(out, open('theme-pages.json', 'w'), indent=1, ensure_ascii=False)
for p in out['wordPages']:
    print(p['q'], '| rows', p['rows'], '| holding', p['holding'], '| first', len(p['first']), '| plain', len(p['lowerPlain']), '| hard', len(p['lowerHard']),
          '| last', len(p['last']), '| off', len(p['off']), '| set aside', len(p['notFormVerses']), '| ends', (p['close'] or (p['last'] or p['lowerHard'] or p['lowerPlain'] or p['first'] or p['lead'])[-1]))
print('pages', len(out['pages']), '| word pages', len(out['wordPages']), '| joins', len(JOINS), '| left alone', len(LEFT))
print('Problems:', len(problems))
for x in problems[:60]: print('  ', x)
