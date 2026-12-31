#!/usr/bin/env python3
"""The second blind regrade (READERS-RULES section 10, point 3).
    python3 regrade_second.py <repo> <out dir> <readers>
A regraded record needs two readers who did not write it. Where the regrade says strong and safe but the trial's second
reader said supporting, one more fresh reader grades it. Mixed in, unmarked: one pair both readers call supporting for
every four, one both call strong for every eight, and one for every twenty that any reader calls not-about."""
import collections, glob, hashlib, json, sys
repo, out, readers = sys.argv[1], sys.argv[2], int(sys.argv[3])
base = f'{repo}/ontology/connections/pilot'
key = json.load(open(f'{base}/checks/regrade/key.json'))
said = {a['id']: a for n in glob.glob(f'{base}/checks/regrade/answers-*.jsonl') for a in map(json.loads, filter(str.strip, open(n)))}
recs = {r['id']: r for f in glob.glob(f'{base}/*.jsonl') for r in map(json.loads, open(f))}
old = collections.defaultdict(set)
for f in glob.glob(f'{base}/reviews/*.jsonl'):
    for r in map(json.loads, open(f)):
        if r['role'] == 'second-reader': old[r['record_id']].add(r['grade'])
STRONG = {'central', 'direct'}
h = lambda s: hashlib.sha256(('regrade-2|' + s).encode()).hexdigest()
ask, weak, strong, no = [], [], [], []
for k in key:
    a, i = said[k['id']], k['record']
    if k['kind'] == 'not-about': no.append(i)
    elif k['kind'] == 'strong': strong.append(i)
    elif a['g'] in STRONG and a.get('s') == 'yes' and not old[i] & STRONG: ask.append(i)
    elif a['g'] == 'supporting' and old[i] == {'supporting'}: weak.append(i)
kind = {i: 'ask' for i in ask}
for name, pool, per in (('weak', weak, 4), ('strong', strong, 8), ('not-about', no, 20)):
    for i in sorted(pool, key=h)[:len(ask) // per]: kind[i] = name
def ref(p):
    a, b = p['from'], p['to']
    return f"{p['book']} {a['chapter']}:{a['verse']}" + ('' if a == b else f"-{b['verse']}" if a['chapter'] == b['chapter'] else f"-{b['chapter']}:{b['verse']}")
order = {k['record']: n for n, k in enumerate(key)}
papers, newkey, at, chapter = [[] for _ in range(readers)], [], 0, None
for i in sorted(kind, key=order.get):
    p = recs[i]['passage']; c = (p['book'], p['from']['chapter'])
    if c != chapter and len(papers[at]) >= len(kind) / readers - 2 and at < readers - 1: at += 1
    chapter = c; num = f'h{at + 1}-{len(papers[at]) + 1:03d}'
    papers[at].append({'id': num, 'ref': ref(p), 'theme': recs[i]['theme']}); newkey.append({'id': num, 'record': i, 'kind': kind[i]})
for n, p in enumerate(papers): json.dump(p, open(f'{out}/items-{n + 1}.json', 'w'), indent=0)
json.dump(newkey, open(f'{out}/key.json', 'w'), indent=0)
print(collections.Counter(kind.values()), [len(p) for p in papers])
