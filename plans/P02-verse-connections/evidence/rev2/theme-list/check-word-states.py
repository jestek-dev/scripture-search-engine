# Checks word-states.txt: every one of the 132 everyday words has exactly one state, every theme id and page id exists,
# every passage is in the test database.   python3 -I check-word-states.py <repo>
import re, sqlite3, sys, json, os, ast, collections
R = sys.argv[1]
c = sqlite3.connect('file:%s/pipeline/output/fixture.db?mode=ro' % R, uri=True)
def has(b, ch, v):
    return c.execute("select 1 from verses v join books b on b.id=v.book_id where v.translation_id=1 and b.name=? and v.chapter=? and v.verse=?", (b, ch, v)).fetchone() is not None
def ok(ref):
    m = re.match(r'^(.+?) (\d+):(\d+)(?:-(\d+))?$', ref)
    return bool(m) and has(m.group(1), int(m.group(2)), int(m.group(3))) and has(m.group(1), int(m.group(2)), int(m.group(4) or m.group(3)))
themes = set(f[:-5] for f in os.listdir(R + '/ontology/concepts') if f.endswith('.yaml'))
D = ast.literal_eval(open('data.py').read())
new = set(t['id'] for t in D['THEMES'])
pages = set(D['PAGES'])
for f in ['../crisis-rows/pages.json', '../crisis-rows-2/pages.json', '../crisis-rows-3/pages.json']:
    pg = json.load(open(f))['pages']
    pages |= set(pg) if isinstance(pg, dict) else set(p['id'] for p in pg)
STATES = {'THEME', 'NEW', 'CANDIDATE', 'SENSE', 'PAGE', 'REFUSED', 'HELD', 'NONE', 'NAME', 'OCCASION'}
want = set(json.load(open('../results/topic-words-classified.json'))['classes'])
problems = []; seen = collections.Counter(); count = collections.Counter(); rows = 0
for n, line in enumerate(open('word-states.txt'), 1):
    line = line.rstrip('\n')
    if not line.strip() or line.startswith('#'): continue
    parts = [p.strip() for p in line.split('|')]
    if len(parts) != 5: problems.append('line %d: %d fields' % (n, len(parts))); continue
    words, state, th, ps, note = parts; rows += 1
    if state not in STATES: problems.append('line %d: unknown state %s' % (n, state))
    ws = [w.strip() for w in words.split(';') if w.strip()]
    for w in ws: seen[w] += 1; count[state] += 1
    for t in [x.strip() for x in th.split(';') if x.strip()]:
        if t.startswith('page:'):
            if t[5:] not in pages: problems.append('line %d: no such page %s' % (n, t))
        elif t not in themes and t not in new: problems.append('line %d: no such theme %s' % (n, t))
    for p in [x.strip() for x in ps.split(';') if x.strip()]:
        if not ok(p): problems.append('line %d: passage not found: %s' % (n, p))
    if state in ('THEME', 'SENSE', 'CANDIDATE') and not th: problems.append('line %d: %s with no theme' % (n, state))
    if state == 'CANDIDATE':
        for t in th.split(';'):
            if t.strip() not in new: problems.append('line %d: candidate theme %s has no card in data.py' % (n, t.strip()))
for w in sorted(want - set(seen)): problems.append('everyday word with no state: ' + w)
for w, k in seen.items():
    if k > 1: problems.append('word given %d times: %s' % (k, w))
print('lines %d | words %d | of the 132 everyday words covered %d | extra words recorded %d' % (rows, len(seen), len(want & set(seen)), len(set(seen) - want)))
print('by state: ' + ', '.join('%s %d' % (s, count[s]) for s in sorted(count)))
for p in problems: print('PROBLEM', p)
print('Problems: %d' % len(problems))
