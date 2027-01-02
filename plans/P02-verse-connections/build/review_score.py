#!/usr/bin/env python3
"""Count the outside reviews of one round and write the papers for the critic.
    python3 review_score.py <repo> <set> <round> <sealed dir> <out dir>
Reads every docs/reviews/<set>/round-<n>/review-*.md (the last fenced json block of each) and the sealed key.
Writes <out>/score.md (planted links caught by each reviewer; for the person running the check only),
<out>/objections.md (every objection to a REAL link, with the link as printed; the critic rules on each, and is not
told who raised it or that planted links exist) and <out>/sweep.md (the reviewers' missing and too-low cases)."""
import glob, json, os, re, sys
repo, sett, rnd, sealed, out = sys.argv[1:6]; os.makedirs(out, exist_ok=True)
folder = f'{repo}/docs/reviews/{sett}/round-{rnd}'
key = {x['n']: x for x in json.load(open(f'{sealed}/key.json'))['items']}
planted = {n for n, x in key.items() if 'control' in x}; real = len(key) - len(planted)
links = {int(m[1]): m[0].strip() for m in re.finditer(r'^\*\*(\d+)\.\*\*.*?(?=^\*\*\d+\.\*\*|^## |\Z)', open(f'{folder}/links.md').read(), re.M | re.S)}
score, objs, sweep = [f'# Round {rnd}: the count\n', f'Links: {len(key)} ({real} real, {len(planted)} planted). Limit: no misuse, and at most {max(1, round(real * 0.02))} lesser faults (2%).\n'], {}, []
files = sorted(glob.glob(f'{folder}/review-*.md'))
if not files: sys.exit(f'no review-*.md in {folder}')
for f in files:
    blocks = re.findall(r'```json\s*(\{.*?\})\s*```', open(f).read(), re.S)
    if not blocks: score.append(f'- {os.path.basename(f)}: NO json block; read it by hand.'); continue
    try: d = json.loads(blocks[-1])
    except ValueError as e: score.append(f'- {os.path.basename(f)}: json block does not parse ({e}); read it by hand.'); continue
    ns = {int(o['n']) for o in d.get('objections', [])}
    score.append(f"- {os.path.basename(f)} ({d.get('reviewer')}): read to {d.get('last_read')} of {len(key)}; opened other files: {d.get('opened_other_files')}; planted caught {len(ns & planted)} of {len(planted)} (missed: {sorted(planted - ns) or 'none'}); objections to real links {len(ns - planted)}; sweep cases {len(d.get('sweep', []))}.")
    for o in d.get('objections', []):
        if int(o['n']) not in planted: objs.setdefault(int(o['n']), []).append(o)
    sweep += d.get('sweep', [])
open(f'{out}/score.md', 'w').write('\n'.join(score) + '\n')
p = ['# Objections to rule on\n', 'For each: is the objection right, from the text? Answer upheld, partly or rejected; misuse or lesser; and the exact fix.\n']
for n in sorted(objs):
    p.append(f"\n## Link {n} (record {key[n].get('record')})\n\n{links.get(n, '(not found)')}\n")
    for o in objs[n]: p.append(f"- Objection [{o.get('code')}, {'sure' if o.get('sure') else 'unsure'}]: {o.get('wrong')} Proposed: {o.get('right')}")
open(f'{out}/objections.md', 'w').write('\n'.join(p) + '\n')
open(f'{out}/sweep.md', 'w').write('# Missing or too low, as the reviewers saw it\n\n' + ''.join(f"- {x.get('passage')} | {x.get('theme')} | {x.get('kind')} | {x.get('words')}\n" for x in sweep))
print('\n'.join(score)); print(f'{len(objs)} real links objected to; {len(sweep)} sweep cases')
