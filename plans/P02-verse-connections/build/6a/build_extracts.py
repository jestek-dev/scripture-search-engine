#!/usr/bin/env python3
"""P02 Item 6a, parts 1 and 2: the theme list (ids, file names) and the extracts a chapter shortlist is built from.

  python3 -I plans/P02-verse-connections/build/6a/build_extracts.py <repo> [<output dir>]

Reads only files in the repository. Writes, under ontology/reading-list/:
  theme-ids.json                    every theme a reader may use: id, file name, label, shipped or not-shipped
  extracts/hand-links.jsonl         every hand-chosen passage of every theme file
  extracts/august-tags.jsonl        every chapter tag of the August rollout (65 book documents and the Genesis pilot)
  extracts/sweep-candidates.jsonl   every ADD, DROP and anchor candidate of the 66 August sweep ledgers, with what the
                                    ledger said of it (proposed, routed, declined, already-anchored)
  extracts/sweep-new-concepts.jsonl themes the sweep proposed that were not on the list then
  extracts/sweep-lines-not-read.txt lines that name a verse in a candidates part and gave no candidate, with the reason
  extracts/torrey-refs.jsonl        every Torrey reference, as heading plus verse
  extracts/COUNTS.json              the counts, so a change in a source is seen
It reads ontology/reading-list/tag-aliases.json (written by hand, reviewed) for tag names that match no theme.
Nothing here is read by the engine build (it reads ontology/concepts and ontology/aliases only).
"""
import sys, os, re, json, glob, sqlite3, collections, ast
sys.dont_write_bytecode = True   # python -I leaves this folder off the path; no __pycache__ in the repository
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import load_yaml, open

R = sys.argv[1]
HANDWRITTEN = os.path.join(R, 'ontology', 'reading-list')        # tag-aliases.json, held-marks.json live here
OUT = sys.argv[2] if len(sys.argv) > 2 else HANDWRITTEN             # a second argument writes elsewhere (used by the check)
H = os.path.join(R, 'project-handoff', 'project-files', 'research')
os.makedirs(os.path.join(OUT, 'extracts'), exist_ok=True)
db = sqlite3.connect('file:%s/pipeline/output/fixture.db?mode=ro' % R, uri=True)
BOOKS = [b for (b,) in db.execute('select name from books order by id')]
VERSES = set(db.execute('select b.name, v.chapter, v.verse from verses v join books b on b.id=v.book_id where v.translation_id=1'))
LAST = {}
for b, c, v in VERSES: LAST[(b, c)] = max(v, LAST.get((b, c), 0))
def slug(b): return b.lower().replace(' ', '-')
BYSLUG = {slug(b): b for b in BOOKS}
problems = []
def dump(name, rows):
    with open(os.path.join(OUT, 'extracts', name), 'w') as f:
        for r in rows: f.write(json.dumps(r, ensure_ascii=False, sort_keys=True) + '\n')
def clip(s, n=220):
    s = re.sub(r'\s+', ' ', s).strip()
    return s if len(s) <= n else s[:n - 1].rstrip() + '…'

# ---------------------------------------------------------------- part 1: themes
themes = []
for f in sorted(glob.glob(R + '/ontology/concepts/*.yaml')):
    d = load_yaml(f); fn = os.path.basename(f)[:-5]
    themes.append({'id': d['id'], 'file': fn, 'label': d.get('label', ''), 'status': 'shipped', 'anchors': d.get('anchors') or []})
ids = collections.Counter(t['id'] for t in themes)
for i, n in ids.items():
    if n > 1: problems.append('theme id %s is used by %d files' % (i, n))
TL = ast.literal_eval(open(R + '/plans/P02-verse-connections/evidence/rev2/theme-list/data.py').read())['THEMES']
new = [{'id': t['id'], 'file': None, 'label': t.get('label', t['id']), 'status': 'not-shipped'} for t in TL]
for t in new:
    if t['id'] in ids: problems.append('new theme %s is already a theme id' % t['id'])
FILE2ID = {t['file']: t['id'] for t in themes}
for t in themes:
    if t['id'] in FILE2ID and FILE2ID[t['id']] != t['id']: problems.append('theme id %s is also the FILE name of another theme' % t['id'])
# The August notes name a theme by its file name; the sweep notes sometimes by its id. Both are accepted.
NAME2ID = dict(FILE2ID); NAME2ID.update({t['id']: t['id'] for t in themes})
LISTED = set(NAME2ID.values()) | {t['id'] for t in new}
json.dump({'note': 'The theme ids a reader may use (P02 Item 6a). 289 shipped themes from ontology/concepts and the new themes Jesse agreed to (not-shipped: listed, never eligible until the theme ships). `file` is the file name without .yaml; the August tags name themes by FILE name, so join on `file`, not on `id`.',
           'themes': [{k: t[k] for k in ('id', 'file', 'label', 'status')} for t in themes] + new,
           'file_differs_from_id': {t['file']: t['id'] for t in themes if t['file'] != t['id']}},
          open(os.path.join(OUT, 'theme-ids.json'), 'w'), indent=1, ensure_ascii=False)

# Tag names that match no theme: a hand-written table says which listed theme, if any, a reader should also weigh.
ALIAS = {}
ap = os.path.join(HANDWRITTEN, 'tag-aliases.json')
if os.path.exists(ap):
    for tag, a in json.load(open(ap))['aliases'].items():
        for t in a.get('see_also', []):
            if t not in LISTED: problems.append('tag-aliases.json: %s points to %s, which is not a listed theme' % (tag, t))
        if tag in NAME2ID: problems.append('tag-aliases.json: %s is a theme name already' % tag)
        ALIAS[tag] = a
def see_also(tag): return list(ALIAS.get(tag, {}).get('see_also', []))

# ---------------------------------------------------------------- hand links
REF = re.compile(r'^(.+?) (\d+):(\d+)(?:[-–](?:(\d+):)?(\d+))?$')
hand = []
for t in themes:
    for a in t['anchors']:
        ref = a['ref'] if isinstance(a, dict) else a
        m = REF.match(ref.strip())
        if not m: problems.append('hand link not understood: %s in %s' % (ref, t['file'])); continue
        b, ch, v1 = m.group(1), int(m.group(2)), int(m.group(3)); ch2 = int(m.group(4) or ch); v2 = int(m.group(5) or v1)
        if (b, ch, v1) not in VERSES or (b, ch2, v2) not in VERSES: problems.append('hand link outside the text: %s in %s' % (ref, t['file'])); continue
        hand.append({'theme': t['id'], 'file': t['file'], 'ref': ref, 'book': b, 'chapter': ch, 'verseStart': v1, 'chapterEnd': ch2, 'verseEnd': v2})
dump('hand-links.jsonl', hand)

# ---------------------------------------------------------------- chapter sections of a document
ALIASES = {'Psalms': ['Psalms', 'Psalm'], 'Song of Solomon': ['Song of Solomon', 'Song of Songs']}
PARTS = r'existing tags|applied-tag deltas|deltas \(applied tags\)|anchor-extension candidates|anchor candidates|lexicon candidates|new-concept candidates|new concepts|decline-overturn|decline overturns|corpus-blocked|routing|routes? to|per-verse refinement|decisions record|ceiling|seam check'
LABEL = re.compile(r'^[\s#>*_\-]*(?:\(?[a-z0-9]{1,2}[.)]\s*)?\**\s*(%s)' % PARTS, re.I)
def chapters_of(path, book):
    """yield (chapter or None, lines). None is the text outside every chapter section.
    Inside a chapter a deeper heading stays when it names one of the fixed parts (deltas, anchor candidates...)
    or a range of that chapter; any other heading (a block summary, a correction, an audit) ends the section."""
    names = '|'.join(re.escape(n) for n in ALIASES.get(book, [book]))
    head = re.compile(r'^(#{1,4})\s+\**(?:%s)\s+(\d+)\b' % names)
    cur, buf = None, []
    for line in open(path, errors='ignore'):
        if line.startswith('#'):
            m = head.match(line); low = line.lower()
            if m and (book, int(m.group(2))) in LAST and 'block' not in low and 'summary' not in low and 'roll-up' not in low:
                if int(m.group(2)) != cur:
                    yield cur, buf
                    cur, buf = int(m.group(2)), []
                continue
            level = len(line) - len(line.lstrip('#'))
            if cur is not None and level >= 3 and (LABEL.match(line) or re.match(r'^#+\s+\**%d:\d' % cur, line)) and 'summary' not in low:
                buf.append(line); continue
            yield cur, buf
            cur, buf = None, [line]
            continue
        buf.append(line)
    yield cur, buf

# ---------------------------------------------------------------- August tags (they name themes by FILE name)
tags = []; none_chapters = []
def read_tags(path, book, source):
    n = 0
    for ch, buf in chapters_of(path, book):
        if ch is None: continue
        for line in buf:
            if line.startswith('**Tags:**'):
                n += 1; got = 0
                for part in re.split(r';\s*(?=`)', line[9:]):
                    m = re.match(r'\s*`([a-z0-9-]+)`', part)
                    if m:
                        got += 1
                        cites = re.findall(r'\((\d+:[^()]*?)\)', part)
                        tags.append({'book': book, 'chapter': ch, 'tag': m.group(1), 'theme': NAME2ID.get(m.group(1)), 'see_also': see_also(m.group(1)) if m.group(1) not in NAME2ID else [],
                                     'cites': cites[-1] if cites else None, 'reason': clip(part[m.end():].lstrip(' —–-')), 'source': source})
                if not got: none_chapters.append('%s %d' % (book, ch))
    return n
taglines = 0; taglines_all = 0
for path in sorted(glob.glob(H + '/bible-rollout/*.md')):
    s = os.path.basename(path)[:-3]
    if s not in BYSLUG: continue
    taglines_all += sum(1 for l in open(path, errors='ignore') if l.startswith('**Tags:**'))
    taglines += read_tags(path, BYSLUG[s], 'bible-rollout/%s.md' % s)
taglines_gen = read_tags(H + '/2026-08-22-genesis-pilot-summaries.md', 'Genesis', '2026-08-22-genesis-pilot-summaries.md')
dump('august-tags.jsonl', tags)

# ---------------------------------------------------------------- sweep ledgers
# The 66 ledgers were written by eight threads in several layouts (bullets, numbered lines, tables, several candidates
# on one line), so they are read by MEANING. Kinds: add, drop (a change to the chapter's tags), anchor (a passage
# proposed for a theme). Status says what the ledger said of it:
#   proposed          the sweep proposes it
#   routed            the sweep sent it to the corpus-blocked list (the text was not in the test corpus then; it is now)
#   declined          the sweep looked at it and did not propose it
#   already-anchored  the sweep notes the theme already hand-links it
ID_BT = r'`([a-z][a-z0-9]*(?:-[a-z0-9]+)*)`'
NUM = r'(?!0)\d+[a-c]?(?!\.\d)'
VTOK = r'\d+:' + NUM + r'(?:\s*[-–]\s*(?:\d+:)?' + NUM + r')?'
VLIST = VTOK + r'(?:\s*[,;]\s*(?:\d+:)?' + NUM + r'(?:\s*[-–]\s*(?:\d+:)?' + NUM + r')?)*'
BOOKPFX = r'(?:(?:[1-3]\s)?[A-Z][A-Za-z]+\.?(?:\sof\s[A-Z][a-z]+)?\s+)?'
REFC = r'(' + BOOKPFX + VLIST + r')'
P1 = re.compile(ID_BT + r'\*{0,2}\s*(?:\[[a-z -]+\]\s*)?\|\s*\*{0,2}' + REFC)                    # `id` | ref |
P2 = re.compile(ID_BT + r'\*{0,2}\s*[←→]\s*\*{0,2}' + REFC)                                      # `id` ← ref
P3 = re.compile(ID_BT + r'\*{0,2}\s*[—–]\s*\*{0,2}' + REFC)                                      # `id` — ref
P4 = re.compile(r'(' + VLIST + r')\s*→\s*' + ID_BT)                                               # ref → `id`
PB = re.compile(r'^[\s\-*|>]*([a-z][a-z0-9]*(?:-[a-z0-9]+)*)\s*(?:\[[a-z -]+\]\s*)?(\||[—–])\s*' + REFC)  # id | ref (no backticks)
VT = re.compile(VTOK)
def norm_ref(ref):
    ref = re.sub(r'^' + BOOKPFX, '', ref.strip()) if re.match(BOOKPFX + r'\d+:', ref.strip()) else ref.strip()
    return re.sub(r'\s*([,;])\s*', r'\1 ', re.sub(r'\s*[-–]\s*', '-', ref)).strip()
def first_chapter(ref):
    m = re.match(r'(\d+):', ref); return int(m.group(1)) if m else None
# a verse written after another book's name ("Jas 1:17" in the Nahum ledger) is not a verse of this chapter
ABBR = {'ps': 'psalms', 'pss': 'psalms', 'psa': 'psalms', 'jn': 'john', 'mk': 'mark', 'lk': 'luke', 'mt': 'matthew', 'ex': 'exodus', 'gn': 'genesis', 'dt': 'deuteronomy', 'jas': 'james',
        'phil': 'philippians', 'phlm': 'philemon', 'kgs': 'kings', 'chr': 'chronicles', 'chron': 'chronicles', 'cor': 'corinthians', 'thess': 'thessalonians', 'tim': 'timothy', 'pet': 'peter',
        'sam': 'samuel', 'song': 'song', 'cant': 'song', 'eccl': 'ecclesiastes', 'exod': 'exodus', 'ezek': 'ezekiel', 'judg': 'judges', 'josh': 'joshua', 'matt': 'matthew', 'rev': 'revelation',
        'heb': 'hebrews', 'rom': 'romans', 'gal': 'galatians', 'eph': 'ephesians', 'col': 'colossians', 'tit': 'titus', 'jer': 'jeremiah', 'isa': 'isaiah', 'deut': 'deuteronomy', 'gen': 'genesis',
        'lev': 'leviticus', 'num': 'numbers', 'neh': 'nehemiah', 'esth': 'esther', 'prov': 'proverbs', 'lam': 'lamentations', 'dan': 'daniel', 'hos': 'hosea', 'obad': 'obadiah', 'mic': 'micah',
        'nah': 'nahum', 'hab': 'habakkuk', 'zeph': 'zephaniah', 'hag': 'haggai', 'zech': 'zechariah', 'mal': 'malachi'}
BOOKWORDS = sorted({w.lower() for b in BOOKS for w in b.split() if w[0].isalpha() and w.lower() != 'of'})
CUR = {'book': None}
def other_book(text, pos):
    # True only when the word before the verse is plainly the name of a book other than the one being read
    m = re.search(r'([A-Z][A-Za-z]+)\.?\s+$', text[max(0, pos - 24):pos])
    if not m: return False
    w = m.group(1).lower()
    named = {ABBR[w]} if w in ABBR else {x for x in BOOKWORDS if len(w) >= 3 and x.startswith(w)}
    if not named: return False
    cur = {x.lower() for x in (CUR['book'] or '').split() if x[0].isalpha()}
    return not (named & cur)
def in_chapter(text, ch, cap=6):
    out = []
    for m in VT.finditer(text):
        if other_book(text, m.start()): continue
        r = norm_ref(m.group(0))
        if first_chapter(r) == ch and r not in out: out.append(r)
    return ', '.join(out[:cap]) or None
SPLIT = re.compile(r'(?=\*\*(?:Already|Checked|Deliberately|Not proposed|NOT proposed)[^*]*\*\*)')
NONE_HEAD = re.compile(r'^[\s\-*|>(\d.]*\**\s*(none\b|no\s|n/a|honest-and-empty\s*\**\s*[—–-]\s*none)', re.I)
ALREADY = re.compile(r'already an? (?:engine |pack )?anchor\b|already anchored|already the pack|already in the pack|no new proposals|no (?:candidate|extension) needed', re.I)
DECLINED = re.compile(r'NOT proposed|not proposed|no action|considered and declined|deliberately NOT|NOT extended|not extended|none new|not urged|NOT routed|not routed')
WEIGHT = re.compile(r'\bw\s*=?\s*0?\.\d|\bweight\s*(?:of\s*)?0?\.\d|proposed weight|\|\s*(?:low|medium|medium-high|high)\b|\|\s*0?\.\d{1,2}\s*(?:\||$|—|–)')
QUOTED = re.compile(r'"[^"]{0,400}"|“[^”]{0,400}”')
ROUTE = re.compile(r'\b(ROUTED|ROUTE|ROUTES)\b|\b[Rr]outed to (?:the )?(?:backlog|roster|corpus|row)|\b[Rr]outes? to (?:the )?(?:corpus-blocked|roster|backlog)|\b[Rr]oster row \d+|\b[Rr]outed, not duplicated')
ROUTE_NEG = re.compile(r'NOT routed|not routed|NOT added|not added|withheld|deliberately NOT(?! proposed)|NOT tagged')
def status_of(item, head, default):
    """What the ledger said of one candidate. Words inside a Scripture quotation are not the ledger's verdict.
    A label before the candidate ("Already anchored — no new proposals:") decides. Otherwise a candidate that carries
    a proposed weight IS a proposal, whatever else its reason mentions (another passage the pack already anchors, a
    display tag not applied); only words saying this passage needs nothing make it already-anchored or declined."""
    h = QUOTED.sub('""', head)
    if ALREADY.search(h): return 'already-anchored'
    if DECLINED.search(h): return 'declined'
    own = QUOTED.sub('""', item)[:260]
    if WEIGHT.search(QUOTED.sub('""', item)): return default
    if ALREADY.search(own): return 'already-anchored'
    if DECLINED.search(own): return 'declined'
    return default
ADDRX = re.compile(r'(?:^\s*(?:\d+\.\s*)?|[.;|:·]\s+|[;|:·])[\-*>\s]*\**\s*(ADD|DROP)\b\**\s*(?:\([^)]{0,260}\))?[\s*:|—–\-]{0,8}(?:`([a-z][a-z0-9-]*)`|([a-z][a-z0-9]*(?:-[a-z0-9]+)*))')
TABRX = re.compile(r'\|\s*(add|drop)\s*\|\s*`([a-z0-9-]+)`', re.I)
NOT_AN_ID = {'honest-and-empty', 'proposed-id', 're-proposed', 'none', 'id'}
ROW2ID = {}
for l in open(H + '/bible-rollout/engine-pack-backlog.md', errors='ignore'):
    m = re.match(r'^\|\s*(\d+)\s*\|\s*`?([a-z][a-z0-9]*(?:-[a-z0-9]+)*)`?\s*\|', l)
    if m: ROW2ID.setdefault(int(m.group(1)), set()).add(m.group(2))
ROW2ID = {k: next(iter(v)) for k, v in ROW2ID.items() if len(v) == 1}
sweep = []; newc = []; unread = []; corrections = []; per_book = collections.defaultdict(collections.Counter)
def row(book, ch, kind, status, tag, ref, text, src, **more):
    sweep.append({'book': book, 'chapter': ch, 'kind': kind, 'status': status, 'tag': tag, 'theme': NAME2ID.get(tag),
                  'see_also': see_also(tag) if tag not in NAME2ID else [], 'ref': ref, 'text': clip(text), 'source': src, **{k: v for k, v in more.items() if v}})
def add_rows(book, ch, line, src, note=None):
    n = 0
    for m in ADDRX.finditer(line):
        tag = m.group(2) or m.group(3)
        if not m.group(2) and tag not in NAME2ID and '-' not in tag: continue
        if tag in NOT_AN_ID: continue
        rest = re.split(r';\s*\**(?:KEEP|ADD|DROP)\b|\.\s+(?:ADD|DROP)\b', line[m.end():])[0]
        own = re.split(ID_BT, rest)[0] if len(re.split(ID_BT, rest)[0]) > 20 else rest     # the ADD's own sentence, not the next theme's
        row(book, ch, m.group(1).lower(), 'proposed', tag, in_chapter(own, ch), rest, src); n += 1
        if note is not None: note.append('%s %d %s %s' % (book, ch, m.group(1), tag))
    for m in TABRX.finditer(line):
        rest = line[m.end():]
        row(book, ch, m.group(1).lower(), 'proposed', m.group(2), in_chapter(rest, ch), rest, src); n += 1
    # an ADD the sweep wrote down and did not apply ("CONTINGENT ADD (not applied): `x`")
    for m in re.finditer(r'\b(?:CONTINGENT|CONDITIONAL)\s+ADD\b[^`]{0,40}' + ID_BT, line):
        row(book, ch, 'add', 'declined', m.group(1), in_chapter(line[m.end():], ch), line[m.start():], src); n += 1
    return n
def route_rows(book, ch, line, src, force=None):
    """a statement that the sweep sent something to the corpus-blocked list: theme from the roster row when one is named.
    A line that routes several things is cut at ';' so each theme keeps the verses of its own clause."""
    n = 0
    clauses = [c for c in re.split(r';\s+', line) if ROUTE.search(c) or re.search(r'\brow\s+\d+', c)] if len(re.findall(r'\brow\s+\d+', line)) > 1 else [line]
    for clause in clauses or [line]:
        m = ROUTE.search(clause) or re.search(r'\brow\s+\d+', clause)
        tags = []
        for r in re.findall(r'\brow\s+(\d+)', clause):
            if int(r) in ROW2ID and ROW2ID[int(r)] not in tags: tags.append(ROW2ID[int(r)])
        if not tags:
            after = [x for x in re.findall(ID_BT, clause[m.end():m.end() + 160]) if x not in NOT_AN_ID]
            before = [x for x in re.findall(ID_BT, clause[:m.start()]) if x not in NOT_AN_ID]
            pick = [x for x in after if x in NAME2ID or x in ALIAS] or [x for x in before[::-1] if x in NAME2ID or x in ALIAS] or after or before[::-1]
            if pick: tags = [pick[0]]
        # "NOT added" after the routing words is about the chapter's display tag or about another theme: the routing stands
        q = QUOTED.sub('""', clause); mq = ROUTE.search(q)
        status = force or ('declined' if re.search(r'NOT routed|not routed', q) or ROUTE_NEG.search(q[:mq.start()] if mq else q) else 'routed')
        ref = in_chapter(clause, ch, cap=8) or in_chapter(line, ch, cap=8)
        for t in tags:
            row(book, ch, 'anchor', status, t, ref, clause[max(0, m.start() - 60):], src, from_routing=True); n += 1
    return n
def shaped(seg):
    """candidates written in one of the fixed layouts: [(position, tag, ref)]"""
    found = []
    for rx in (P1, P2, P3):
        for mm in rx.finditer(seg): found.append((mm.start(), mm.group(1), mm.group(2)))
    for mm in P4.finditer(seg): found.append((mm.start(), mm.group(2), mm.group(1)))
    mm = PB.match(seg)
    if mm and (mm.group(1) in NAME2ID or (mm.group(2) == '|' and '-' in mm.group(1))) and mm.group(1) not in NOT_AN_ID: found.append((mm.start(), mm.group(1), mm.group(3)))
    found = [f for f in found if f[1] not in NOT_AN_ID]
    found.sort(); seen = set()
    return [f for f in found if not (f[0] in seen or seen.add(f[0]))]
for path in sorted(glob.glob(H + '/bible-rollout/sweep/*.md')):
    s = os.path.basename(path)[:-3]
    if s not in BYSLUG: problems.append('sweep file with no book: ' + s); continue
    book = BYSLUG[s]; src = 'bible-rollout/sweep/%s.md' % s; CUR['book'] = book
    names = '|'.join(re.escape(n) for n in ALIASES.get(book, [book]))
    CORR1 = re.compile(r'(?:%s)\s+(\d+):\s*\**\s*(ADD|DROP)\b\**\s+`?([a-z][a-z0-9]*(?:-[a-z0-9]+)*)`?' % names)
    CORR2 = re.compile(r'\b(ADD|DROP)\b\**\s*[—–-]\s*(?:%s)\s+(\d+):\s*\**`?([a-z][a-z0-9]*(?:-[a-z0-9]+)*)`?' % names)
    for ch, buf in chapters_of(path, book):
        if ch is None:
            # corrections written after the chapter sections: "Exodus 9: ADD sovereignty-of-god", "ADD — Numbers 5: `confession-of-sin`",
            # or a heading that names the chapter and then "Disposition: ADD `x`"
            ctx = None
            for line in buf:
                mc = re.search(r'(?:%s)\s+(\d+)\b' % names, line)
                if mc and (book, int(mc.group(1))) in LAST and (line.startswith('#') or line.lstrip().startswith(('**', '- **'))): ctx = int(mc.group(1))
                hit = False
                for m in CORR1.finditer(line):
                    c = int(m.group(1)); hit = True
                    if (book, c) in LAST: row(book, c, m.group(2).lower(), 'proposed', m.group(3), in_chapter(line[m.end():m.end() + 400], c), line[m.end():], src + ' (correction)')
                for m in CORR2.finditer(line):
                    c = int(m.group(2)); hit = True
                    if (book, c) in LAST: row(book, c, m.group(1).lower(), 'proposed', m.group(3), in_chapter(line[m.end():m.end() + 400], c), line[m.end():], src + ' (correction)')
                if ctx and not hit: add_rows(book, ctx, line, src + ' (correction)', corrections)
            continue
        block = None; blocked_then = False
        for line in buf:
            add_rows(book, ch, line, src)
            # ---- which part of the chapter's entry is this
            m = LABEL.match(line); text = line; one_line = False; full = line
            if m:
                name = m.group(1).lower()
                block = 'anchor' if 'anchor' in name else 'newconcept' if 'new' in name else 'routing' if name.startswith(('routing', 'route', 'corpus-blocked')) else None
                blocked_then = block == 'anchor' and 'corpus-blocked' in line.lower()
                text = line[m.end():]
                colon = text.find(':')
                if 0 <= colon < 70 and not VT.search(text[:colon]): text = text[colon + 1:]
                text = re.sub(r'^\s*\([^)]*\)', '', text).lstrip(' :*—–-')
                one_line = block == 'routing' and not line.startswith('#')
            if not text.strip(): continue
            is_none = bool(NONE_HEAD.match(text))
            if block == 'routing' and m: text_for_route = full
            else: text_for_route = text
            is_route = bool(ROUTE.search(text_for_route))
            # a line of an anchor part that is written as a candidate stays a candidate, even if it also names a roster row
            if block == 'anchor' and not is_none and shaped(text): is_route = False
            # in a new-concept part only a line that BEGINS with the routing word is a routing; the rest propose a theme
            PROPOSAL = re.match(r'[\s\-*|>]*\**\s*(?:[Pp]roposed[- ]id:?\s*\**\s*)?(?:`([a-z][a-z0-9]*(?:-[a-z0-9]+)*)`|([a-z][a-z0-9]*(?:-[a-z0-9]+)+)(?=\**\s*(?:\||—|–|\(|:)))', text)
            if not PROPOSAL and block == 'newconcept':
                PROPOSAL = re.match(r'\s*[-*]\s+\**()([a-z][a-z0-9]{3,})\**\s*\|\s', text)
                if PROPOSAL and PROPOSAL.group(2) in NOT_AN_ID | {'none', 'nothing', 'candidate', 'candidates'}: PROPOSAL = None
            if PROPOSAL and (PROPOSAL.group(1) or PROPOSAL.group(2)) in NOT_AN_ID:
                PROPOSAL = re.match(r'[\s\-*|>]*\**\s*(?:proposed-id|re-proposed)\s*\**:?\s*`([a-z][a-z0-9]*(?:-[a-z0-9]+)*)`()', text)
            # in a new-concept part a line that begins with an id proposes a theme, even if it goes on to name a roster row
            if block == 'newconcept' and PROPOSAL and not re.match(r'[\s\-*|>(]*\**\s*(ROUTED|ROUTE|Routed|routed)\b', text): is_route = False
            if is_route or block == 'routing':
                # "None. (ROUTED to row 32: ...)" is a routing; "none for this chapter (checked: `x`, roster row 9)" is a no
                if is_route: n = route_rows(book, ch, text_for_route, src, 'declined' if is_none and not re.search(r'ROUTED|\bROUTE\b|[Rr]outed to|→\s*(?:the\s+)?(?:corpus-blocked\s+)?roster row|[Rr]outings?:', text) else None)
                else:
                    ids_ = [x for x in re.findall(ID_BT, text) if x in NAME2ID or x in ALIAS]
                    n = 0
                    for t in ids_[:1]:
                        row(book, ch, 'anchor', 'declined' if ROUTE_NEG.search(text) else 'routed', t, in_chapter(text, ch, cap=4), text, src); n += 1
                if one_line: block = None
                if n or block != 'anchor': continue
            if one_line: block = None
            if block == 'newconcept':
                hd = text.lstrip(' -*|>')
                if is_none or not PROPOSAL: continue
                if re.search(r'NOT re-proposed|not re-proposed|no action\b|NOT proposed|not proposed|live engine concepts?', QUOTED.sub('""', hd[:260])): continue
                pid = PROPOSAL.group(1) or PROPOSAL.group(2)
                newc.append({'book': book, 'chapter': ch, 'proposed_id': pid, 'theme': NAME2ID.get(pid), 'see_also': see_also(pid) if pid not in NAME2ID else [],
                             'ref': in_chapter(text, ch), 'text': clip(hd), 'source': src})
                continue
            if block != 'anchor' or is_none: continue
            # ---- passages proposed for a theme
            for seg in SPLIT.split(text):
                if not seg.strip(): continue
                found = shaped(seg)      # (position, tag, ref)
                first_id = re.search(ID_BT, seg)
                head = seg[:min([f[0] for f in found] + ([first_id.start()] if first_id else []) + [90])]
                if not found:
                    # no fixed layout: the first theme named, with the chapter's verses named in the item
                    bt = [x for x in re.findall(ID_BT, seg) if x not in NOT_AN_ID]
                    known = [x for x in bt if x in NAME2ID] or bt
                    ref = in_chapter(seg, ch, cap=4)
                    if not known:
                        mb = re.match(r'[\s\-*|>]*([a-z][a-z0-9]*(?:-[a-z0-9]+)*)\s*\|', seg)
                        if mb and mb.group(1) in NAME2ID: known = [mb.group(1)]
                    if known and ref: found = [(0, known[0], ref)]
                    elif VT.search(seg): unread.append('%s %d [no theme found]: %s' % (book, ch, clip(seg, 130)))
                for i, (pos, tag, ref) in enumerate(found):
                    end = found[i + 1][0] if i + 1 < len(found) else len(seg)
                    item = seg[pos:end]; ref = norm_ref(ref); section = None; filed = ch
                    if first_chapter(ref) != ch:
                        alt = in_chapter(item, ch, cap=4)
                        if alt: ref = alt
                        elif (book, first_chapter(ref)) in LAST: filed, section = first_chapter(ref), ch      # filed where the verse is
                        else:
                            unread.append('%s %d [verse of another chapter]: `%s` %s' % (book, ch, tag, ref)); continue
                    row(book, filed, 'anchor', status_of(item, head if i == 0 else '', 'proposed'), tag, ref, item, src, ledger_section=section, corpus_blocked_then=blocked_then)
seen = set(); uniq = []
for x in sweep:
    k = (x['book'], x['chapter'], x['kind'], x['tag']) if x['kind'] in ('add', 'drop') else (x['book'], x['chapter'], x['kind'], x['tag'], x['ref'], x['status'])
    if k not in seen: seen.add(k); uniq.append(x)
sweep_repeats = len(sweep) - len(uniq); sweep = uniq
merged = {}; keep = []
for x in sweep:
    if x.pop('from_routing', False):
        k = (x['book'], x['chapter'], x['tag'], x['status'])
        if k in merged:
            have_ = [r for r in (merged[k]['ref'] or '').split(', ') if r]
            for r in (x['ref'] or '').split(', '):
                if r and r not in have_: have_.append(r)
            merged[k]['ref'] = ', '.join(have_[:8]) or None
            continue
        merged[k] = x
    keep.append(x)
sweep = keep
withref = {(x['book'], x['chapter'], x['tag']) for x in sweep if x['kind'] == 'anchor' and x['ref']}
sweep = [x for x in sweep if not (x['kind'] == 'anchor' and x['status'] in ('routed', 'declined') and not x['ref'] and (x['book'], x['chapter'], x['tag']) in withref)]
for x in sweep: per_book[slug(x['book'])][x['kind'] + '/' + x['status']] += 1
dump('sweep-candidates.jsonl', sweep)
dump('sweep-new-concepts.jsonl', newc)
open(os.path.join(OUT, 'extracts', 'sweep-lines-not-read.txt'), 'w').write(
    'Items in a candidates part of a sweep ledger that name a verse and gave no candidate, with the reason. Kept so the loss is seen.\n' + '\n'.join(unread) + '\n')

# ---------------------------------------------------------------- Torrey: heading plus verse
# This text prints the doxology of Romans at 14:24-26 where Torrey's Bible has it at 16:25-27.
REMAP = {('Romans', 16, 25): ('Romans', 14, 24), ('Romans', 16, 26): ('Romans', 14, 25), ('Romans', 16, 27): ('Romans', 14, 26)}
T = json.load(open(R + '/docs/research/torrey-topical/torrey-miller-topics.json'))
torrey = []; outside = []; remapped = 0; absent = 0
for t in T:
    for p in t['points']:
        for r in p['refs']:
            b, c, v1, v2 = r['book'], r['chapter'], r['verseStart'], r['verseEnd']; was = None
            if (b, c, v1) in REMAP and (b, c, v2) in REMAP:
                was = '%s %d:%d-%d' % (b, c, v1, v2); (b, c, v1), (_, _, v2) = REMAP[(b, c, v1)], REMAP[(b, c, v2)]; remapped += 1
            if (b, c) not in LAST or v1 > LAST[(b, c)]:
                outside.append('%s %d:%d' % (b, c, v1)); continue
            e = {'heading': t.get('torreyTopic') or t.get('millerHeading'), 'point': p.get('text', ''), 'book': b, 'chapter': c, 'verseStart': v1, 'verseEnd': v2}
            if was: e['torrey_printed'] = was
            if not any((b, c, v) in VERSES for v in range(v1, v2 + 1)): e['not_in_this_text'] = True; absent += 1
            torrey.append(e)
dump('torrey-refs.jsonl', torrey)

# ---------------------------------------------------------------- counts
unk = collections.Counter(t['tag'] for t in tags if t['theme'] is None)
kinds = collections.Counter(x['kind'] + '/' + x['status'] for x in sweep)
counts = {'chapters': len(LAST), 'themes_shipped': len(themes), 'themes_not_shipped': len(new), 'files_whose_id_differs': sum(1 for t in themes if t['file'] != t['id']),
          'hand_links': len(hand), 'chapters_with_a_hand_link': len(set((h['book'], h['chapter']) for h in hand)),
          'august_tag_lines_book_documents': taglines_all, 'august_tag_lines_inside_a_chapter': taglines, 'august_chapters_whose_tag_line_says_none': none_chapters,
          'august_tag_lines_genesis_pilot': taglines_gen, 'august_tags': len(tags), 'august_tags_genesis_pilot': sum(1 for t in tags if t['source'].startswith('2026')),
          'august_tag_names': len(set(t['tag'] for t in tags)), 'august_tags_matching_no_theme': sum(unk.values()), 'august_tag_names_matching_no_theme': dict(unk.most_common()),
          'august_tags_matching_no_theme_with_a_see_also': sum(1 for t in tags if t['theme'] is None and t['see_also']),
          'august_tags_on_files_whose_id_differs': sum(1 for t in tags if t['theme'] and t['tag'] != t['theme']), 'chapters_with_an_august_tag': len(set((t['book'], t['chapter']) for t in tags)),
          'sweep_rows': len(sweep), 'sweep_repeats_dropped': sweep_repeats, 'sweep_by_kind_and_status': dict(sorted(kinds.items())),
          'sweep_rows_matching_no_theme': sum(1 for x in sweep if x['theme'] is None), 'sweep_lines_not_read': len(unread), 'sweep_new_concepts': len(newc), 'sweep_adds_read_from_corrections_by_context': corrections, 'sweep_rows_filed_under_another_chapter_than_the_ledger_section': sum(1 for x in sweep if x.get('ledger_section')), 'sweep_proposed_rows_under_a_corpus_blocked_heading': sum(1 for x in sweep if x.get('corpus_blocked_then')),
          'sweep_by_book': {b: dict(sorted(c.items())) for b, c in sorted(per_book.items())},
          'torrey_headings': len(T), 'torrey_references': len(torrey), 'torrey_references_moved_to_romans_14': remapped, 'torrey_references_outside_the_text': outside,
          'torrey_references_to_a_verse_this_text_omits': absent}
json.dump(counts, open(os.path.join(OUT, 'extracts', 'COUNTS.json'), 'w'), indent=1, ensure_ascii=False, sort_keys=True)
for k, v in counts.items():
    if k != 'sweep_by_book' and not isinstance(v, list) and k != 'august_tag_names_matching_no_theme': print(k, v)
print('Problems:', len(problems))
for p in problems[:30]: print('  ', p)
sys.exit(1 if problems else 0)
