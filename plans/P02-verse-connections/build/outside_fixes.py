#!/usr/bin/env python3
"""Writes the rulings on the outside check into the readers' sheets and reviews.
    python3 outside_fixes.py <repo> <rulings.jsonl> <key.json>
A ruling that stands changes the named fields of its record (quotes, why, speakers, to, reach, search). A ruling that
lowers a grade adds an `outside-family` review (the lower grade stands) and, where the record had been raised, puts
the sheet back to the first reader's supporting."""
import json, re, sys
repo, rulings, key = sys.argv[1:4]
it = {x['n']: x for x in json.load(open(key))['items']}
done = low = 0
for r in (json.loads(l) for l in open(rulings) if l.strip()):
    if not r['stands']: continue
    k = it[r['n']]; book, rng, theme = k['record'].split('/')
    a, b = rng.split('-'); ca, va = a.split('.'); cb, vb = b.split('.')
    at = f"{ca}:{va}" if a == b else (f"{ca}:{va}-{vb}" if ca == cb else f"{ca}:{va}-{cb}:{vb}")
    base = f"{repo}/ontology/connections/{k['set']}"; path = f"{base}/sheets/{book}/{ca}.yaml"
    lines = open(path).read().split('\n')
    unq = lambda s: s.strip().strip('"\'')
    hit = []
    for i in [i for i, l in enumerate(lines) if re.match(r'  - at:', l)]:
        j = i + 1
        while j < len(lines) and lines[j].startswith('    '): j += 1
        blk = lines[i:j]
        get = lambda f: next((unq(l.split(':', 1)[1]) for l in blk if re.match(rf'(  - |    ){f}:', l)), None)
        if get('at') == at and get('theme') == theme: hit.append((i, j, blk))
    if len(hit) != 1: sys.exit(f"{path} {at} {theme}: {len(hit)} records")
    i, j, blk = hit[0]
    fix = dict(r.get('fix') or {}); lower = fix.pop('grade', None) == 'supporting'
    out, seen = [], set()
    for l in blk:
        m = re.match(r'(  - |    )(\w+):', l)
        f = m[2] if m else None
        if f in fix: out.append(f'    {f}: {json.dumps(fix[f], ensure_ascii=False)}'); seen.add(f); continue
        if lower and k['raised'] and f == 'grade': out += ['    grade: supporting', '    because: not-the-main-subject']; continue
        if lower and k['raised'] and f == 'was': continue
        out.append(l)
    for f, v in fix.items():
        if f not in seen: out.insert(len(out), f'    {f}: {json.dumps(v, ensure_ascii=False)}')
    lines[i:j] = out; open(path, 'w').write('\n'.join(lines)); done += 1
    if lower:
        who = 'gemini' if r['n'] == 4 else 'gpt'
        with open(f"{base}/reviews/{book}.jsonl", 'a') as fh:
            fh.write(json.dumps({"record_id": k['record'], "role": r.get('role', 'outside-family'), "model": r.get('model', f"{who}; upheld by claude-opus-5-6"), "grade": "supporting", "reason": r['because']}, ensure_ascii=False) + '\n')
        low += 1
print(done, 'records changed;', low, 'lowered')
