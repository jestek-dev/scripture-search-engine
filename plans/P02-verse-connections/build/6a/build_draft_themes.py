#!/usr/bin/env python3
"""Writes the draft theme files of the six themes that are on the list but not shipped
(ontology/reading-list/draft-themes/<id>.yaml) and their card judgments (card-judgments/21.json).

Source: the cards agreed in plans/P02-verse-connections/evidence/rev2/theme-list/theme-pages.json ("themes"),
which a critical reader verified before Jesse approved the list. Nothing is reworded here: each sentence of the
draft file is the card's own text, one statement to a comment line, so that a theme card can cite the line.
The one other source is ontology/reading-list/draft-theme-additions.json: rules-out lines the critics asked for
after his approval. Each is written under the mark ADDED RULES OUT, never mixed into the card's own lines.
The engine build reads only ontology/concepts/ and ontology/aliases/, so these files change no result.

  python3 -I build_draft_themes.py <repo>            write the files
  python3 -I build_draft_themes.py <repo> --check    write nothing; fail if a file differs from what would be written
"""
import json, os, sys, textwrap
sys.dont_write_bytecode = True   # python -I leaves this folder off the path; no __pycache__ in the repository
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import open
repo = sys.argv[1]; check = '--check' in sys.argv
SRC = 'plans/P02-verse-connections/evidence/rev2/theme-list/theme-pages.json'
OUT = 'ontology/reading-list/draft-themes/'
ids = json.load(open(f'{repo}/ontology/reading-list/theme-ids.json'))
by_file = {t['file']: t['id'] for t in ids['themes'] if t.get('file')}
known = {t['id'] for t in ids['themes']}
themes = json.load(open(f'{repo}/{SRC}'))['themes']
ADD = 'ontology/reading-list/draft-theme-additions.json'
added = json.load(open(f'{repo}/{ADD}'))['themes']
problems = []; judg = {}; files = {}
for k in added:
    if k not in {t['id'] for t in themes}: problems.append(f'{ADD}: {k} is not one of the not-shipped themes')

def wrap(prefix, text, cont='    '):
    out = textwrap.wrap(text, 96, initial_indent='# ' + prefix, subsequent_indent='# ' + cont, break_long_words=False, break_on_hyphens=False)
    return out

for t in themes:
    tid = t['id']; L = []; cite = {}
    def add(key, lines):
        start = len(L) + 1; L.extend(lines); cite.setdefault(key, []).append(list(range(start, len(L) + 1)))
    L.append(f'# DRAFT THEME, on the approved list but not shipped. The engine does not read this file.')
    L.append(f'# Written from the card in {SRC}; the wording below is the card\'s own.')
    L.extend(wrap('DECISION: ', t['jesse']))
    L.extend(wrap('STATUS: ', t['status']))
    L.append('#')
    add('covers', wrap('COVERS: ', t['covers']))
    L.append('#')
    add('not', wrap('DOES NOT COVER: ', t['doesNotCover']))
    L.append('#')
    ro = t['rulesOut']; note = None
    if '. Note: ' in ro: ro, note = ro.split('. Note: ', 1)
    items = [x.strip() for x in ro.split(';') if x.strip()]
    for x in items: add('rules_out', wrap('RULES OUT: ', x))
    if note: L.append('#'); add('note', wrap('NOTE: ', note))
    extra_ro = added.get(tid, [])
    if extra_ro:
        L.append('#')
        L.append(f'# The lines marked ADDED RULES OUT are not on the card Jesse approved. The critics asked for them')
        L.append(f'# afterwards ({ADD}).')
        for x in extra_ro:
            if ';' in x or not x.strip(): problems.append(f'{ADD}: {tid}: an added line must be one statement with no semicolon')
            if x in items: problems.append(f'{ADD}: {tid}: repeats a line the card already has: {x[:50]}')
            add('rules_out', wrap('ADDED RULES OUT: ', x))
        items = items + list(extra_ro)
    L.append('#')
    L.extend(wrap('CRISIS ON THE EARLIER CARD: ', 'true' if t['crisis'] else 'false'))
    L.extend(wrap('PAGES THAT ANSWER ITS SEARCHES: ', ', '.join(t['pages'])))
    L.append(f'id: {tid}')
    L.append(f'label: {t["label"]}')
    L.append('# No wording is shipped: the theme is listed, not shipped by wording (DESIGN.md Item 9, rule 4).')
    L.append('lexicon: []')
    L.append('# No passage is anchored yet: the reading proposes them.')
    L.append('anchors: []')
    L.append('related:')
    for n in t['neighbours']:
        nid = by_file.get(n, n)
        if nid not in known: problems.append(f'{tid}: neighbour {n} is not a theme on the list')
        L.append(f'  - {nid}')
    files[tid] = '\n'.join(L) + '\n'
    flat = lambda key: [n for grp in cite[key] for n in grp]
    judg[tid] = {'covers': [t['covers'], flat('covers')], 'not': [t['doesNotCover'], flat('not')],
                 'rules_out': [[x, grp] for x, grp in zip(items, cite['rules_out'])]}
    # the card builder asks that every comment line using the word "narrow" be accounted for; here the word is
    # only ever part of a kind of passage the theme rules out, never a statement that the theme itself is narrow
    other = [i + 1 for i, l in enumerate(L) if l.startswith('#') and 'narrow' in l.lower()]
    if other: judg[tid]['narrow_other'] = other
    if tid not in known: problems.append(f'{tid}: not on the theme list')

want = {OUT + k + '.yaml': v for k, v in files.items()}
want['ontology/reading-list/card-judgments/21.json'] = json.dumps(judg, indent=1, ensure_ascii=False) + '\n'
for path, text in want.items():
    full = f'{repo}/{path}'
    if check:
        if not os.path.exists(full) or open(full, encoding='utf8').read() != text: problems.append(f'{path}: differs from what the card gives')
    else:
        open(full, 'w', encoding='utf8').write(text)
extra = set(os.listdir(f'{repo}/{OUT}')) - {k + '.yaml' for k in files}
for x in sorted(extra): problems.append(f'{OUT}{x}: a draft file for a theme that is not among the not-shipped themes')
for p in problems: print(p)
print(f'{len(files)} draft theme files; Problems: {len(problems)}')
sys.exit(1 if problems else 0)
