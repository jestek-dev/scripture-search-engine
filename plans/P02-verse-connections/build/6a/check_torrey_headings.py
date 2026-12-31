#!/usr/bin/env python3
"""Checks ontology/reading-list/torrey-headings.yaml (P02 Item 6a): Torrey's headings and the themes each speaks to.

    python3 check_torrey_headings.py <repo> [--review]

  H1  the headings are exactly those of extracts/torrey-refs.jsonl (311), each given once
  H2  every theme is a theme id of theme-ids.json, and is given once under a heading (a theme not shipped yet, or one
      that is itself on hold, may be listed: a record of it can be written and is not shown or is held)
  H3  no theme listed is closed to new passages (its card has accepts_connections: false): no record could use it
  H4  a heading that speaks to no theme says why; every `why` is a sentence, not a word
  H5  a heading carries only the fields heading, themes, why

Then it reports what a reviewer should weigh (none of it is a failure):
  - how many of Torrey's references stand under a heading that speaks to no theme
  - the open themes no heading speaks to (Torrey can never be their witness)
  - with --review: each listed pair with NO verse in common with the theme's hand links today (is the pair
    right?), and each unlisted pair with four or more verses in common (was a theme missed?)
"""
import collections, copy, json, os, sys
sys.dont_write_bytecode = True   # python -I leaves this folder off the path; no __pycache__ in the repository
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import duplicate_key_problems, load_yaml, open, plant as common_plant

repo = sys.argv[1]
L = os.path.join(repo, 'ontology', 'reading-list')

def load():
    doc = load_yaml(os.path.join(L, 'torrey-headings.yaml'))
    refs = collections.defaultdict(set); count = collections.Counter()
    for line in open(os.path.join(L, 'extracts', 'torrey-refs.jsonl')):
        r = json.loads(line); count[r['heading']] += 1
        for v in range(r['verseStart'], r['verseEnd'] + 1): refs[r['heading']].add((r['book'], r['chapter'], v))
    ids = json.load(open(os.path.join(L, 'theme-ids.json')))
    ids = ids['themes'] if isinstance(ids, dict) else ids
    cards = {}
    for line in open(os.path.join(L, 'cards.jsonl')):
        if line.strip():
            c = json.loads(line); cards[c['id']] = c
    return doc, refs, count, [t['id'] for t in ids], cards

def check(doc, count, ids, cards):
    P = []
    rows = doc.get('headings') if isinstance(doc, dict) else None
    if not isinstance(rows, list): return ['H1 the file has no list of headings']
    seen = collections.Counter(r.get('heading') for r in rows)
    for h in count:
        if h not in seen: P.append(f'H1 Torrey\'s heading {h!r} is missing')
    for h, k in seen.items():
        if h not in count: P.append(f'H1 {h!r} is not one of Torrey\'s headings')
        if k > 1: P.append(f'H1 {h!r} is given {k} times')
    for r in rows:
        h = r.get('heading')
        for k in r:
            if k not in ('heading', 'themes', 'why'): P.append(f'H5 {h}: unknown field {k!r}')
        themes = r.get('themes')
        if not isinstance(themes, list): P.append(f'H2 {h}: themes must be a list'); continue
        for t in themes:
            if t not in ids: P.append(f'H2 {h}: {t!r} is not a theme id')
            elif cards.get(t) is not None and cards[t].get('accepts_connections') is False: P.append(f'H3 {h}: {t} takes no new passages')
            if themes.count(t) > 1: P.append(f'H2 {h}: {t} is given twice')
        why = r.get('why')
        if not themes and why is None: P.append(f'H4 {h}: speaks to no theme and does not say why')
        if why is not None and (not isinstance(why, str) or len(why.split()) < 4): P.append(f'H4 {h}: the reason is not a sentence')
    return P

if __name__ == '__main__':
    doc, refs, count, ids, cards = load()
    problems = check(doc, count, ids, cards)

    def row(d, h): return next(r for r in d['headings'] if r['heading'] == h)
    FAULTS = {
        'a heading removed': (lambda d: d['headings'].remove(row(d, 'Zeal')), "H1 Torrey's heading 'Zeal' is missing"),
        'a heading Torrey does not have': (lambda d: d['headings'].append({'heading': 'Anxiety', 'themes': ['peace-of-god']}), "H1 'Anxiety' is not one of"),
        'a heading given twice': (lambda d: d['headings'].append({'heading': 'Zeal', 'themes': ['zeal-for-god']}), "H1 'Zeal' is given 2 times"),
        'a theme that is not on the list': (lambda d: row(d, 'Zeal')['themes'].append('zealotry'), "H2 Zeal: 'zealotry' is not a theme id"),
        'a theme given twice': (lambda d: row(d, 'Zeal')['themes'].append('zeal-for-god'), 'H2 Zeal: zeal-for-god is given twice'),
        'a closed theme': (lambda d: row(d, 'Care, Overmuch')['themes'].append('remembered-cast-your-care'), 'H3 Care, Overmuch: remembered-cast-your-care takes no new passages'),
        'an empty heading with no reason': (lambda d: row(d, 'Fools').pop('why'), 'H4 Fools: speaks to no theme and does not say why'),
        'a one-word reason': (lambda d: row(d, 'Fools').__setitem__('why', 'broad'), 'H4 Fools: the reason is not a sentence'),
        'themes that is not a list': (lambda d: row(d, 'Zeal').__setitem__('themes', 'zeal-for-god'), 'H2 Zeal: themes must be a list'),
        'a field the checker does not know': (lambda d: row(d, 'Zeal').__setitem__('points', {}), "H5 Zeal: unknown field 'points'"),
    }
    refused = 0
    for what, (plant, want) in FAULTS.items():
        d = copy.deepcopy(doc)
        if not common_plant(problems, what, plant, d): continue
        if any(want in g for g in check(d, count, ids, cards)): refused += 1
        else: problems.append(f'self-test: the planted fault "{what}" was not refused ({want})')

    problems += duplicate_key_problems(load_yaml, os.path.join(L, 'torrey-headings.yaml'))

    rows = doc['headings']
    empty = [r['heading'] for r in rows if not r['themes']]
    spoken = {t for r in rows for t in r['themes']}
    open_themes = [t for t in ids if cards.get(t, {}).get('accepts_connections') is not False]
    silent = [t for t in open_themes if t not in spoken]
    print(f'headings that speak to no theme: {len(empty)}, holding {sum(count[h] for h in empty)} of {sum(count.values())} references')
    print(f'open themes no heading speaks to: {len(silent)} of {len(open_themes)}: ' + ' '.join(silent))
    if '--review' in sys.argv:
        hand = collections.defaultdict(set)
        for line in open(os.path.join(L, 'extracts', 'hand-links.jsonl')):
            r = json.loads(line)
            if r['chapter'] == r['chapterEnd']:
                for v in range(r['verseStart'], r['verseEnd'] + 1): hand[r['theme']].add((r['book'], r['chapter'], v))
        none, missed = [], []
        for r in rows:
            for t in r['themes']:
                if not (refs[r['heading']] & hand[t]): none.append(f'{r["heading"]} -> {t}')
            for t in hand:
                k = len(refs[r['heading']] & hand[t])
                if k >= 4 and t not in r['themes'] and cards.get(t, {}).get('accepts_connections') is not False: missed.append(f'{r["heading"]} -> {t} ({k})')
        print(f'listed pairs with no verse in common with the theme\'s hand links ({len(none)}):'); print('  ' + '; '.join(none))
        print(f'unlisted pairs with four or more verses in common ({len(missed)}):'); print('  ' + '; '.join(missed))
    for p in problems: print('PROBLEM', p)
    print(f'{len(rows)} headings; {sum(len(r["themes"]) for r in rows)} heading-theme pairs; {len(spoken)} themes spoken to; faults refused {refused} of {len(FAULTS)}; Problems: {len(problems)}')
    sys.exit(1 if problems else 0)
