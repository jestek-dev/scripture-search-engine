#!/usr/bin/env python3
"""P02 Item 6a, part 3: one shortlist per chapter, from the extracts in ontology/reading-list/extracts/.

  python3 -I plans/P02-verse-connections/build/6a/build_shortlists.py <repo> [<output dir>]

Writes ontology/reading-list/shortlists/<book>.json: for each chapter, every theme some source names for it, with
what each source said in its own words; the tags that name no listed theme; themes the sweep proposed that are not
on the list; and Torrey's references as heading plus verse. A reader rules on every theme line, every tag with no
theme and every Torrey line of a chapter. The engine build reads none of this.
"""
import sys, os, re, json, sqlite3
sys.dont_write_bytecode = True   # python -I leaves this folder off the path; no __pycache__ in the repository
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import load_yaml, open
R = sys.argv[1]; L = os.path.join(R, 'ontology', 'reading-list'); D = sys.argv[2] if len(sys.argv) > 2 else L
X = os.path.join(D, 'extracts'); OUT = os.path.join(D, 'shortlists')     # hand-written files are always read from the repository
os.makedirs(OUT, exist_ok=True)
def rows(name): return [json.loads(l) for l in open(os.path.join(X, name)) if l.strip()]
HELD = json.load(open(os.path.join(L, 'held-marks.json')))
# Marks by theme: held-marks.json only (a theme that IS a held subject). A card that names a held subject near its
# theme is a warning on the card and holds nothing by itself (README, the theme cards, choice 4): a record is held
# by its passage, below.
HELD_THEMES = dict(HELD['themes'])
# Marks by passage: the ranges of disputed-passages.yaml, printed on the shortlist of every chapter they touch.
_REF = re.compile(r'^(.+?) (\d+):(\d+)(?:-(?:(\d+):)?(\d+))?$')
LISTED = {}
for _s in load_yaml(os.path.join(L, 'disputed-passages.yaml'))['subjects']:
    for _g in _s['ranges']:
        _m = _REF.match(_g['ref'])
        _c1 = int(_m.group(2)); _c2 = int(_m.group(4) or _c1)
        for _c in range(_c1, _c2 + 1):
            LISTED.setdefault((_m.group(1), _c), []).append({'ref': _g['ref'], 'subject': _s['id'], 'side': _g['side'], 'on_hold': _s['on_hold']})
# notes on single passages (passage-notes.json): printed on the shortlist of the chapter, only where a note exists
PNOTES = {}
for _n in json.load(open(os.path.join(L, 'passage-notes.json')))['notes']:
    PNOTES.setdefault((_n['book'], _n['chapter']), []).append({'verses': _n['verses'], 'note': _n['note'], 'from': _n['from']})
ALIAS = json.load(open(os.path.join(L, 'tag-aliases.json')))['aliases']
db = sqlite3.connect('file:%s/pipeline/output/fixture.db?mode=ro' % R, uri=True)
BOOKS = [b for (b,) in db.execute('select name from books order by id')]
NCH = dict(db.execute('select b.name, max(v.chapter) from verses v join books b on b.id=v.book_id where v.translation_id=1 group by 1'))
S = {(b, c): {'themes': {}, 'none': [], 'new': [], 'torrey': []} for b in BOOKS for c in range(1, NCH[b] + 1)}
def T(b, c, theme): return S[(b, c)]['themes'].setdefault(theme, {})
HELD_BY_ALIAS = {}
def no_theme(b, c, tag, source, ref, said, also):
    e = {'tag': tag, 'source': source, 'ref': ref, 'said': said, 'see_also': also}
    if tag in HELD['tags']: e['held_subject'] = HELD['tags'][tag]
    S[(b, c)]['none'].append(e)
    for t in also:
        T(b, c, t).setdefault('alias', []).append({'tag': tag, 'source': source, 'basis': ALIAS[tag]['basis']})
        if tag in HELD['tags']: HELD_BY_ALIAS[(b, c, t)] = HELD['tags'][tag]      # the hold follows the tag to the themes offered in its place
for h in rows('hand-links.jsonl'):
    for c in range(h['chapter'], h['chapterEnd'] + 1): T(h['book'], c, h['theme']).setdefault('hand', []).append(h['ref'])
for t in rows('august-tags.jsonl'):
    if t['theme']: T(t['book'], t['chapter'], t['theme']).setdefault('august', []).append({'cites': t['cites'], 'reason': t['reason']})
    else: no_theme(t['book'], t['chapter'], t['tag'], 'august', t['cites'], t['reason'], t['see_also'])
for x in rows('sweep-candidates.jsonl'):
    if x['theme']:
        e = {'kind': x['kind'], 'status': x['status'], 'ref': x['ref'], 'text': x['text']}
        if x.get('ledger_section'): e['ledger_section'] = x['ledger_section']
        T(x['book'], x['chapter'], x['theme']).setdefault('sweep', []).append(e)
    else: no_theme(x['book'], x['chapter'], x['tag'], 'sweep-%s-%s' % (x['kind'], x['status']), x['ref'], x['text'], x['see_also'])
for w in rows('wording-matches.jsonl'):
    T(w['book'], w['chapter'], w['theme'])['wording'] = {'wordings': w['wordings'], 'wordings_matched': w['wordings_matched'], 'in_one_verse': w['in_one_verse']}
for n in rows('sweep-new-concepts.jsonl'):
    S[(n['book'], n['chapter'])]['new'].append({'proposed_id': n['proposed_id'], 'listed_theme': n['theme'], 'ref': n['ref'], 'said': n['text'], 'see_also': n['see_also']})
for r in rows('torrey-refs.jsonl'):
    e = {k: r[k] for k in ('heading', 'point', 'verseStart', 'verseEnd')}
    for k in ('torrey_printed', 'not_in_this_text'):
        if k in r: e[k] = r[k]
    S[(r['book'], r['chapter'])]['torrey'].append(e)
NOTE = ('P02 chapter shortlists. Built by plans/P02-verse-connections/build/6a/build_shortlists.py; do not edit by hand. '
        'Every line is a CANDIDATE, not a connection: a reader rules on each theme line, each tag with no theme and each Torrey line '
        '(yes with a grade, or a recorded no with a reason). Under `from`: `hand` = the theme already hand-links these verses; '
        '`august` = the August chapter notes tagged the chapter with the theme, with their reason; `sweep` = the August sweep ledger, '
        'with its verdict (`add`/`drop` change the chapter tags; `anchor` proposes a passage; status proposed, routed (sent to the '
        'corpus-blocked list then), declined, already-anchored); `alias` = a tag that names no listed theme points here through '
        'tag-aliases.json (weaker); `wording` = one of the theme\'s wordings has all its key words in the chapter (a word match only, '
        'most are not connections; `verses` are the verses holding all the key words, empty when the words are scattered). '
        '`strongest` names the best source on the line (hand, sweep, august, alias, wording). Torrey lines quote Torrey\'s own '
        'outline words: they are his headings, not rulings, and several stand on disputed ground. `held_subject` marks a line that '
        'touches a subject Jesse has on hold, by its theme (held-marks.json) or by its tag: any record for it is '
        'held. `disputed_or_held_passages` lists the ranges of disputed-passages.yaml that touch the chapter: a graded record that '
        'touches one carries the subject and a side (or not-cited-for-a-side), and where `on_hold` is true the record is held. A '
        'chapter with no such block touches no listed range.')
ORDER = ['hand', 'sweep', 'august', 'alias', 'wording']
load = []; tiers = {k: 0 for k in ORDER}; held_lines = 0
for b in BOOKS:
    chapters = []
    for c in range(1, NCH[b] + 1):
        s = S[(b, c)]; themes = []
        for k in sorted(s['themes']):
            f = s['themes'][k]
            src = [o for o in ORDER if o in f]
            if src == ['sweep'] and all(x['status'] in ('declined', 'already-anchored') or x['kind'] == 'drop' for x in f['sweep']): strongest = 'sweep-not-proposed'
            else: strongest = src[0]
            e = {'theme': k, 'strongest': strongest, 'from': f}
            if k in HELD_THEMES: e['held_subject'] = HELD_THEMES[k]
            elif (b, c, k) in HELD_BY_ALIAS: e['held_subject'] = HELD_BY_ALIAS[(b, c, k)]
            if e.get('held_subject'): held_lines += 1
            themes.append(e); tiers[src[0]] += 1
        torrey = sorted(s['torrey'], key=lambda r: (r['verseStart'], r['verseEnd'], r['heading'], r['point']))
        chapters.append({'chapter': c, 'themes': themes, 'tags_with_no_theme': s['none'], 'new_themes_the_sweep_proposed': s['new'], 'torrey': torrey})
        if (b, c) in PNOTES: chapters[-1]['reader_notes'] = PNOTES.pop((b, c))
        if (b, c) in LISTED: chapters[-1]['disputed_or_held_passages'] = LISTED.pop((b, c))
        load.append((len(themes) + len(torrey) + len(s['none']), '%s %d' % (b, c)))
    json.dump({'book': b, 'note': NOTE, 'chapters': chapters}, open(os.path.join(OUT, b.lower().replace(' ', '-') + '.json'), 'w'), ensure_ascii=False, indent=0, sort_keys=True)
if LISTED: raise SystemExit('disputed-passages.yaml names a chapter that does not exist: %s' % sorted(LISTED))
if PNOTES: raise SystemExit('passage-notes.json names a chapter that does not exist: %s' % sorted(PNOTES))
load.sort(); n = [x[0] for x in load]
stats = {'chapters': len(n), 'lines_to_rule_on': sum(n), 'median_per_chapter': n[len(n) // 2], 'ninetieth_percentile': n[int(.9 * len(n))], 'heaviest': load[-3:], 'theme_lines_by_strongest_source': tiers, 'theme_lines_marked_held': held_lines, 'tag_lines_marked_held': sum(1 for v in S.values() for n in v['none'] if n.get('held_subject'))}
json.dump(stats, open(os.path.join(X, 'SHORTLIST-LOAD.json'), 'w'), indent=1)
print(stats)
