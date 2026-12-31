#!/usr/bin/env python3
"""Checks the reading-list extracts against their SOURCES and the chapter shortlists against the extracts.

  python3 -I plans/P02-verse-connections/build/6a/check_shortlists.py <repo>

Exit 1 on any problem. What it checks, and by what means (a check that reads a source does so with code of its own,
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
  B. extracts -> shortlists, both ways, with content (reason, verdict, verses, wording), and 1,189 chapters.
  C. every theme on a shortlist is a listed theme; every see_also is a listed theme.
"""
import sys, os, re, json, glob, collections, yaml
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
    d = yaml.safe_load(open(f)); n = len(d.get('anchors') or [])
    if per[os.path.basename(f)[:-5]] != n: bad('A1 %s has %d hand links, the extract %d' % (os.path.basename(f), n, per[os.path.basename(f)[:-5]]))
# ---- A2
per = collections.Counter(t['source'] for t in tags)
docs = [(p, 'bible-rollout/' + os.path.basename(p)) for p in glob.glob(H + '/bible-rollout/*.md') if os.path.basename(p)[:-3] in BYSLUG]
docs.append((H + '/2026-08-22-genesis-pilot-summaries.md', '2026-08-22-genesis-pilot-summaries.md'))
for p, src in docs:
    n = sum(len(re.findall(r'(?:^\*\*Tags:\*\*\s*|;\s*)`[a-z0-9-]+`', l)) for l in open(p, errors='ignore') if l.startswith('**Tags:**'))
    if n != per[src]: bad('A2 %s has %d tags on its Tags lines, the extract %d' % (src, n, per[src]))
if len(docs) != 66: bad('A2 %d tag documents found, not 66' % len(docs))
# ---- A3
have = collections.defaultdict(set)
for x in sweep: have[(x['book'], x['tag'])].add(x['chapter'])
census = 0; exempt = 0
for p in sorted(glob.glob(H + '/bible-rollout/sweep/*.md')):
    b = BYSLUG.get(os.path.basename(p)[:-3])
    if not b: bad('A3 ledger with no book: ' + p); continue
    for i, l in enumerate(open(p, errors='ignore'), 1):
        if re.match(r'\s*(?:\d+\.|[-*])?\s*(?:\*\*)?(?:Lexicon|New-concept|Existing tags)', l): continue
        for m in re.finditer(r'`([a-z][a-z0-9-]*)`\*{0,2}\s*(?:\[[a-z -]+\]\s*)?\|\s*\*{0,2}(?:(?:[1-3]\s)?[A-Z][A-Za-z.]+(?:\sof\s[A-Z][a-z]+)?\s+)?(\d+):\d', l):
            ch = int(m.group(2))
            if (b, ch) not in CHAPTERS: continue
            census += 1
            if ch in have[(b, m.group(1))]: continue
            if re.match(r'[\s\-*|>(\d.]*(?:Anchor-extension candidates:)?\s*\**\s*(None\b|No\s)', l) and not re.search(r'corpus-blocked|ROUTED|roster row', l): exempt += 1; continue
            bad('A3 %s:%d `%s` | %s:… is in the ledger and not in the extract' % (os.path.basename(p), i, m.group(1), ch))
        m = re.match(r'\s*[-*]\s+([a-z][a-z0-9]*(?:-[a-z0-9]+)*)\s*(?:\[[a-z -]+\]\s*)?\|\s*(?:(?:[1-3]\s)?[A-Z][A-Za-z.]+(?:\sof\s[A-Z][a-z]+)?\s+)?(\d+):\d', l)
        if m and (m.group(1) in files or m.group(1) in ids) and (b, int(m.group(2))) in CHAPTERS:
            census += 1
            if int(m.group(2)) not in have[(b, m.group(1))]: bad('A3 %s:%d %s | %s:… is in the ledger and not in the extract' % (os.path.basename(p), i, m.group(1), m.group(2)))
# ---- A4
OWN = {'Torah': (76, 'Genesis Exodus Leviticus Numbers Deuteronomy'.split()), 'History': (55, ['Joshua', 'Judges', 'Ruth', '1 Samuel', '2 Samuel', '1 Kings', '2 Kings', '1 Chronicles', '2 Chronicles', 'Ezra', 'Nehemiah', 'Esther']),
       'Wisdom': (37, ['Job', 'Psalms', 'Proverbs', 'Ecclesiastes', 'Song of Solomon']), 'Major prophets': (41, ['Isaiah', 'Jeremiah', 'Lamentations', 'Ezekiel', 'Daniel']),
       'Minor prophets': (38, 'Hosea Joel Amos Obadiah Jonah Micah Nahum Habakkuk Zephaniah Haggai Zechariah Malachi'.split()), 'Gospels and Acts': (69, ['Matthew', 'Mark', 'Luke', 'John', 'Acts']),
       'Pauline': (46, ['Romans', '1 Corinthians', '2 Corinthians', 'Galatians', 'Ephesians', 'Philippians', 'Colossians', '1 Thessalonians', '2 Thessalonians', '1 Timothy', '2 Timothy', 'Titus', 'Philemon']),
       'Hebrews to Revelation': (38, ['Hebrews', 'James', '1 Peter', '2 Peter', '1 John', '2 John', '3 John', 'Jude', 'Revelation'])}
adds = collections.Counter(x['book'] for x in sweep if x['kind'] == 'add'); addline = []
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
chapters = 0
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
        for r in ch['torrey']: got[('torrey', b, c, r['heading'], r['point'], r['verseStart'], r['verseEnd'], r.get('torrey_printed'), r.get('not_in_this_text'))] += 1
if chapters != 1189: bad('B %d chapters have a shortlist, not 1,189' % chapters)
for k in want:
    if want[k] != got[k]: bad('B in the extracts %d time(s), in the shortlists %d: %s' % (want[k], got[k], str(k)[:200]))
for k in got:
    if k not in want: bad('B in a shortlist with no extract line behind it: %s' % str(k)[:200])
by = collections.Counter(k[0] for k in got.elements())
print('A3 census: %d "`id` | verse" pairs in the ledgers, %d on lines the ledger marks as no proposal' % (census, exempt))
print('A4 ADDs, extract/sweep own total:', '; '.join(addline))
print('B chapters', chapters, 'lines by source', dict(by))
print('Problems:', len(problems))
for x in problems[:25]: print('  ', x)
sys.exit(1 if problems else 0)
