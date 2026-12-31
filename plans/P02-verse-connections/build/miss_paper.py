#!/usr/bin/env python3
"""The third reader's paper of a miss check (READERS-RULES section 10, points 5 and 6).
    python3 miss_paper.py <reading dir> <out dir> <readers> <found.jsonl> ...
Compares what the miss readers found (same theme, overlapping verses) with the settled records. On the paper, unmarked:
every found pair that is not settled as direct or central, at least 60 of the settled strong ones, and weak ones."""
import collections, glob, hashlib, json, re, sys
base, out, readers = sys.argv[1], sys.argv[2], int(sys.argv[3])
found = [json.loads(l) for f in sys.argv[4:] for l in open(f) if l.strip()]
recs = [json.loads(l) for f in glob.glob(f'{base}/*.jsonl') for l in open(f)]
recs = [r for r in recs if r['status'] != 'note']
STRONG = {'central', 'direct'}
h = lambda s: hashlib.sha256(('miss|' + s).encode()).hexdigest()
def span(ref):
    m = re.match(r'(.+?) (\d+):(\d+)(?:-(?:(\d+):)?(\d+))?$', ref); c, v = int(m[2]), int(m[3])
    return m[1], (c, v), (int(m[4] or c), int(m[5] or v))
def rspan(r):
    p = r['passage']; return p['book'], (p['from']['chapter'], p['from']['verse']), (p['to']['chapter'], p['to']['verse'])
def ref(r):
    b, s, e = rspan(r); return f'{b} {s[0]}:{s[1]}' + ('' if s == e else f'-{e[1]}' if s[0] == e[0] else f'-{e[0]}:{e[1]}')
over = lambda a, b: a[0] == b[0] and a[1] <= b[2] and b[1] <= a[2]
ask, tally = [], collections.Counter()
for n, f in enumerate(found):
    hit = [r for r in recs if r['theme'] == f['theme'] and over(span(f['at']), rspan(r))]
    shown = [r for r in hit if r['grade'] in STRONG and r['status'] == 'proposed']
    f['state'] = 'settled-strong' if shown else 'held' if any(r['status'] == 'held' for r in hit) else 'unsafe' if any(r['grade'] in STRONG and r['status'] == 'rejected' for r in hit) else 'lower' if hit else 'absent'
    f['records'] = [r['id'] for r in hit]; tally[f['state']] += 1
    if f['state'] in ('lower', 'absent'): ask.append({'ref': f['at'], 'theme': f['theme'], 'kind': 'found-' + f['state'], 'found': n})
strong = sorted([r for r in recs if r['grade'] in STRONG and r['status'] == 'proposed'], key=lambda r: h(r['id']))
weak = sorted([r for r in recs if r['grade'] in ('supporting', 'not-about') and not any(r['id'] in f['records'] for f in found)], key=lambda r: h(r['id']))
items = ask + [{'ref': ref(r), 'theme': r['theme'], 'kind': 'settled', 'record': r['id']} for r in strong[:60]] + [{'ref': ref(r), 'theme': r['theme'], 'kind': 'weak', 'record': r['id']} for r in weak[:30]]
items.sort(key=lambda x: (span(x['ref'])[0], span(x['ref'])[1][0], h(x['ref'] + x['theme'] + x['kind'])))
papers, at, ch = [[] for _ in range(readers)], 0, None
for x in items:
    c = span(x['ref'])[0], span(x['ref'])[1][0]
    if c != ch and len(papers[at]) >= len(items) / readers - 8 and at < readers - 1: at += 1
    ch = c; x['id'] = f'm{at + 1}-{len(papers[at]) + 1:03d}'; papers[at].append({k: x[k] for k in ('id', 'ref', 'theme')})
for n, p in enumerate(papers): json.dump(p, open(f'{out}/items-{n + 1}.json', 'w'), indent=0)
json.dump({'found': found, 'items': items}, open(f'{out}/key.json', 'w'), indent=0)
print(len(found), 'found:', dict(tally), '| settled strong', len(strong), '| on the paper', collections.Counter(x['kind'] for x in items), [len(p) for p in papers])
