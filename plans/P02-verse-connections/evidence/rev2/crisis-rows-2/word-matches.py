"""Every passage that is not a theme row and stands in the first 25 results of any search of a group, on either database:
one line each with its best position, the search, the count of searches, and its text. For scanning what the guard table misses.
Usage: python3 -I word-matches.py > word-matches-first-25.txt   (from this folder; reads today-*.json and pages.json)"""
import json
p = json.load(open('pages.json'))
T = [('test', json.load(open('today-fixture.json'))), ('shipped', json.load(open('today-shipped.json')))]
for gi, g in enumerate(T[0][1]['groups']):
    barred = {r for a in p['guardAdditions'] if g['id'] in a['groups'] for r in a['passages']}
    seen = {}
    for name, d in T:
        for s in d['groups'][gi]['searches']:
            for r in s['rows']:
                if r['themes']: continue
                e = seen.setdefault(r['ref'], {'best': 99, 'q': '', 'qs': set(), 'ex': r.get('excerpt', '')})
                e['qs'].add(s['q'])
                if r['pos'] < e['best']: e['best'], e['q'] = r['pos'], f"{s['q']} ({name})"
    print(f"\n#### {g['id']}: {len(seen)} passages that are not theme rows; * = proposed for the guard table in pages.json")
    for ref, e in sorted(seen.items(), key=lambda kv: (kv[1]['best'], kv[0])):
        print(f"{'*' if ref in barred else ' '} {ref} | best {e['best']} `{e['q']}` | {len(e['qs'])} search(es) | {e['ex'][:200]}")
