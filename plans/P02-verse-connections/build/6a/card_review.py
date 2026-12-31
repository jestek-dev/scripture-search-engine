#!/usr/bin/env python3
"""A reading aid for whoever reviews the theme cards: prints each card's sentences beside the text of the lines they cite.
    python3 -I plans/P02-verse-connections/build/6a/card_review.py <repo> [from] [to]     (cards in file order, 0-based)
Writes nothing."""
import json, sys
repo = sys.argv[1]; a = int(sys.argv[2]) if len(sys.argv) > 2 else 0; b = int(sys.argv[3]) if len(sys.argv) > 3 else 10**9
cards = [json.loads(l) for l in open(repo + '/ontology/reading-list/cards.jsonl', encoding='utf8')]
for c in cards[a:b]:
    L = open(repo + '/' + c['file'], encoding='utf8').read().split('\n')
    def cited(lines): return ' / '.join(f'{n}| {L[n-1].strip().lstrip("#").strip()}' for n in lines)
    print(f"=== {c['id']}  [{c['file']}, {len(L)} lines, {c['anchors']} anchors]  label: {c['label']['text']}")
    print(f"  COVERS: {c['covers']['text']}\n     <- {cited(c['covers']['lines'])}")
    if c['does_not_cover']: print(f"  NOT: {c['does_not_cover']['text']}\n     <- {cited(c['does_not_cover']['lines'])}")
    else: print('  NOT: (the card gives none)')
    for r in c['rules_out']: print(f"  RULES OUT: {r['kind']}\n     <- {cited(r['lines'])}")
    for r in c.get('shared') or []: print(f"  SHARED: {r['text']}\n     <- {cited(r['lines'])}")
    for n in c.get('notes_only') or []:   # lines with boundary or caution words that were read and judged to set no limit on passages
        print(f"  READ AS A NOTE ONLY: {n}| " + ' '.join(x.strip().lstrip('#').strip() for x in L[max(0, n-2):n+1]))
    print(f"  accepts new passages: {c['accepts_connections']}" + (f" ({c['accepts_note']})" if c['accepts_note'] else '') + f"; single passage: {c['single_passage']}" + (f" (more passages belong: {c['more_passages']})" if c.get('more_passages') else ''))
    print(f"  crisis: {c['crisis']}" + (f" [family: {c['crisis_family']}]" if c.get('crisis_family') else '') + (f" ({c['crisis_reason']})" if c['crisis_reason'] else '') + (f"; subjects: {', '.join(c['disputed_subjects'])}" if c['disputed_subjects'] else ''))
    print(f"  neighbours: {', '.join(n['id'] for n in c['neighbours'])}")
