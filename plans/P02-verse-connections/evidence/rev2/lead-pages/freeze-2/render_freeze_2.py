#!/usr/bin/env python3
"""Writes READ.md: every changed page as a reader sees it, in order, with its label and its words.
    python3 -I render_freeze_2.py <repo>
`grief` and `grieving` are printed as their changed rows with a neighbour on each side; `depressed` and `suicidal` are printed only where they differ from their twin."""
import functools, json, re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
bible = json.loads((Path(sys.argv[1]) / 'pipeline/fixtures/web-subset.json').read_text()); bible = bible if isinstance(bible, list) else bible['verses']
T = {(v['book_name'], v['chapter'], v['verse']): v['text'] for v in bible}
norm = functools.lru_cache(None)(lambda s: ' '.join(re.sub(r'[^a-z0-9]+', ' ', re.sub(r"[’'‘]", '', s.lower())).split()))
BOOKS = {}
for k in T: BOOKS.setdefault(k[0], []).append(k)
@functools.lru_cache(None)
def vs(ref):
    b, c, a, c2, z = re.match(r'(.+?) (\d+):(\d+)(?:-(?:(\d+):)?(\d+))?$', ref).groups(); f, l = (int(c), int(a)), (int(c2 or c), int(z or a))
    return [k for k in BOOKS[b] if f <= k[1:] <= l]
d = json.loads((HERE / 'pages.json').read_text()); ops = json.loads((HERE / 'ops.json').read_text()); P = {p['id']: p for p in d['pages']}
form = lambda x: x if isinstance(x, str) else x['form']; rng = lambda x: x if isinstance(x, str) else x['range']
def label(p, r):
    t = ' '.join(f' {norm(T[k])} ' for k in vs(r))
    for kind, key in (('Opposite word', 'oppositeWords'), ('Word', 'wordForms'), ('Similar word', 'synonyms')):
        hit = [form(x) for x in p.get(key, []) if f' {norm(form(x))} ' in t]
        if hit: return f"{kind}: {', '.join(hit)}"
    return 'chosen'
out = ['# The changed pages, as built', '', f"{len(P)} pages. Built from ops.json; the reasons are in ../critic-ruling-2-outside-audits-2026-12-31.md.", '']
twin = {'W-grieving': 'W-grief', 'W-depressed': 'W-depression', 'W-suicidal': 'W-suicide'}
for pid, p in P.items():
    rows = p['passages'] + [rng(x) for x in p.get('follows', [])]; n = len(p['passages'])
    out += [f"## {pid}: {', '.join(p['searches'][:4])}{' ...' if len(p['searches']) > 4 else ''}", '', f"{d['rowCounts'][pid]['before']} rows before, {len(rows)} now; {n} chosen.", '']
    if pid in twin:
        q = P[twin[pid]]; same = [rng(x) for x in q.get('follows', [])] == rows[n:] and q['passages'] == rows[:n] and q.get('leftOff') == p.get('leftOff')
        out += [f'The rows and the verses left off are {"the same as" if same else "NOT the same as"} on `{twin[pid]}`.', '']
        if same: continue
    touched = {o.get('to') or o.get('ref') for o in ops if o['page'].lower() == 'crisis-' + pid.lower() and o['op'] in ('widen', 'move', 'add')}
    keep = set(range(len(rows)))
    if pid in ('W-grief', 'W-grieving'): keep = {j for i, r in enumerate(rows) if r in touched for j in (i - 1, i, i + 1)} | {len(rows) - 1}
    for i, r in enumerate(rows):
        if i in keep and i < len(rows): out.append(f"{i + 1}. **{r}**{' (changed)' if r in touched else ''} [{label(p, r) if i >= n else 'chosen'}] {' '.join(T[k] for k in vs(r))}")
    if d['cameOff'].get(pid): out += ['', 'Came off: ' + '; '.join(f"{x['ref']} ({x['why']})" for x in d['cameOff'][pid])]
    out.append('')
out += ['## Kept although a guard bars it', ''] + [f"- {s['page']} | {s['row']} (bar {s['ref']}): {s['why']}" for s in d['stay']] + ['', '## New guard', '', json.dumps(d['guardAdditions'], ensure_ascii=False), '']
(HERE / 'READ.md').write_text('\n'.join(out)); print(len('\n'.join(out)), 'characters')
