#!/usr/bin/env python3
"""The blind regrade of the trial (READERS-RULES section 10, point 3).
    python3 regrade_papers.py <repo> <out dir> <readers>
Takes every record marked supporting for "not the main subject" that is not rejected, and mixes in settled strong records
(one for every eight) and every pair a reader called not-about, so that nothing on the paper tells which is which.
Writes items-<n>.json (id, ref, theme) for `readingReview.ts paper`, and key.json, which no reader sees."""
import glob, hashlib, json, sys, yaml
repo, out, readers = sys.argv[1], sys.argv[2], int(sys.argv[3])
base = f'{repo}/ontology/connections/pilot'
recs = {}
for f in glob.glob(f'{base}/*.jsonl'):
    for l in open(f):
        r = json.loads(l); recs[r['id']] = r
why = {}
for f in glob.glob(f'{base}/sheets/*/*.yaml'):
    d = yaml.load(open(f), yaml.BaseLoader)  # the safe loader reads 14:9 as a number
    for r in d.get('records') or []: why[(d['book'], r['at'], r['theme'])] = r.get('because')
def ref(p):
    a, b = p['from'], p['to']
    return f"{p['book']} {a['chapter']}:{a['verse']}" + ('' if a == b else f"-{b['verse']}" if a['chapter'] == b['chapter'] else f"-{b['chapter']}:{b['verse']}")
h = lambda s: hashlib.sha256(('regrade|' + s).encode()).hexdigest()
need, strong, no = [], [], []
for i, r in recs.items():
    if r['status'] == 'note': continue
    k = (r['passage']['book'], ref(r['passage']).split(' ')[-1], r['theme'])
    b = why.get(k)
    if r['grade'] == 'not-about': no.append(i)
    elif r['status'] == 'rejected': continue
    elif r['grade'] in ('central', 'direct'): strong.append(i)
    elif b is not None and str(b).startswith('not-the-main-subject'): need.append(i)
strong = sorted(strong, key=h)[:len(need) // 8]
items = need + strong + no
order = {b: n for n, b in enumerate(dict.fromkeys(v['book_name'] for v in (lambda d: d if isinstance(d, list) else d['verses'])(json.load(open(f'{repo}/pipeline/fixtures/web-subset.json')))))}
items.sort(key=lambda i: (order[recs[i]['passage']['book']], recs[i]['passage']['from']['chapter'], recs[i]['passage']['from']['verse'], h(i)))
key, papers, at = [], [[] for _ in range(readers)], 0
chapter = None
for n, i in enumerate(items):
    c = (recs[i]['passage']['book'], recs[i]['passage']['from']['chapter'])
    if c != chapter and len(papers[at]) >= len(items) / readers - 4 and at < readers - 1: at += 1
    chapter = c; num = f'g{at + 1}-{len(papers[at]) + 1:03d}'
    papers[at].append({'id': num, 'ref': ref(recs[i]['passage']), 'theme': recs[i]['theme']})
    key.append({'id': num, 'record': i, 'kind': 'regrade' if i in set(need) else 'strong' if i in set(strong) else 'not-about'})
for n, p in enumerate(papers): json.dump(p, open(f'{out}/items-{n + 1}.json', 'w'), indent=0)
json.dump(key, open(f'{out}/key.json', 'w'), indent=0)
print(len(need), 'to regrade;', len(strong), 'strong and', len(no), 'not-about mixed in;', [len(p) for p in papers])
