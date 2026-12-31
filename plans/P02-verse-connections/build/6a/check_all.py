#!/usr/bin/env python3
"""Every check of the reading lists, in one run (P02 DESIGN.md Item 6a). CI runs this.

  python3 -I check_all.py REPO          run them all; exit 0 only if every one passed
  python3 -I check_all.py REPO --pin    after a reviewed change: write the lists' sha256 to list-pins.json

It first compares each list with `ontology/reading-list/list-pins.json`. The checks below catch a list that
breaks a rule; the pin catches one that breaks none and was still changed without anyone meaning to (a passage
dropped from a range, a reworded reason). A changed list is not wrong: it is unreviewed until someone pins it,
and the pin is then a line in the diff that a reviewer sees.

A script that exits 2 could not run a part of its check. That is reported as NOT RUN and is not a pass.
"""
import hashlib, json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import open

REPO = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else '.')
HERE = os.path.dirname(os.path.abspath(__file__))
L = os.path.join(REPO, 'ontology', 'reading-list')
PINS = os.path.join(L, 'list-pins.json')
PINNED = ['cards.jsonl', 'crisis-by-hand.json', 'disputed-by-theme.json', 'disputed-passages.yaml', 'draft-theme-additions.json',
          'guards-by-hand.yaml', 'guards.yaml', 'held-marks.json', 'names-by-hand.yaml', 'names.yaml', 'passage-notes.json',
          'questions-by-hand.yaml', 'questions.yaml', 'speakers.yaml', 'tag-aliases.json', 'theme-ids.json', 'themes.yaml',
          'torrey-headings.yaml']
NOT_LISTS = {'README.md', 'list-pins.json'}
CHECKS = [('build_themes.py', '--check'), ('check_disputed.py',), ('check_speakers.py',), ('check_torrey_headings.py',),
          ('build_guards.py', '--check'), ('build_questions.py', '--check'), ('build_names.py', '--check'),
          ('check_cards.py',), ('check_shortlists.py',)]


def digest(path):
    # the line ending is git's business, not a change to the list
    with open(path, 'rb') as f: return hashlib.sha256(f.read().replace(b'\r\n', b'\n')).hexdigest()


now = {n: digest(os.path.join(L, n)) for n in PINNED if os.path.exists(os.path.join(L, n))}
if '--pin' in sys.argv:
    missing = [n for n in PINNED if n not in now]
    if missing: sys.exit(f'not pinned: {", ".join(missing)} missing')
    with open(PINS, 'w') as f: f.write(json.dumps({'about': 'sha256 of each reviewed list; written by check_all.py --pin after a reviewed change', 'sha256': now}, indent=2) + '\n')
    print(f'pinned {len(now)} lists'); sys.exit(0)

failed, not_run = [], []
pins = json.load(open(PINS))['sha256'] if os.path.exists(PINS) else {}
for n in PINNED:
    if now.get(n) != pins.get(n) or n not in now:
        failed.append(n)
        print(f'PROBLEM {n}: ' + ('is missing' if n not in now else 'is not pinned' if n not in pins else 'differs from its pin: if the change was reviewed, run check_all.py --pin and commit both'))
# every other file here must be pinned too, so that a new hand file cannot be left out without a word
for n in sorted(set(f for f in os.listdir(L) if os.path.isfile(os.path.join(L, f))) - set(PINNED) - NOT_LISTS): failed.append(n); print(f'PROBLEM {n} is in the folder and check_all.py does not pin it')
for n in sorted(set(pins) - set(PINNED)): failed.append(n); print(f'PROBLEM list-pins.json names {n}, which check_all.py does not pin')
print(f'pins: {len(PINNED) - len(set(failed) & set(PINNED))} of {len(PINNED)} lists as reviewed')
def run(check):
    return subprocess.run([sys.executable, '-I', os.path.join(HERE, check[0]), REPO, *check[1:]], capture_output=True, text=True, encoding='utf-8', env={**os.environ, 'PYTHONIOENCODING': 'utf-8'})


# each check only reads the tree and works in its own temporary folder, so they can run side by side
with ThreadPoolExecutor(max_workers=min(4, os.cpu_count() or 1)) as pool: results = list(pool.map(run, CHECKS))
for (name, *args), r in zip(CHECKS, results):
    said = (r.stdout + r.stderr).strip().split('\n')
    # `Problems: 0` must be there as well: a script that stopped early with exit 0 checked nothing
    ok = r.returncode == 0 and any('Problems: 0' in x for x in said)
    print(f'{"pass   " if ok else "NOT RUN" if r.returncode == 2 else "FAIL   "} {name} {" ".join(args)}')
    if not ok:
        (not_run if r.returncode == 2 else failed).append(name)
        for x in ([x for x in said if 'PROBLEM' in x or 'NOT ' in x] or said[-8:])[:20]: print('    ' + x[:400])
print(f'Problems: {len(failed)}' + (f'; not run: {", ".join(not_run)}, so this is not a pass' if not_run else ''))
sys.exit(1 if failed else 2 if not_run else 0)
