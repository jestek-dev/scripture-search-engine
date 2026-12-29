"""The four bare words of this batch that get a lead page (pages.json leadPages): what follows the lead once the proposed
word matches leave, and whether any passage already barred for the search's guard families remains among what follows.
Usage: python3 -I lead-words-today.py > lead-words-today.txt   (from this folder; reads today-*.json, pages.json, candidates.json,
../guard-families.json and the bars approved in ../crisis-rows/pages.json)"""
import json, re
p = json.load(open('pages.json')); c = json.load(open('candidates.json'))
gf = {f['id']: f['barred'] for f in json.load(open('../guard-families.json'))['families']}
first = json.load(open('../crisis-rows/pages.json'))['guardAdditions']
group = {q: g for g in c['groups'] for q in g['searches']}
def norm(r):
    m = re.match(r'(.+) (\d+):(\d+)(?:-(\d+))?$', r); return m.group(1), int(m.group(2)), int(m.group(3)), int(m.group(4) or m.group(3))
def ov(x, y):
    a, b = norm(x), norm(y); return a[0] == b[0] and a[1] == b[1] and a[2] <= b[3] and b[2] <= a[3]
seen = {}
for f in ('today-fixture.json', 'today-shipped.json'):
    for g in json.load(open(f))['groups']:
        for s in g['searches']:
            for r in s['rows']:
                d = seen.setdefault((s['q'], r['ref']), {'pos': {}, 'ex': r.get('excerpt', ''), 'theme': bool(r['themes'])})
                d['pos']['test' if 'fixture' in f else 'shipped'] = r['pos']
allp = {r for x in p['pages'] for r in x['passages']}
for x in p['leadPages']['pages']:
    q = x['q']; g = group[q]
    assert all(r in allp for r in x['lead']), 'lead passage not on a page of this batch: ' + q
    barred = [b for fam in g['guards'] for b in gf.get(fam, [])]
    barred += [b for a in first if a['family'].replace(' (new family)', '') in g['guards'] or set(a.get('groups', [])) & set(g['guards']) for b in a['passages']]
    barred += [b for a in p['guardAdditions'] if g['id'] in a['groups'] for b in a['passages']]
    gone = x['leave']['approved'] + x['leave']['proposed']
    rest = sorted((min(d['pos'].values()), ref, d) for (qq, ref), d in seen.items() if qq == q and not any(ov(ref, l) for l in x['lead']) and not any(ov(ref, l) for l in gone))
    still = [ref for _, ref, _ in rest if any(ov(ref, b) for b in barred)]
    print(f"===== {q}: lead {len(x['lead'])} passages (page {x['leadFrom']}); proposed to leave: {', '.join(x['leave']['proposed']) or 'none'}")
    print(f"  barred passages still among what follows: {', '.join(still) or 'none'}")
    for pos, ref, d in rest:
        print(f"  {ref} {d['pos']}{'' if d['theme'] else ' (not a theme row)'}\n       {d['ex'][:200]}")
