"""Checks word-pages.json (Jesse's rule: a single word shows every verse that holds it, after the chosen passages).
 1. every verse of the World English Bible that holds the word lies inside a passage the page shows, or is in 'off';
 2. every passage after the lead holds the word (themeFollow excepted: hand-chosen theme passages);
 3. no passage is shown twice and no two shown passages overlap;
 4. lists, without failing, the shown passages that the guard table bars for the sentence searches of the same family
    (shown here by his word rule), and the rows of today's first 25 that do not hold the word and so do not follow.
Usage (from this folder): python3 -I check-word-pages.py <repo> > check-word-pages.txt"""
import json, re, sqlite3, sys
repo = sys.argv[1]
db = sqlite3.connect(f'file:{repo}/pipeline/output/fixture.db?mode=ro', uri=True)
verses = db.execute("select k.name,v.chapter,v.verse,v.text from verses v join books k on k.id=v.book_id where v.translation_id=1 order by k.id,v.chapter,v.verse").fetchall()
def norm(r):
    m = re.match(r'(.+) (\d+):(\d+)(?:-(\d+))?$', r); return m.group(1), int(m.group(2)), int(m.group(3)), int(m.group(4) or m.group(3))
def ov(x, y):
    a, b = norm(x), norm(y); return a[0] == b[0] and a[1] == b[1] and a[2] <= b[3] and b[2] <= a[3]
def text(ref):
    b, c, v1, v2 = norm(ref); return ' '.join(t for bb, cc, vv, t in verses if bb == b and cc == c and v1 <= vv <= v2)
wp = json.load(open(sys.argv[2] if len(sys.argv) > 2 else 'word-pages.json')); cand = json.load(open('follow-candidates.json'))
gf = {f['id']: f['barred'] for f in json.load(open('../guard-families.json'))['families']}
first = json.load(open('../crisis-rows/pages.json')); second = json.load(open('../crisis-rows-2/pages.json'))
groups = {}
for folder in ('../crisis-rows', '../crisis-rows-2'):
    for g in json.load(open(folder + '/candidates.json'))['groups']:
        for q in g['searches']: groups[q] = g
problems = []; total = 0
for pg in wp['pages']:
    q = pg['q']; g = groups[q]; pat = re.compile(pg['word'], re.I)
    after = pg['themeFollow'] + pg['first'] + pg['lowerPlain'] + pg['lowerHard'] + pg['last']
    shown = pg['lead'] + after
    holders = [f'{b} {ch}:{v}' for b, ch, v, t in verses if pat.search(t)]; total += len(holders)
    for r in holders:
        if not any(ov(r, s) for s in shown) and r not in pg['off']: problems.append(f'{q}: {r} holds the word and is neither shown nor in off')
        if r in pg['off'] and any(ov(r, s) for s in shown): problems.append(f'{q}: {r} is in off but lies inside a shown passage')
    syn = [v for vs in pg.get('synonyms', {}).values() if isinstance(vs, list) for v in vs]
    for r in pg['off']:
        if r not in holders and r not in syn: problems.append(f'{q}: {r} is in off but holds neither the word nor a counted synonym')
        if any(ov(r, s) for s in shown): problems.append(f'{q}: {r} is in off but lies inside a shown passage')
    if 'synRegexes' in pg:  # the synonym list must be every verse that prints a counted form
        nf = pg.get('notFormVerses', {}); rx = re.compile('|'.join(pg['synRegexes'].values()), re.I)
        want = [f'{b} {ch}:{v}' for b, ch, v, t in verses if rx.search(t) and not pat.search(t)]
        for r in want:
            if r not in syn and r not in nf: problems.append(f'{q}: {r} prints a counted synonym and is neither listed nor set aside with a reason')
        for r in nf:
            if r not in want: problems.append(f'{q}: {r} is set aside but prints no counted synonym')
        for r in syn:
            if r not in want: problems.append(f'{q}: {r} is listed as a synonym verse but prints none')
    for v in syn:
        if not text(v): problems.append(f'{q}: synonym verse {v} does not open')
        if not any(ov(v, s) for s in shown) and v not in pg['off']: problems.append(f'{q}: synonym verse {v} is neither shown nor in off')
    for r in pg['first'] + pg['lowerPlain'] + pg['lowerHard'] + pg['last']:
        if not pat.search(text(r)) and not any(ov(v, r) for v in syn): problems.append(f'{q}: {r} follows but holds neither the word nor a counted synonym')
    for i, a in enumerate(shown):
        for b in shown[i + 1:]:
            if ov(a, b): problems.append(f'{q}: {a} and {b} overlap')
    barred = [b for fam in g['guards'] for b in gf.get(fam, [])]
    barred += [b for a in first['guardAdditions'] if a['family'].replace(' (new family)', '') in g['guards'] or g['id'] in a.get('groups', [a['family']]) or set(a.get('groups', [])) & set(g['guards']) for b in a['passages']]
    barred += [b for a in second['guardAdditions'] if g['id'] in a['groups'] for b in a['passages']]
    hit = sorted({r for r in after for b in barred if ov(r, b)})
    notword = [r['ref'] for r in cand.get(q, {'rows': []})['rows'] if not pat.search(r['text']) and not any(ov(r['ref'], s) for s in shown)]
    print(f"===== {q}: {len(holders)} verses hold the word; lead {len(pg['lead'])} passages; after the lead {len(after)} passages (theme {len(pg['themeFollow'])}, first {len(pg['first'])}, lower {len(pg['lowerPlain']) + len(pg['lowerHard'])}, last {len(pg['last'])}); off {len(pg['off'])}")
    print(f"  shown by the word rule though barred for the family's sentence searches ({len(hit)}): {', '.join(hit) or 'none'}")
    print(f"  today's rows that do not hold the word and do not follow ({len(notword)}): {', '.join(notword) or 'none'}")
print('\nHow each page ends (a word page returns every row; an app that names no number gets the first 25):')
for pg in wp['pages']:
    rows = pg['themeFollow'] + pg['first'] + pg['lowerPlain'] + pg['lowerHard'] + pg['last']
    if 'close' in pg and pg['close'] not in pg['lead']: problems.append(f"{pg['q']}: the close {pg['close']} is not one of the chosen passages")
    allrows = [r for r in pg['lead'] if r != pg.get('close')] + rows + ([pg['close']] if 'close' in pg else [])  # as the build shows it: the close is moved, not repeated
    end = f"{pg['close']} (a chosen passage, moved to the last row)" if 'close' in pg else allrows[-1]
    print(f"  {pg['q']} ({len(allrows)} rows): ends on {end}" + (f"; row 25 is {allrows[24]}; hard rows in the first 25: {[r for r in allrows[:25] if r in pg['lowerHard']]}" if len(allrows) > 25 else ''))
print(f'\nVerses holding a word, all word pages: {total}\nProblems: {len(problems)}')
for p in problems: print('  ' + p)
