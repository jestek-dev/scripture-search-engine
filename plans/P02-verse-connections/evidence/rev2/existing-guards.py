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
                         # the window, as eval/src/gates/corpusGolden.ts reads it: mustNotRank uses the
                         # fixture's expectedWithinTop (default 10); mustNotLead uses the entry's own
                         # withinTop (1 or 3, default 1). Round 3's version read fields that do not exist.
                         'within': (f.get('expectedWithinTop') or 10) if field == 'mustNotRank'
                                   else ((None if isinstance(e, str) else e.get('withinTop')) or 1),
                         'searches': [f.get('query')] + list(f.get('additionalQueries') or []),
                         'status': f.get('status'), 'category': f.get('category') or f.get('kind')})
by = collections.defaultdict(set)
for r in rows: by[r['passage']].add(r['fixture'])
out = {'fixturesWithAnExclusion': len({r['fixture'] for r in rows}), 'exclusions': len(rows),
       'distinctPassages': len(by),
       'byKindAndWindow': dict(sorted(collections.Counter(f"{r['field']} top {r['within']}" for r in rows).items())),
       'rows': rows}
json.dump(out, open(sys.argv[2], 'w') if len(sys.argv) > 2 else sys.stdout, indent=1)
print({k: out[k] for k in ('fixturesWithAnExclusion', 'exclusions', 'distinctPassages', 'byKindAndWindow')}, file=sys.stderr)
