# Items 4 and 5: every exclusion already recorded in a golden fixture (mustNotRank, mustNotLead),
# with the searches it protects. The guard table is built from this, not from memory.
# Usage: python3 -I existing-guards.py <repo> [out.json]
import json, os, sys, collections
root = os.path.join(sys.argv[1], 'eval', 'golden')
rows = []
for name in sorted(os.listdir(root)):
    if not name.endswith('.json'): continue
    f = json.load(open(os.path.join(root, name)))
    for field in ('mustNotRank', 'mustNotLead'):
        for e in f.get(field) or []:
            ref = e if isinstance(e, str) else (e.get('reference') or e.get('ref') or json.dumps(e, sort_keys=True))
            rows.append({'fixture': name[:-5], 'field': field, 'passage': ref,
                         'within': None if isinstance(e, str) else e.get('within') or e.get('topK'),
                         'searches': [f.get('query')] + list(f.get('additionalQueries') or []),
                         'status': f.get('status'), 'category': f.get('category') or f.get('kind')})
by = collections.defaultdict(set)
for r in rows: by[r['passage']].add(r['fixture'])
out = {'fixturesWithAnExclusion': len({r['fixture'] for r in rows}), 'exclusions': len(rows),
       'distinctPassages': len(by), 'rows': rows}
json.dump(out, open(sys.argv[2], 'w') if len(sys.argv) > 2 else sys.stdout, indent=1)
print({k: out[k] for k in ('fixturesWithAnExclusion', 'exclusions', 'distinctPassages')}, file=sys.stderr)
