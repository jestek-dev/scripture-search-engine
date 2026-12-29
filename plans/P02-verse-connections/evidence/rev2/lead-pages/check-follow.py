"""Checks follow-lists.json. For each of the nine bare words:
 1. every verse of the World English Bible that holds the word (the page's 'word' pattern) is in the lead, on the follow
    list, or on the left-off list with a category: none is unread;
 2. every verse on the follow list holds the word, and every themeFollow passage is a theme row of that search today;
 3. no passage that may follow overlaps a passage barred for the search's guard families (guard-families.json, the
    additions Jesse approved in the first batch, and the additions proposed in the second batch for that group);
 4. every row of today's first 25 on either database is accounted for: lead, follow, left off, or 'does not hold the word'.
Usage (from this folder): python3 -I check-follow.py <repo> > check-follow.txt   (run follow-candidates.py first)"""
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
fl = json.load(open('follow-lists.json')); cand = json.load(open('follow-candidates.json'))
gf = {f['id']: f['barred'] for f in json.load(open('../guard-families.json'))['families']}
first = json.load(open('../crisis-rows/pages.json')); second = json.load(open('../crisis-rows-2/pages.json'))
groups = {}
for folder in ('../crisis-rows', '../crisis-rows-2'):
    for g in json.load(open(folder + '/candidates.json'))['groups']:
        for q in g['searches']: groups[q] = g
problems = []
for pg in fl['pages']:
    q = pg['q']; c = cand[q]; lead = c['lead']; g = groups[q]
    cats = fl['categories']
    for ref, (cat, why) in pg['leftOff'].items():
        if cat not in cats: problems.append(f'{q}: unknown category {cat} for {ref}')
    pat = re.compile(pg['word'], re.I)
    holders = [f'{b} {ch}:{v}' for b, ch, v, t in verses if pat.search(t)]
    unread = [r for r in holders if not any(ov(r, l) for l in lead) and not any(ov(r, f) for f in pg['follow']) and r not in pg['leftOff']]
    for r in unread: problems.append(f'{q}: {r} holds the word and is neither on the follow list nor left off')
    for r in pg['follow']:
        if not pat.search(text(r)): problems.append(f'{q}: {r} is on the follow list but does not hold the word')
        if any(ov(r, l) for l in lead): problems.append(f'{q}: {r} is already in the lead')
    for r in pg['leftOff']:
        if r not in holders: problems.append(f'{q}: {r} is left off as a word verse but does not hold the word')
        if any(ov(r, f) for f in pg['follow'] + lead): problems.append(f'{q}: {r} is left off but lies inside a passage that shows')
    themeRows = {r['ref'] for r in c['rows'] if r['theme']}
    for r in pg['themeFollow']:
        if r not in themeRows: problems.append(f'{q}: {r} is in themeFollow but is not a theme row of this search today')
    for r in themeRows:
        if r not in pg['themeFollow'] and r not in pg.get('themeLeftOff', {}): problems.append(f'{q}: theme row {r} is neither in themeFollow nor in themeLeftOff')
    barred = [b for fam in g['guards'] for b in gf.get(fam, [])]
    barred += [b for a in first['guardAdditions'] if a['family'].replace(' (new family)', '') in g['guards'] or g['id'] in a.get('groups', [a['family']]) or set(a.get('groups', [])) & set(g['guards']) for b in a['passages']]
    barred += [b for a in second['guardAdditions'] if g['id'] in a['groups'] for b in a['passages']]
    may = pg['themeFollow'] + pg['follow']
    for r in may:
        for b in barred:
            if ov(r, b): problems.append(f'{q}: {r} may follow but overlaps {b}, barred for this search')
    other = [r for r in c['rows'] if r['ref'] not in may and r['ref'] not in pg['leftOff'] and r['ref'] not in pg.get('themeLeftOff', {})]
    stray = [r['ref'] for r in other if pat.search(r['text']) and not any(ov(r['ref'], x) for x in list(pg['leftOff']) + may)]
    for r in stray: problems.append(f"{q}: today's row {r} holds the word and is not accounted for")
    print(f"===== {q} (batch {pg['batch']}; guards: {', '.join(g['guards']) or 'none'}; {len(barred)} barred passages checked)")
    print(f"  lead: {len(lead)} passages from page {c['leadFrom']}")
    print(f"  verses that hold the word: {len(holders)}; in the lead {sum(any(ov(r, l) for l in lead) for r in holders)}; inside a following passage {sum(any(ov(r, f) for f in pg['follow']) for r in holders)}; left off {len(pg['leftOff'])}")
    print(f"  may follow, in order: {', '.join(may) or 'nothing'}")
    print(f"  today's rows that do not hold the word and do not follow ({len(other) - sum(1 for r in other if pat.search(r['text']))}): {', '.join(r['ref'] for r in other if not pat.search(r['text']))}")
    below = [r for r in pg['follow'] if r not in {x['ref'] for x in c['rows']}]
    if below: print(f"  on the follow list but below today's first 25 on both databases: {', '.join(below)}")
print(f'\nProblems: {len(problems)}')
for p in problems: print('  ' + p)
