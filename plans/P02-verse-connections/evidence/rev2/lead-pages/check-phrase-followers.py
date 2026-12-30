# Proves, for every search answered by a fixed page that is not a single-word page: each verse of the Bible that prints the
# exact words typed is inside a passage of the page, or is a follower in phrase-followers.json, or is listed there as left
# off with a reason. Also: every follower prints the words; no follower overlaps the page or another follower.
#   python3 -I check-phrase-followers.py <repo> > check-phrase-followers.txt
import json, re, sqlite3, sys
repo = sys.argv[1]
db = sqlite3.connect(f'file:{repo}/pipeline/output/fixture.db?mode=ro', uri=True)
V = [(b, c, v, t) for b, c, v, t in db.execute("select k.name,v.chapter,v.verse,v.text from verses v join books k on k.id=v.book_id where v.translation_id=1 order by v.book_id,v.chapter,v.verse")]
norm = lambda s: re.sub(r'\s+', ' ', re.sub(r"[^a-z0-9 ]", " ", s.lower().replace("’", "").replace("'", ""))).strip()
NV = [(b, c, v, ' ' + norm(t) + ' ') for b, c, v, t in V]
def span(ref):
    m = re.match(r'(.+) (\d+):(\d+)(?:-(\d+))?$', ref); return m.group(1), int(m.group(2)), int(m.group(3)), int(m.group(4) or m.group(3))
def ov(a, b):
    A, B = span(a), span(b); return A[0] == B[0] and A[1] == B[1] and A[2] <= B[3] and B[2] <= A[3]
wp = {p['q'] for p in json.load(open('word-pages.json'))['pages']}
pf = json.load(open('phrase-followers.json'))['searches']
pages = {}
for f in ('../crisis-rows/pages-amended.json', '../crisis-rows-2/pages-amended.json', '../crisis-rows-3/pages.json'):
    d = json.load(open(f))
    for p in d['pages']:
        for q in p['searches']: pages[q] = (p['id'], p['passages'])
    for j in d.get('joins', []): pages.setdefault(j['q'], ('join ' + j['page'], []))
first = {p['id']: p['passages'] for p in json.load(open('../crisis-rows/pages-amended.json'))['pages']}
problems = []; n = 0; printed = 0
for q, (pid, passages) in sorted(pages.items()):
    if q in wp: continue
    if pid.startswith('join '): passages = first.get(pid[5:], [])
    n += 1; k = ' ' + norm(q) + ' '
    holders = [f'{b} {c}:{v}' for b, c, v, t in NV if k in t]
    e = pf.get(q, {'follows': [], 'leftOff': {}})
    if holders: printed += 1; print(f"`{q}` (page {pid}): {len(holders)} verse(s) print the words; on the page {sum(any(ov(h, s) for s in passages) for h in holders)}, followers {len(e['follows'])}, left off {len(e['leftOff'])}")
    for h in holders:
        if not any(ov(h, s) for s in passages + e['follows']) and h not in e['leftOff']: problems.append(f'{q}: {h} prints the words and is not on the page, not a follower, not left off')
    for r in e['follows']:
        near = e.get('near', {}).get(r)
        if near:
            if ' ' + norm(near) + ' ' not in ' ' + norm(' '.join(t for b, cc, v, t in V if ov(f'{b} {cc}:{v}', r))) + ' ': problems.append(f'{q}: follower {r} does not print its near wording "{near}"')
        elif not any(ov(h, r) for h in holders): problems.append(f'{q}: follower {r} does not print the words')
        if any(ov(r, s) for s in passages): problems.append(f'{q}: follower {r} overlaps the page')
    for r in e['leftOff']:
        if r not in holders: problems.append(f'{q}: left-off {r} does not print the words')
    for i, a in enumerate(e['follows']):
        for b in e['follows'][i + 1:]:
            if ov(a, b): problems.append(f'{q}: followers {a} and {b} overlap')
for q in pf:
    if q not in pages: problems.append(f'{q}: listed but no fixed page answers it')
print(f'\nSearches checked: {n}; searches whose exact words a verse prints: {printed}')
for p in problems: print('PROBLEM:', p)
print(f'Problems: {len(problems)}')
