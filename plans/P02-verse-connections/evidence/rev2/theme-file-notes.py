#!/usr/bin/env python3
"""For each word that Item 4(c) proposes to teach, print the comment lines of its candidate
theme's own file that mention the word or one of its key words. A theme file can record an
exclusion ("trust-in-god owns 'trust gods plan'") that ontology/lexicon-inventory.yaml does not
hold; critic round 3 found one for `gods plan` this way.

Run from the repository root:  python3 -I plans/P02-verse-connections/evidence/rev2/theme-file-notes.py
Reads results/teach-word.json and results/teach-word-round3.json for the word, theme and key words.
"""
import glob, json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
rows = json.load(open(os.path.join(HERE, 'results/teach-word.json')))
rows += [r for r in json.load(open(os.path.join(HERE, 'results/teach-word-round3.json'))) if 'word' in r]
by_id = {}
for f in glob.glob('ontology/concepts/*.yaml'):
    text = open(f).read()
    m = re.search(r'^id:\s*(\S+)', text, re.M)
    if m:
        by_id[m.group(1)] = (f, text)
for r in rows:
    f, text = by_id[r['theme']]
    comments = [l for l in text.split('\n') if l.lstrip().startswith('#')]
    keys = {k for k in set(r['keyWords']) | set(r['word'].split()) if len(k) > 3}
    hits = [l.strip() for l in comments if any(re.search(r'\b' + re.escape(k), l, re.I) for k in keys)]
    print(f"\n## {r['word']} -> {r['theme']} ({os.path.basename(f)}; {len(comments)} comment lines)")
    for h in hits:
        print('    ' + h)
