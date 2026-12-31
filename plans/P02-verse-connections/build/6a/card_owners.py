#!/usr/bin/env python3
"""A reading aid for whoever reviews the theme cards: lists every place where a card says a passage is another theme's
("Psalm 146:7 (justice-and-oppression's)", "Romans 13:14 stays self-control's") and that theme does not anchor the
passage today. A theme file can be out of date about another theme, and a card must not repeat a stale owner as fact.
    python3 -I plans/P02-verse-connections/build/6a/card_owners.py <repo>
It reads sentences by pattern, so it can miss a claim worded another way and can raise a false alarm (a quotation that
ends in a theme's name, an owner given as a "register" and not as an anchor). It is an aid, not a check. Writes nothing."""
import json, re, sys
repo = sys.argv[1]
src = open(repo + '/plans/P02-verse-connections/build/6a/build_cards.py', encoding='utf8').read()
ns = {'re': re}; exec(src[src.index('BOOKS = ['):src.index('def theme_file')], ns)   # the builder's own reference reader
refs, overlap, REF = ns['refs'], ns['overlap'], ns['REF']
cards = [json.loads(l) for l in open(repo + '/ontology/reading-list/cards.jsonl', encoding='utf8')]
anch = {}
for c in cards:
    L = open(repo + '/' + c['file'], encoding='utf8').read().split('\n')
    anch[c['id']] = [r for l in L if re.match(r'\s+- ref:', l) for r in refs(l.split('ref:', 1)[1])]
ids = sorted(anch, key=len, reverse=True); alt = '|'.join(re.escape(i) for i in ids)
POSS = re.compile(r"\b(" + alt + r")(?:'s|')(?!\w)")
BARE = re.compile(r"(?<![\d:])(\d+):(\d+)(?:-(\d+))?")
STAYS = re.compile("(" + REF.pattern + r")(?: \([^)]*\))?,? (?:which )?(?:stays?|is|are|remains?|goes to|lives? in|is anchored (?:on|in|by)|belongs? to|sits? inside|inside) (?:with |inside |in |on )?(" + alt + r")(?:'s|')?(?!\w)")
def fmt(r): return f"{r[0]} {r[1]}" + (f":{r[2]}" + (f"-{r[3]}" if r[3] != r[2] else '') if r[2] else '')
def holders(r): return ', '.join(t for t in anch if any(overlap(r, x) for x in anch[t])) or 'no theme'
n = 0
for c in cards:
    sents = ([c['does_not_cover']['text']] if c['does_not_cover'] else []) + [r['kind'] for r in c['rules_out']] + [r['text'] for r in c.get('shared') or []]
    for s in sents:
        for clause in s.split(';'):
            pars = list(re.finditer(r"\(([^)]*)\)", clause)); full = list(REF.finditer(clause))
            toks = [(m.start(), 'ref', m) for m in full] + [(m.start(), 'par', m) for m in pars]
            toks += [(m.start(), 'bare', m) for m in BARE.finditer(clause)
                     if not any(f.start() <= m.start() < f.end() for f in full) and not any(p.start() < m.start() < p.end() for p in pars)]
            pending = []; book = None
            for _, kind, m in sorted(toks, key=lambda t: t[0]):
                if kind == 'ref': r = refs(m.group(0))[0]; book = r[0]; pending.append(r)
                elif kind == 'bare' and book: pending.append((book, int(m.group(1)), int(m.group(2)), int(m.group(3) or m.group(2)), int(m.group(1))))
                elif kind == 'par':
                    owners = POSS.findall(m.group(1))
                    for r in pending if owners else []:
                        if not any(overlap(r, x) for o in owners for x in anch[o]):
                            n += 1; print(f"{c['id']}: {fmt(r)} is given to {', '.join(owners)}; anchored today by: {holders(r)}")
                    pending = []
        for m in STAYS.finditer(s):
            r = refs(m.group(1))
            if r and not any(overlap(r[0], x) for x in anch[m.group(m.lastindex)]):
                n += 1; print(f"{c['id']}: \"{m.group(0)[:90]}\"; anchored today by: {holders(r[0])}")
print('owner claims to look at:', n)
