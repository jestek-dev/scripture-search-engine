"""Every row that follows the lead today for the nine bare words that get a lead page (five approved in the first batch,
four proposed in the second), on both databases, with the full text of the verse or range shown and the engine's reasons.
Usage (from this folder): python3 -I follow-candidates.py <repo> > follow-candidates.txt
Reads ../crisis-rows/{pages.json,today-*.json}, ../crisis-rows-2/{pages.json,today-*.json} and the test database for verse text."""
import json, re, sqlite3, sys
repo = sys.argv[1]
db = sqlite3.connect(f'file:{repo}/pipeline/output/fixture.db?mode=ro', uri=True)
def norm(r):
    m = re.match(r'(.+) (\d+):(\d+)(?:-(\d+))?$', r); return m.group(1), int(m.group(2)), int(m.group(3)), int(m.group(4) or m.group(3))
def ov(x, y):
    a, b = norm(x), norm(y); return a[0] == b[0] and a[1] == b[1] and a[2] <= b[3] and b[2] <= a[3]
def text(ref):
    b, c, v1, v2 = norm(ref)
    rows = db.execute("select v.text from verses v join books k on k.id=v.book_id where k.name=? and v.chapter=? and v.verse between ? and ? and v.translation_id=1 order by v.verse", (b, c, v1, v2)).fetchall()
    return ' '.join(r[0] for r in rows)
out = {}
for folder in ('../crisis-rows', '../crisis-rows-2'):
    p = json.load(open(f'{folder}/pages.json'))
    leads = {x['q']: x for x in p['leadPages']['pages']}
    seen = {}
    for f, name in (('today-fixture.json', 'test'), ('today-shipped.json', 'shipped')):
        for g in json.load(open(f'{folder}/{f}'))['groups']:
            for s in g['searches']:
                if s['q'] in leads:
                    for r in s['rows']:
                        d = seen.setdefault((s['q'], r['ref']), {'pos': {}, 'reasons': set(), 'themes': set()})
                        d['pos'][name] = r['pos']; d['reasons'] |= {x.split(':')[0] for x in r['reasons']}; d['themes'] |= set(map(str, r['themes']))
    for q, x in leads.items():
        rows = []
        for (qq, ref), d in seen.items():
            if qq != q or any(ov(ref, l) for l in x['lead']): continue
            rows.append({'ref': ref, 'pos': d['pos'], 'reasons': sorted(d['reasons']), 'theme': bool(d['themes']), 'text': text(ref)})
        rows.sort(key=lambda r: min(r['pos'].values()))
        out[q] = {'leadFrom': x['leadFrom'], 'lead': x['lead'], 'leave': x['leave'], 'rows': rows}
json.dump(out, open('follow-candidates.json', 'w'), ensure_ascii=False, indent=1)
for q, x in out.items():
    print(f"===== {q}: lead page {x['leadFrom']} ({len(x['lead'])} passages); {len(x['rows'])} rows follow today in the first 25 of either database")
    for r in x['rows']:
        print(f"{r['ref']} | {r['pos']} | {'theme ' if r['theme'] else ''}{','.join(r['reasons'])}\n    {r['text']}")
