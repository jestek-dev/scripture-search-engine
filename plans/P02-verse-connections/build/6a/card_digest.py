#!/usr/bin/env python3
"""P02 Item 6a, theme cards: a reading aid. Prints, for theme files number FROM to TO (sorted by file name), the
lines a card is drawn from: the label, the design comment above `lexicon:`, the wordings, the comment lines further
down that say what the theme leaves out, and the `related:` ids. Each line keeps its number, which the card cites.
    python3 -I plans/P02-verse-connections/build/6a/card_digest.py <repo> <from> <to>
Writes nothing."""
import glob, re, sys
CUE = re.compile(r"\bNOT\b|deliberately|excluded|\babsent\b|left to|lives (in|at)|one home|distinct|disjoint|does not|never|rather than|instead|not here|belongs|narrow", re.I)
SKIP = re.compile(r'TOKENIZER|Attribution|Lexicon (collision|width)|TAG-GAP ROLLOUT|MEASURED GAP|CORPUS\b|SENSE-INVERSION|Torrey/Miller admission|Round-\d')
NOISE = re.compile(r'NOT in web-subset|re-check at re-pin|corpus-needs|never engine sources')
repo, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
for f in sorted(glob.glob(repo + '/ontology/concepts/*.yaml'))[a:b]:
    L = open(f).read().split('\n')
    lex = next(i for i, l in enumerate(L) if l.startswith('lexicon:'))
    anc = next(i for i, l in enumerate(L) if l.startswith('anchors:'))
    print('=== ' + f.split('/')[-1][:-5] + f'  ({len(L)} lines)')
    # the design comment, paragraph by paragraph; paragraphs about the lexicon's mechanics, the corpus and the
    # admission record are left out (they say how the theme is matched, not what it covers)
    para = []
    def flush():
        if para and not SKIP.match(para[0][1]):
            for i, l in para: print(f'{i}|{l}'[:210])
        para.clear()
    for i, l in enumerate(L[:lex], 1):
        t = re.sub(r'^#\s?', '', l)
        if l.startswith('#') and t.strip() == '': flush()
        elif l.startswith('#'): para.append((i, t))
        else:
            flush()
            if l.startswith('label:'): print(f'{i}|{l}')
    flush()
    words = [(i + 1, l.strip()[2:]) for i, l in enumerate(L) if lex < i < anc and re.match(r'\s+- ', l)]
    print('LEX ' + '; '.join(f'{i}:{w}' for i, w in words[:10]) + (f' (+{len(words) - 10})' if len(words) > 10 else ''))
    cues = [(i + 1, l.strip()[:200]) for i, l in enumerate(L) if i > lex and l.lstrip().startswith('#') and CUE.search(l) and not NOISE.search(l)]
    for i, l in cues[:8]:
        print(f'{i}|' + re.sub(r'^#\s?', '', l))
    if len(cues) > 8: print(f'(+{len(cues) - 8} more cue lines)')
    for i, l in enumerate(L):
        if l.lstrip().startswith('#') and re.search('narrow', l, re.I): print(f'NARROW {i + 1}|' + l.strip()[2:150])
    rel = [(i + 1, l.strip()) for i, l in enumerate(L) if l.startswith('related:') or (re.match(r'\s+- [a-z0-9-]+\s*$', l) and i > anc and not re.match(r'\s+- ref:', l))]
    refs = len([l for l in L if re.match(r'\s+- ref:', l)])
    print(f'ANCHORS {refs}  REL ' + ' '.join(f'{i}:{l.lstrip("- ")}' for i, l in rel[:12]))
