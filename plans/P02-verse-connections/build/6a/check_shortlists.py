#!/usr/bin/env python3
"""Checks the reading-list extracts against their SOURCES and the chapter shortlists against the extracts.

  python3 -I plans/P02-verse-connections/build/6a/check_shortlists.py <repo>

Exit 1 on any problem, 2 when a part could not run. What it checks, and by what means (a check that reads a source does so with code of its own,
not with the extract builder's):
  A. sources -> extracts
     A1 hand links: every anchor of every theme file is in hand-links.jsonl (count per file).
     A2 August tags: for each book document, the number of tags on its **Tags:** lines equals the extract's.
     A3 sweep census: every "`id` | <verse>" pair written in a ledger is in sweep-candidates.jsonl for that chapter
        (or is one of the pairs the ledger itself says is not a proposal: a line beginning None / No).
     A4 sweep ADDs: the count per group of books is within 2 of the sweeps' own closing totals (a tripwire, not proof).
     A5 Torrey: references in the source file = extract lines + references outside the text.
     A6 wording matches: the count equals the figure the plan records (31,478); the content is not re-derived here
        (it needs the engine tokenizer; rebuild with wording-matches.mts and compare with git diff).
     A7 every count in COUNTS.json that can be recounted from an extract file agrees with the file.
     A3b-d the same census for arrow and dash layouts, for routings to a numbered roster row, for "proposed id" lines.
     A8 everything is built again in a scratch directory and compared byte for byte with the committed files
        (the wording file too, when tsx is here; otherwise that part reports NOT APPLICABLE with the reason, and the
        run exits 2: a check that did not run is never a pass).
  B. extracts -> shortlists, both ways, with content (reason, verdict, verses, wording), and 1,189 chapters.
  C. every theme on a shortlist is a listed theme; every see_also is a listed theme.
"""
import sys, os, re, json, glob, collections
sys.dont_write_bytecode = True   # python -I leaves this folder off the path; no __pycache__ in the repository
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import load_yaml, open
R = sys.argv[1]; L = os.path.join(R, 'ontology', 'reading-list'); H = os.path.join(R, 'project-handoff', 'project-files', 'research')
def rows(name): return [json.loads(l) for l in open(os.path.join(L, 'extracts', name)) if l.strip()]
problems = []
def bad(s):
    problems.append(s)
ids = {t['id'] for t in json.load(open(os.path.join(L, 'theme-ids.json')))['themes']}
files = {t['file']: t['id'] for t in json.load(open(os.path.join(L, 'theme-ids.json')))['themes'] if t['file']}
C = json.load(open(os.path.join(L, 'extracts', 'COUNTS.json')))
hand, tags, sweep, word, torrey, newc = (rows(n) for n in ('hand-links.jsonl', 'august-tags.jsonl', 'sweep-candidates.jsonl', 'wording-matches.jsonl', 'torrey-refs.jsonl', 'sweep-new-concepts.jsonl'))
def slug(b): return b.lower().replace(' ', '-')
BOOKS = sorted({w['book'] for w in word}); BYSLUG = {slug(b): b for b in BOOKS}
CHAPTERS = {(w['book'], w['chapter']) for w in word} | {(t['book'], t['chapter']) for t in torrey}

# ---- A1
per = collections.Counter(h['file'] for h in hand)
for f in sorted(glob.glob(R + '/ontology/concepts/*.yaml')):
    d = load_yaml(f); n = len(d.get('anchors') or [])
    if per[os.path.basename(f)[:-5]] != n: bad('A1 %s has %d hand links, the extract %d' % (os.path.basename(f), n, per[os.path.basename(f)[:-5]]))
# ---- A2
per = collections.Counter(t['source'] for t in tags)
docs = [(p, 'bible-rollout/' + os.path.basename(p)) for p in sorted(glob.glob(H + '/bible-rollout/*.md')) if os.path.basename(p)[:-3] in BYSLUG]
docs.append((H + '/2026-08-22-genesis-pilot-summaries.md', '2026-08-22-genesis-pilot-summaries.md'))
for p, src in docs:
    n = sum(len(re.findall(r'(?:^\*\*Tags:\*\*\s*|;\s*)`[a-z0-9-]+`', l)) for l in open(p, errors='ignore') if l.startswith('**Tags:**'))
    if n != per[src]: bad('A2 %s has %d tags on its Tags lines, the extract %d' % (src, n, per[src]))
if len(docs) != 66: bad('A2 %d tag documents found, not 66' % len(docs))
# ---- A3
have = collections.defaultdict(set); refs = collections.defaultdict(str)
for x in sweep:
    have[(x['book'], x['tag'])].add(x['chapter']); refs[(x['book'], x['tag'], x['chapter'])] += ' ' + (x['ref'] or '')
def verse_ok(b, tag, ch, v, where):
    # the verse the ledger wrote beside the theme is the verse the extract carries
    if not re.search(r'(?<![\d:])%d:%d(?!\d)' % (ch, v), refs[(b, tag, ch)]): bad('A3v %s `%s`: the ledger writes %d:%d, the extract has%s' % (where, tag, ch, v, refs[(b, tag, ch)] or ' no verse'))
census = 0; exempt = 0
for p in sorted(glob.glob(H + '/bible-rollout/sweep/*.md')):
    b = BYSLUG.get(os.path.basename(p)[:-3])
    if not b: bad('A3 ledger with no book: ' + p); continue
    for i, l in enumerate(open(p, errors='ignore'), 1):
        if re.match(r'\s*(?:\d+\.|[-*])?\s*(?:\*\*)?(?:Lexicon|New-concept|Existing tags)', l): continue
        for m in re.finditer(r'`([a-z][a-z0-9-]*)`\*{0,2}\s*(?:\[[a-z -]+\]\s*)?\|\s*\*{0,2}(?:(?:[1-3]\s)?[A-Z][A-Za-z.]+(?:\sof\s[A-Z][a-z]+)?\s+)?(\d+):(\d+)', l):
            ch = int(m.group(2))
            if (b, ch) not in CHAPTERS: continue
            census += 1
            if ch in have[(b, m.group(1))]:
                verse_ok(b, m.group(1), ch, int(m.group(3)), '%s:%d' % (os.path.basename(p), i)); continue
            if re.match(r'[\s\-*|>(\d.]*(?:Anchor-extension candidates:)?\s*\**\s*(None\b|No\s)', l) and not re.search(r'corpus-blocked|ROUTED|roster row', l): exempt += 1; continue
            bad('A3 %s:%d `%s` | %s:… is in the ledger and not in the extract' % (os.path.basename(p), i, m.group(1), ch))
        m = re.match(r'\s*[-*]\s+([a-z][a-z0-9]*(?:-[a-z0-9]+)*)\s*(?:\[[a-z -]+\]\s*)?\|\s*(?:(?:[1-3]\s)?[A-Z][A-Za-z.]+(?:\sof\s[A-Z][a-z]+)?\s+)?(\d+):\d', l)
        if m and (m.group(1) in files or m.group(1) in ids) and (b, int(m.group(2))) in CHAPTERS:
            census += 1
            if int(m.group(2)) not in have[(b, m.group(1))]: bad('A3 %s:%d %s | %s:… is in the ledger and not in the extract' % (os.path.basename(p), i, m.group(1), m.group(2)))
# Lines read by hand and found to be no proposal, with the reason. Keep this list short and reasoned.
EXEMPT = [('colossians.md', '**E1. Ch 1', 'an audit note that discusses what the pack already anchors'),
          ('revelation.md', '- **Routed items (whole book):**', 'a whole-book summary; each routing is also written in its chapter')]
# ---- A3b: the same census for the layouts with an arrow or a dash instead of a pipe
census2 = 0
ROWS = {}
for l in open(H + '/bible-rollout/engine-pack-backlog.md', errors='ignore'):
    m = re.match(r'^\|\s*(\d+)\s*\|\s*`?([a-z][a-z0-9-]*)`?\s*\|', l)
    if m and re.match(r'[a-z]', m.group(2)): ROWS.setdefault(int(m.group(1)), m.group(2))
anybook = collections.defaultdict(set)
for x in sweep: anybook[x['book']].add(x['tag'])
routes = 0; newids = 0; drops = 0; newhave = collections.defaultdict(set)
for n in newc: newhave[n['book']].add(n['proposed_id'])
for p in sorted(glob.glob(H + '/bible-rollout/sweep/*.md')):
    b = BYSLUG.get(os.path.basename(p)[:-3])
    if not b: continue
    for i, l in enumerate(open(p, errors='ignore'), 1):
        none_line = bool(re.match(r'[\s\-*|>(\d.]*(?:\**[A-Za-z -]*candidates:?\**:?)?\s*\**\s*(None\b|none\b|No\s|honest-and-empty)', l)) \
            or bool(re.search(r'[Cc]onsidered and declined|NOT proposed|not proposed|deliberately NOT|\bterm:|queries:|NOT added|not added|yielded at the ceiling|stays off', l)) \
            or any(os.path.basename(p) == f and l.startswith(t) for f, t, _ in EXEMPT)
        for m in re.finditer(r'`([a-z][a-z0-9-]*)`\*{0,2}\s*[←→—–]\s*\*{0,2}(?:(?:[1-3]\s)?[A-Z][A-Za-z.]+(?:\sof\s[A-Z][a-z]+)?\s+)?(\d+):\d', l):
            ch = int(m.group(2))
            if (b, ch) not in CHAPTERS or not (m.group(1) in files or m.group(1) in ids): continue
            census2 += 1
            if ch not in have[(b, m.group(1))] and not none_line: bad('A3b %s:%d `%s` … %s:… is in the ledger and not in the extract' % (os.path.basename(p), i, m.group(1), ch))
        # A3c: a statement that routes something to a numbered roster row
        if re.search(r'\bROUTED?\b', l) and not re.search(r'NOT routed|not routed', l):
            for r in re.findall(r'\brow\s+(\d+)', l):
                if int(r) in ROWS:
                    routes += 1
                    if ROWS[int(r)] not in anybook[b]: bad('A3c %s:%d routes to row %s (%s), which the extract never names for this book' % (os.path.basename(p), i, r, ROWS[int(r)]))
        # A3d: a new theme the sweep proposed by the words "proposed id"
        for m in re.finditer(r'[Pp]roposed[- ]id:?\s*\**\s*`([a-z][a-z0-9]*(?:-[a-z0-9]+)+)`', l):
            newids += 1
            if m.group(1) not in newhave[b] and m.group(1) not in ids and m.group(1) not in files: bad('A3d %s:%d proposes `%s`, which sweep-new-concepts.jsonl does not hold for this book' % (os.path.basename(p), i, m.group(1)))
        # A3e: a DROP of a chapter tag; A3f: a proposed new theme in the "id | rationale" layout
        for m in re.finditer(r'(?:^|[.;:|])\s*[-*\s]*\**DROP\**[\s:—–-]{1,4}`([a-z][a-z0-9-]*)`', l):
            drops += 1
            if not any(x['kind'] == 'drop' and x['book'] == b and x['tag'] == m.group(1) for x in sweep): bad('A3e %s:%d DROP `%s` is in the ledger and not in the extract' % (os.path.basename(p), i, m.group(1)))
        m = re.match(r'\s*[-*]\s+\**(?:proposed-id\s+)?`?([a-z][a-z0-9]*(?:-[a-z0-9]+)*)`?\**\s*\|\s*\**[Rr]ationale', l)
        if m and m.group(1) not in ('proposed-id', 'honest-and-empty'):
            newids += 1
            if m.group(1) not in newhave[b] and m.group(1) not in ids and m.group(1) not in files: bad('A3f %s:%d proposes %s, which sweep-new-concepts.jsonl does not hold for this book' % (os.path.basename(p), i, m.group(1)))
# ---- A9: tripwires for what no census can recount (a reader of this file should distrust a pass that rests on them alone)
HELD = json.load(open(os.path.join(L, 'held-marks.json')))
for kind, key in (('themes', 'election-and-predestination'), ('tags', 'end-times'), ('tags', 'sovereignty-of-god')):
    if key not in HELD.get(kind, {}): bad('A9 held-marks.json no longer marks %s' % key)
st = collections.Counter(x['kind'] + '/' + x['status'] for x in sweep)
for key, floor in (('anchor/proposed', 2000), ('anchor/routed', 300), ('add/proposed', 390), ('drop/proposed', 10)):
    if st[key] < floor: bad('A9 only %d sweep rows are %s (expected at least %d)' % (st[key], key, floor))
if len(newc) < 35: bad('A9 only %d proposed new themes' % len(newc))
for x in sweep:
    if x['kind'] == 'anchor' and x['ref'] and not x.get('ledger_section') and not re.match(r'%d:' % x['chapter'], x['ref']): bad('A9 %s %d `%s`: the verse %s is not of that chapter' % (x['book'], x['chapter'], x['tag'], x['ref']))
# ---- A4
OWN = {'Torah': (76, 'Genesis Exodus Leviticus Numbers Deuteronomy'.split()), 'History': (55, ['Joshua', 'Judges', 'Ruth', '1 Samuel', '2 Samuel', '1 Kings', '2 Kings', '1 Chronicles', '2 Chronicles', 'Ezra', 'Nehemiah', 'Esther']),
       'Wisdom': (37, ['Job', 'Psalms', 'Proverbs', 'Ecclesiastes', 'Song of Solomon']), 'Major prophets': (41, ['Isaiah', 'Jeremiah', 'Lamentations', 'Ezekiel', 'Daniel']),
       'Minor prophets': (38, 'Hosea Joel Amos Obadiah Jonah Micah Nahum Habakkuk Zephaniah Haggai Zechariah Malachi'.split()), 'Gospels and Acts': (69, ['Matthew', 'Mark', 'Luke', 'John', 'Acts']),
       'Pauline': (46, ['Romans', '1 Corinthians', '2 Corinthians', 'Galatians', 'Ephesians', 'Philippians', 'Colossians', '1 Thessalonians', '2 Thessalonians', '1 Timothy', '2 Timothy', 'Titus', 'Philemon']),
       'Hebrews to Revelation': (38, ['Hebrews', 'James', '1 Peter', '2 Peter', '1 John', '2 John', '3 John', 'Jude', 'Revelation'])}
adds = collections.Counter(x['book'] for x in sweep if x['kind'] == 'add' and x['status'] == 'proposed'); addline = []
for g, (own, bs) in OWN.items():
    n = sum(adds[b] for b in bs); addline.append('%s %d/%d' % (g, n, own))
    if abs(n - own) > 2: bad('A4 %s: %d ADDs in the extract, the sweep reported %d' % (g, n, own))
# ---- A5
T = json.load(open(R + '/docs/research/torrey-topical/torrey-miller-topics.json'))
n = sum(len(p['refs']) for t in T for p in t['points'])
if n != len(torrey) + len(C['torrey_references_outside_the_text']): bad('A5 Torrey has %d references, the extract %d and %d outside the text' % (n, len(torrey), len(C['torrey_references_outside_the_text'])))
# ---- A6, A7
if len(word) != 31478: bad('A6 %d wording matches, the plan records 31,478' % len(word))
for key, n in (('hand_links', len(hand)), ('august_tags', len(tags)), ('sweep_rows', len(sweep)), ('torrey_references', len(torrey)), ('sweep_new_concepts', len(newc)),
               ('august_tags_matching_no_theme', sum(1 for t in tags if t['theme'] is None)), ('sweep_rows_matching_no_theme', sum(1 for x in sweep if x['theme'] is None))):
    if C[key] != n: bad('A7 COUNTS.json says %s = %s, the file holds %d' % (key, C[key], n))
for name, n in (('hand links', len(hand)), ('August tags', len(tags)), ('sweep rows', len(sweep)), ('Torrey references', len(torrey))):
    if n < 1000: bad('A7 only %d %s' % (n, name))

# ---- A8: build everything again in a scratch directory and compare byte for byte. This is what catches an edit to
# an extract or a shortlist that the sources do not support (a mark removed, a verdict flipped, rows deleted in step).
import tempfile, subprocess, shutil, filecmp
# The build reads the book order and the verses from the fixture database, a build product git does not hold.
if not os.path.exists(os.path.join(R, 'pipeline', 'output', 'fixture.db')):
    print('NOT APPLICABLE: pipeline/output/fixture.db is missing, so nothing could be rebuilt; run `npm run build:fixture --workspace pipeline` first (exit 2)')
    sys.exit(1 if problems else 2)
here = os.path.dirname(os.path.abspath(__file__)); tmp = tempfile.mkdtemp(prefix='reading-list-check-')
rebuilt_wording = 'not run'
try:
    r1 = subprocess.run([sys.executable, '-I', os.path.join(here, 'build_extracts.py'), R, tmp], capture_output=True, text=True)
    if r1.returncode != 0: bad('A8 build_extracts.py failed in the scratch build: ' + r1.stdout[-300:] + r1.stderr[-300:])
    npx = shutil.which('npx')
    if npx and '--no-wording' not in sys.argv:
        r2 = subprocess.run([npx, 'tsx', os.path.join(here, 'wording-matches.mts'), os.path.abspath(R), os.path.join(tmp, 'extracts', 'wording-matches.jsonl')], capture_output=True, text=True, cwd=os.path.abspath(R))
        if r2.returncode == 0: rebuilt_wording = 'rebuilt with the engine tokenizer and compared'
        else: bad('A8 wording-matches.mts failed in the scratch build: ' + r2.stderr[-300:])
    if rebuilt_wording == 'not run':
        rebuilt_wording = 'NOT APPLICABLE: no tsx here (or --no-wording); the committed wording file was copied, so its content is unchecked'
        shutil.copy(os.path.join(L, 'extracts', 'wording-matches.jsonl'), os.path.join(tmp, 'extracts', 'wording-matches.jsonl'))
    r3 = subprocess.run([sys.executable, '-I', os.path.join(here, 'build_shortlists.py'), R, tmp], capture_output=True, text=True)
    if r3.returncode != 0: bad('A8 build_shortlists.py failed in the scratch build: ' + r3.stderr[-300:])
    # Files the shortlist scripts do not build: hand-written inputs, and the files of the theme cards (Part 5), which
    # build_cards.py, build_draft_themes.py and crisis-themes.mts build and check_cards.py checks; and the list files of
    # Part 6 (disputed-passages.yaml by hand, checked by check_disputed.py; themes.yaml built by build_themes.py).
    HAND = {'': {'README.md', 'tag-aliases.json', 'held-marks.json', 'passage-notes.json',
                 'cards.jsonl', 'crisis-by-hand.json', 'disputed-by-theme.json', 'draft-theme-additions.json',
                 'disputed-passages.yaml', 'themes.yaml', 'names.yaml', 'torrey-headings.yaml', 'speakers.yaml',
                 'guards.yaml', 'guards-by-hand.yaml', 'questions.yaml', 'questions-by-hand.yaml', 'names-by-hand.yaml', 'list-pins.json'},
            'extracts': {'crisis-themes.json'}}
    compared = 0
    for sub in ('', 'extracts', 'shortlists'):
        mine = {f for f in os.listdir(os.path.join(L, sub)) if os.path.isfile(os.path.join(L, sub, f))} - HAND.get(sub, set())
        theirs = {f for f in os.listdir(os.path.join(tmp, sub)) if os.path.isfile(os.path.join(tmp, sub, f))} if os.path.isdir(os.path.join(tmp, sub)) else set()
        for f in sorted(mine | theirs):
            compared += 1
            if f not in mine or f not in theirs: bad('A8 %s is %s' % (os.path.join(sub, f), 'not rebuilt by the scripts' if f in mine else 'built by the scripts and not committed'))
            elif not filecmp.cmp(os.path.join(L, sub, f), os.path.join(tmp, sub, f), shallow=False): bad('A8 %s differs from what the scripts build from the sources' % os.path.join(sub, f))
finally:
    shutil.rmtree(tmp, ignore_errors=True)

# ---- A11: the marks by passage. Read here from disputed-passages.yaml itself, not from what build_shortlists.py
# made of it: every range is on the shortlist of every chapter it touches, with its subject, side and hold mark,
# and no shortlist carries a range the file does not hold.
_dp = load_yaml(os.path.join(L, 'disputed-passages.yaml'))
_want11 = collections.Counter()
for _s in _dp['subjects']:
    for _g in _s['ranges']:
        _m = re.match(r'^(.+?) (\d+):(\d+)(?:-(?:(\d+):)?(\d+))?$', _g['ref'])
        for _c in range(int(_m.group(2)), int(_m.group(4) or _m.group(2)) + 1):
            _want11[(_m.group(1), _c, _g['ref'], _s['id'], json.dumps(_g['side']), _s['on_hold'])] += 1
_got11 = collections.Counter()
for _f in sorted(glob.glob(os.path.join(L, 'shortlists', '*.json'))):
    _d = json.load(open(_f))
    for _ch in _d['chapters']:
        for _x in _ch.get('disputed_or_held_passages', []):
            _got11[(_d['book'], _ch['chapter'], _x['ref'], _x['subject'], json.dumps(_x['side']), _x['on_hold'])] += 1
for _k in _want11:
    if _got11[_k] != _want11[_k]: bad('A11 %s %d: the listed range %s (%s) is not on the chapter shortlist' % _k[:4])
for _k in _got11:
    if _k not in _want11: bad('A11 %s %d: the shortlist carries %s (%s), which disputed-passages.yaml does not hold' % _k[:4])
print('A11 %d listed ranges on %d chapter shortlists' % (sum(_want11.values()), len({k[:2] for k in _want11})))

# ---- A10: every passage note is on the shortlist of its chapter
for _n in json.load(open(os.path.join(L, 'passage-notes.json')))['notes']:
    _d = json.load(open(os.path.join(L, 'shortlists', _n['book'].lower().replace(' ', '-') + '.json')))
    _ch = next((c for c in _d['chapters'] if c['chapter'] == _n['chapter']), None)
    if not _ch or not any(x['note'] == _n['note'] for x in _ch.get('reader_notes', [])): bad('A10 the note on %s %s:%s is not on its chapter shortlist' % (_n['book'], _n['chapter'], _n['verses']))

# ---- B
def J(x): return json.dumps(x, sort_keys=True, ensure_ascii=False)
want = collections.Counter(); got = collections.Counter()
for h in hand:
    for c in range(h['chapter'], h['chapterEnd'] + 1): want[('hand', h['book'], c, h['theme'], h['ref'])] += 1
for t in tags:
    if t['theme']: want[('august', t['book'], t['chapter'], t['theme'], t['cites'], t['reason'])] += 1
    else:
        want[('none', t['book'], t['chapter'], t['tag'], 'august', t['cites'], t['reason'], J(t['see_also']))] += 1
        for a in t['see_also']: want[('alias', t['book'], t['chapter'], a, t['tag'], 'august')] += 1
for x in sweep:
    if x['theme']: want[('sweep', x['book'], x['chapter'], x['theme'], x['kind'], x['status'], x['ref'], x['text'], x.get('ledger_section'))] += 1
    else:
        src = 'sweep-%s-%s' % (x['kind'], x['status'])
        want[('none', x['book'], x['chapter'], x['tag'], src, x['ref'], x['text'], J(x['see_also']))] += 1
        for a in x['see_also']: want[('alias', x['book'], x['chapter'], a, x['tag'], src)] += 1
for w in word: want[('wording', w['book'], w['chapter'], w['theme'], J(w['wordings']), w['wordings_matched'], w['in_one_verse'])] += 1
for n in newc: want[('new', n['book'], n['chapter'], n['proposed_id'], n['ref'], n['text'])] += 1
for r in torrey: want[('torrey', r['book'], r['chapter'], r['heading'], r['point'], r['verseStart'], r['verseEnd'], r.get('torrey_printed'), r.get('not_in_this_text'))] += 1
chapters = 0; marks = [0, 0]
for p in sorted(glob.glob(os.path.join(L, 'shortlists', '*.json'))):
    d = json.load(open(p)); b = d['book']
    for ch in d['chapters']:
        chapters += 1; c = ch['chapter']
        for t in ch['themes']:
            if t['theme'] not in ids: bad('C %s %d names a theme not on the list: %s' % (b, c, t['theme']))
            f = t['from']
            if not f: bad('B %s %d %s has no source' % (b, c, t['theme']))
            for ref in f.get('hand', []): got[('hand', b, c, t['theme'], ref)] += 1
            for a in f.get('august', []): got[('august', b, c, t['theme'], a['cites'], a['reason'])] += 1
            for s in f.get('sweep', []): got[('sweep', b, c, t['theme'], s['kind'], s['status'], s['ref'], s['text'], s.get('ledger_section'))] += 1
            for a in f.get('alias', []): got[('alias', b, c, t['theme'], a['tag'], a['source'])] += 1
            if 'wording' in f: got[('wording', b, c, t['theme'], J(f['wording']['wordings']), f['wording']['wordings_matched'], f['wording']['in_one_verse'])] += 1
        for n in ch['tags_with_no_theme']:
            got[('none', b, c, n['tag'], n['source'], n['ref'], n['said'], J(n['see_also']))] += 1
            for a in n['see_also']:
                if a not in ids: bad('C %s %d: see_also %s is not a listed theme' % (b, c, a))
        for n in ch['new_themes_the_sweep_proposed']: got[('new', b, c, n['proposed_id'], n['ref'], n['said'])] += 1
        marks[0] += sum(1 for t in ch['themes'] if t.get('held_subject')); marks[1] += sum(1 for n in ch['tags_with_no_theme'] if n.get('held_subject'))
        for t in ch['themes']:
            if t['theme'] in HELD['themes'] and not t.get('held_subject'): bad('A9 %s %d %s carries no hold mark' % (b, c, t['theme']))
            if any(a['tag'] in HELD['tags'] for a in t['from'].get('alias', [])) and not t.get('held_subject'): bad('A9 %s %d %s is offered in place of a held tag and carries no hold mark' % (b, c, t['theme']))
        for n in ch['tags_with_no_theme']:
            if n['tag'] in HELD['tags'] and not n.get('held_subject'): bad('A9 %s %d tag %s carries no hold mark' % (b, c, n['tag']))
        for r in ch['torrey']: got[('torrey', b, c, r['heading'], r['point'], r['verseStart'], r['verseEnd'], r.get('torrey_printed'), r.get('not_in_this_text'))] += 1
if marks[0] < 18 or marks[1] < 9: bad('A9 only %d theme lines and %d tag lines carry a hold mark (at least 18 and 9 expected)' % tuple(marks))
if chapters != 1189: bad('B %d chapters have a shortlist, not 1,189' % chapters)
for k in want:
    if want[k] != got[k]: bad('B in the extracts %d time(s), in the shortlists %d: %s' % (want[k], got[k], str(k)[:200]))
for k in got:
    if k not in want: bad('B in a shortlist with no extract line behind it: %s' % str(k)[:200])
by = collections.Counter(k[0] for k in got.elements())
print('A3 census: %d "`id` | verse" pairs in the ledgers, %d on lines the ledger marks as no proposal' % (census, exempt))
print('A3b census: %d arrow and dash pairs; A3c: %d routings to a numbered row; A3d/f: %d proposed new themes; A3e: %d DROPs; A9: %d theme lines and %d tag lines marked held' % (census2, routes, newids, drops, marks[0], marks[1]))
print('A8 rebuild: %d files compared byte for byte; wording matches: %s' % (compared, rebuilt_wording))
print('A4 ADDs, extract/sweep own total:', '; '.join(addline))
print('B chapters', chapters, 'lines by source', dict(by))
print('Problems:', len(problems))
for x in problems[:25]: print('  ', x)
if not problems and rebuilt_wording.startswith('NOT APPLICABLE'):
    print('NOT A PASS: the wording matches were not rebuilt, so their content is unchecked (exit 2)'); sys.exit(2)
sys.exit(1 if problems else 0)
