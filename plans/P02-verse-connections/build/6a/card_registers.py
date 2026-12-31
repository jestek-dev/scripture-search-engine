#!/usr/bin/env python3
"""P02 Item 6a, theme cards: a reading aid for rules-out sentences that name a register and no passage.
    python3 -I plans/P02-verse-connections/build/6a/card_registers.py <repo>
build_cards.py can check a rules-out sentence against the theme's own anchors only when the sentence names a passage.
A sentence such as "the glory texts" names none, and could turn a reader away from a passage the theme itself anchors in
that register (the-house-of-god, found by the critics' second reading). For each such sentence this prints the theme's
own anchors whose comment in the theme file, or whose own text in the WEB, uses one of the sentence's content words,
for a person to judge. It decides nothing and changes nothing (the F2 critic's proposal, third reading)."""
import json, os, re, sys
repo = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(here, 'build_cards.py'), encoding='utf8').read()
ns = {'re': re}; exec(src[src.index('BOOKS = ['):src.index('KEPT = re.compile')], ns); refs = ns['refs']
STOP = set('a an the of to in on for and or not no nor is are was be been it its this that these those as at by with from which who whom whose here there than then into over under any all each every other another more most such only also but if when where while used read given made text texts passage passages verse verses theme themes pack packs anchor anchors anchored register registers frame frames kept stays stay claim claims claimed their his her our your they them he she we you'.split())
stem = lambda w: re.sub(r"(ing|ed|es|s|'s)$", '', w.lower()) if len(w) > 4 else w.lower()
words = lambda t: {stem(w) for w in re.findall(r"[A-Za-z][A-Za-z']+", t) if w.lower() not in STOP and len(w) > 3}
web = {}
for v in json.load(open(repo + '/pipeline/fixtures/web-subset.json', encoding='utf8'))['verses']:
    web[(v['book_name'], v['chapter'], v['verse'])] = v['text']
def text_of(r):
    b, c, v1, v2, c2 = r
    return ' '.join(t for (bb, cc, vv), t in web.items() if bb == b and (c, v1) <= (cc, vv) <= (c2, v2)) if c2 - c <= 1 else ''
n = 0
for l in open(repo + '/ontology/reading-list/cards.jsonl', encoding='utf8'):
    c = json.loads(l); L = open(repo + '/' + c['file'], encoding='utf8').read().split('\n'); tidw = words(c['id'].replace('-', ' '))
    anchors = []   # (ref text, the comment lines above it, the WEB text)
    for i, ln in enumerate(L):
        if re.match(r'\s+- ref:', ln):
            j = i - 1; com = []
            while j >= 0 and L[j].lstrip().startswith('#'): com.append(L[j]); j -= 1
            rs = refs(ln.split('ref:', 1)[1])
            anchors.append((ln.split('ref:', 1)[1].strip(), ' '.join(com), ' '.join(text_of(r) for r in rs)))
    for r in c['rules_out']:
        if refs(r['kind']): continue
        w = words(r['kind']) - tidw
        hits = [(a, sorted(w & (words(com) | words(txt)))) for a, com, txt in anchors]
        hits = [(a, h) for a, h in hits if len(h) >= 2]
        if hits:
            n += 1; print(f"{c['id']}: RULES OUT \"{r['kind'][:110]}\"")
            for a, h in hits: print(f"      own anchor {a}: shares {', '.join(h)}")
print(f'rules-out sentences with no passage, to read beside the anchors listed: {n}')
