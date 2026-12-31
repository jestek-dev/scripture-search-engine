#!/usr/bin/env python3
"""P02 Item 6a, part 3: one shortlist per chapter, from the five extracts in ontology/reading-list/extracts/.

  python3 -I plans/P02-verse-connections/build/6a/build_shortlists.py <repo>

Writes ontology/reading-list/shortlists/<book>.json: for each chapter, every theme some source names for it
(with what each source said), the tags that name no listed theme, and Torrey's references as heading plus verse.
A reader rules on every line of a chapter's shortlist. The engine build reads none of this.
"""
import sys, os, json, sqlite3, collections
R = sys.argv[1]; X = os.path.join(R, 'ontology', 'reading-list', 'extracts'); OUT = os.path.join(R, 'ontology', 'reading-list', 'shortlists')
os.makedirs(OUT, exist_ok=True)
def rows(name): return [json.loads(l) for l in open(os.path.join(X, name)) if l.strip()]
db = sqlite3.connect('file:%s/pipeline/output/fixture.db?mode=ro' % R, uri=True)
BOOKS = [b for (b,) in db.execute('select name from books order by id')]
NCH = dict(db.execute('select b.name, max(v.chapter) from verses v join books b on b.id=v.book_id where v.translation_id=1 group by 1'))
S = {(b, c): {'themes': {}, 'none': [], 'torrey': []} for b in BOOKS for c in range(1, NCH[b] + 1)}
def T(b, c, theme): return S[(b, c)]['themes'].setdefault(theme, {})
for h in rows('hand-links.jsonl'):
    for c in range(h['chapter'], h['chapterEnd'] + 1): T(h['book'], c, h['theme']).setdefault('hand', []).append(h['ref'])
for t in rows('august-tags.jsonl'):
    if t['theme']: T(t['book'], t['chapter'], t['theme']).setdefault('august', []).append(t['cites'])
    else: S[(t['book'], t['chapter'])]['none'].append({'tag': t['tag'], 'source': 'august', 'ref': t['cites']})
for x in rows('sweep-candidates.jsonl'):
    if x['theme']: T(x['book'], x['chapter'], x['theme']).setdefault('sweep', []).append({'kind': x['kind'], 'ref': x['ref']})
    else: S[(x['book'], x['chapter'])]['none'].append({'tag': x['tag'], 'source': 'sweep-' + x['kind'], 'ref': x['ref']})
for w in rows('wording-matches.jsonl'):
    T(w['book'], w['chapter'], w['theme'])['wording'] = {'wordings': w['wordings'], 'in_one_verse': w['in_one_verse']}
for r in rows('torrey-refs.jsonl'):
    S[(r['book'], r['chapter'])]['torrey'].append({'heading': r['heading'], 'point': r['point'], 'verseStart': r['verseStart'], 'verseEnd': r['verseEnd']})
load = []
for b in BOOKS:
    chapters = []
    for c in range(1, NCH[b] + 1):
        s = S[(b, c)]
        themes = [{'theme': k, 'from': s['themes'][k]} for k in sorted(s['themes'])]
        torrey = sorted(s['torrey'], key=lambda r: (r['verseStart'], r['verseEnd'], r['heading'], r['point']))
        chapters.append({'chapter': c, 'themes': themes, 'tags_with_no_theme': s['none'], 'torrey': torrey})
        load.append((len(themes) + len(torrey) + len(s['none']), '%s %d' % (b, c)))
    json.dump({'book': b, 'note': 'P02 chapter shortlists. Every line is a candidate a reader must rule on (yes with a grade, or a recorded no with a reason). Built by plans/P02-verse-connections/build/6a/build_shortlists.py; do not edit by hand.', 'chapters': chapters},
              open(os.path.join(OUT, b.lower().replace(' ', '-') + '.json'), 'w'), ensure_ascii=False, indent=0, sort_keys=True)
load.sort(); n = [x[0] for x in load]
print('chapters', len(n), 'rulings', sum(n), 'median', n[len(n) // 2], 'p90', n[int(.9 * len(n))], 'heaviest', load[-3:], 'lightest', load[:2])
