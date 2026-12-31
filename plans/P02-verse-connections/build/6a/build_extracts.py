#!/usr/bin/env python3
"""P02 Item 6a, parts 1 and 2: the theme list (ids, file names) and the extracts a chapter shortlist is built from.

  python3 -I plans/P02-verse-connections/build/6a/build_extracts.py <repo>

Reads only files in the repository. Writes, under ontology/reading-list/:
  theme-ids.json                 every theme a reader may use: id, file name, label, shipped or not-shipped
  extracts/hand-links.jsonl      every hand-chosen passage of every theme file
  extracts/august-tags.jsonl     every chapter tag of the August rollout (66 book documents and the Genesis pilot)
  extracts/sweep-candidates.jsonl  every ADD and every anchor candidate of the August sweep ledgers
  extracts/torrey-refs.jsonl     every Torrey reference, as heading plus verse
  extracts/COUNTS.json           the counts, so a change in a source is seen
Nothing here is read by the engine build (it reads ontology/concepts and ontology/aliases only).
"""
import sys, os, re, json, glob, sqlite3, collections, ast
import yaml
R = sys.argv[1]
OUT = os.path.join(R, 'ontology', 'reading-list')
H = os.path.join(R, 'project-handoff', 'project-files', 'research')
db = sqlite3.connect('file:%s/pipeline/output/fixture.db?mode=ro' % R, uri=True)
BOOKS = [b for (b,) in db.execute('select name from books order by id')]
LAST = {(b, ch): n for b, ch, n in db.execute('select b.name, v.chapter, max(v.verse) from verses v join books b on b.id=v.book_id where v.translation_id=1 group by 1,2')}
CHAPTERS = sorted(LAST, key=lambda k: (BOOKS.index(k[0]), k[1]))
def slug(b): return b.lower().replace(' ', '-')
BYSLUG = {slug(b): b for b in BOOKS}
BYSLUG.update({'psalm': 'Psalms', 'song-of-songs': 'Song of Solomon', 'song-of-solomon': 'Song of Solomon'})
problems = []
def dump(name, rows):
    with open(os.path.join(OUT, 'extracts', name), 'w') as f:
        for r in rows: f.write(json.dumps(r, ensure_ascii=False, sort_keys=True) + '\n')

# ---- part 1: themes
themes = []
for f in sorted(glob.glob(R + '/ontology/concepts/*.yaml')):
    d = yaml.safe_load(open(f)); fn = os.path.basename(f)[:-5]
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
# the August notes name a theme by its file name; the sweep notes sometimes by its id. Both are accepted.
NAME2ID = dict(FILE2ID); NAME2ID.update({t['id']: t['id'] for t in themes})
json.dump({'note': 'The theme ids a reader may use (P02 Item 6a). 289 shipped themes from ontology/concepts and the new themes Jesse agreed to (not-shipped: listed, never eligible until the theme ships). `file` is the file name without .yaml; the August tags name themes by FILE name, so join on `file`, not on `id`.',
           'themes': [{k: t[k] for k in ('id', 'file', 'label', 'status')} for t in themes] + new,
           'file_differs_from_id': {t['file']: t['id'] for t in themes if t['file'] != t['id']}},
          open(os.path.join(OUT, 'theme-ids.json'), 'w'), indent=1, ensure_ascii=False)

# ---- hand links
REF = re.compile(r'^(.+?) (\d+):(\d+)(?:[-–](?:(\d+):)?(\d+))?$')
hand = []
for t in themes:
    for a in t['anchors']:
        ref = a['ref'] if isinstance(a, dict) else a
        m = REF.match(ref.strip())
        if not m: problems.append('hand link not understood: %s in %s' % (ref, t['file'])); continue
        b, ch, v1 = m.group(1), int(m.group(2)), int(m.group(3)); ch2 = int(m.group(4) or ch); v2 = int(m.group(5) or v1)
        if (b, ch) not in LAST or (b, ch2) not in LAST: problems.append('hand link outside the text: %s in %s' % (ref, t['file'])); continue
        hand.append({'theme': t['id'], 'file': t['file'], 'ref': ref, 'book': b, 'chapter': ch, 'verseStart': v1, 'chapterEnd': ch2, 'verseEnd': v2})
dump('hand-links.jsonl', hand)

# ---- August tags (they name themes by FILE name)
ALIASES = {'Psalms': ['Psalms', 'Psalm'], 'Song of Solomon': ['Song of Solomon', 'Song of Songs']}
def chapters_of(path, book):
    """yield (chapter, lines) for each '## <Book> N' section. A deeper heading stays inside its chapter;
    a heading of level 1 or 2 that names no chapter of this book ends the section."""
    names = '|'.join(re.escape(n) for n in ALIASES.get(book, [book]))
    head = re.compile(r'^(#{1,4})\s+\**(?:%s)\s+(\d+)\b' % names)
    cur, buf = None, []
    for line in open(path, errors='ignore'):
        if line.startswith('#'):
            m = head.match(line)
            if m and (book, int(m.group(2))) in LAST:
                if int(m.group(2)) != cur:
                    if cur is not None: yield cur, buf
                    cur, buf = int(m.group(2)), []
                continue
            if len(line) - len(line.lstrip('#')) <= 2:
                if cur is not None: yield cur, buf
                cur, buf = None, []
                continue
        if cur is not None: buf.append(line)
    if cur is not None: yield cur, buf
tags = []; none_chapters = []
def read_tags(path, book, source):
    n = 0
    for ch, buf in chapters_of(path, book):
        for line in buf:
            if line.startswith('**Tags:**'):
                n += 1; got = 0
                for part in re.split(r';\s*(?=`)', line[9:]):
                    m = re.match(r'\s*`([a-z0-9-]+)`', part)
                    if m:
                        got += 1
                        cites = re.findall(r'\((\d+:[^()]*?)\)', part)
                        tags.append({'book': book, 'chapter': ch, 'tag': m.group(1), 'theme': NAME2ID.get(m.group(1)), 'cites': cites[-1] if cites else None, 'source': source})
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

# ---- sweep ledgers: every ADD and every anchor candidate. The 66 ledgers were written by eight threads in
# several layouts (bullets, numbered lines, tables, one line with ';'), so this reads by MEANING: inside a
# chapter, a part labelled as anchor candidates is cut into items, and an item is a candidate when it names
# a theme-like id and a verse.
LABEL = re.compile(r'^[\s#>*_\-]*(?:\(?[a-z0-9]{1,2}[.)]\s*)?\**\s*(existing tags|applied-tag deltas|anchor-extension candidates|anchor candidates|lexicon candidates|new-concept candidates|decline-overturn|corpus-blocked|routes? to|per-verse refinement)', re.I)
IDTOK = re.compile(r'`([a-z][a-z0-9]*(?:-[a-z0-9]+)*)`|(?:^|[\s|*])([a-z][a-z0-9]*(?:-[a-z0-9]+)+)(?=[\s|*:←—–\[]|$)')
VREF = re.compile(r'(\d+:\d+[a-c]?(?:\s*[-–]\s*(?:\d+:)?\d+[a-c]?)?)')
unread = []; sweep = []; sweep_files = collections.Counter(); anchor_lines_with_verse = collections.Counter()
def items_of(text):
    text = text.strip()
    if not text: return []
    if text.startswith('|'): return [text]
    return [x for x in re.split(r';\s+(?=`)', text)]
for path in sorted(glob.glob(H + '/bible-rollout/sweep/*.md')):
    s = os.path.basename(path)[:-3]
    if s not in BYSLUG: problems.append('sweep file with no book: ' + s); continue
    book = BYSLUG[s]; src = 'bible-rollout/sweep/%s.md' % s
    for ch, buf in chapters_of(path, book):
        block = None
        for line in buf:
            for m in re.finditer(r'(?:\bADD\b[\s*:|—–-]{0,8}|\|\s*add\s*\|\s*)(`?)([a-z][a-z0-9-]*)`?', line):
                if not (m.group(1) or m.group(2) in NAME2ID): continue
                sweep.append({'book': book, 'chapter': ch, 'kind': 'add', 'tag': m.group(2), 'theme': NAME2ID.get(m.group(2)), 'ref': None, 'source': src}); sweep_files[(s, 'add')] += 1
            m = LABEL.match(line)
            text = line
            if m:
                block = 'anchor' if 'anchor' in m.group(1).lower() else None
                text = line[m.end():].lstrip(' :*')
            if block != 'anchor': continue
            if VREF.search(text): anchor_lines_with_verse[s] += 1
            for item in items_of(text):
                head = item.lstrip(' -*|>').lstrip()
                if re.match(r'(none|no\b|n/a)', head, re.I): continue
                routed = bool(re.search(r'corpus-blocked|routed', item, re.I))
                v = VREF.search(item)
                if not v: continue
                ok = lambda L: [i for i in L if i in NAME2ID or '`%s`' % i in item]
                ids = ok([a or b for a, b in IDTOK.findall(item[:v.start()])]) or ok([a or b for a, b in IDTOK.findall(item)])[:1]
                first = re.match(r'[a-z][a-z0-9-]*', head)
                if first and first.group(0) in NAME2ID: ids = [first.group(0)]
                if not ids: unread.append('%s %d: %s' % (book, ch, item.strip()[:110]))
                if not ids: continue
                tag = ids[0]
                sweep.append({'book': book, 'chapter': ch, 'kind': 'anchor-routed' if routed else 'anchor', 'tag': tag, 'theme': NAME2ID.get(tag), 'ref': v.group(1).replace('–', '-').replace(' ', ''), 'source': src}); sweep_files[(s, 'anchor')] += 1
seen = set(); uniq = []
for x in sweep:
    k = (x['book'], x['chapter'], x['kind'], x['tag'], x['ref'])
    if k not in seen: seen.add(k); uniq.append(x)
sweep_repeats = len(sweep) - len(uniq); sweep = uniq
dump('sweep-candidates.jsonl', sweep)
open(os.path.join(OUT, 'extracts', 'sweep-lines-not-read.txt'), 'w').write('Lines inside an anchor-candidates part of a sweep ledger that name a verse but no theme the reader of this file could find. Kept so the loss is seen.\n' + '\n'.join(unread) + '\n')

# ---- Torrey: heading plus verse
T = json.load(open(R + '/docs/research/torrey-topical/torrey-miller-topics.json'))
torrey = []; outside = 0
for t in T:
    for p in t['points']:
        for r in p['refs']:
            if (r['book'], r['chapter']) not in LAST or r['verseStart'] > LAST[(r['book'], r['chapter'])]: outside += 1; continue
            torrey.append({'heading': t.get('torreyTopic') or t.get('millerHeading'), 'point': p.get('text', ''), 'book': r['book'], 'chapter': r['chapter'], 'verseStart': r['verseStart'], 'verseEnd': r['verseEnd']})
dump('torrey-refs.jsonl', torrey)

unk = collections.Counter(t['tag'] for t in tags if t['theme'] is None)
past = [t for t in tags if t['theme'] and t['tag'] != t['theme']]
counts = {'chapters': len(CHAPTERS), 'themes_shipped': len(themes), 'themes_not_shipped': len(new), 'files_whose_id_differs': sum(1 for t in themes if t['file'] != t['id']),
          'hand_links': len(hand), 'chapters_with_a_hand_link': len(set((h['book'], h['chapter']) for h in hand)),
          'august_tag_lines_book_documents': taglines_all, 'august_tag_lines_inside_a_chapter': taglines, 'august_chapters_whose_tag_line_says_none': none_chapters, 'august_tag_lines_genesis_pilot': taglines_gen, 'august_tags': len(tags), 'august_tags_genesis_pilot': sum(1 for t in tags if t['source'].startswith('2026')), 
          'august_tag_names': len(set(t['tag'] for t in tags)), 'august_tags_matching_no_theme_file': sum(unk.values()), 'august_tag_names_matching_no_theme_file': dict(unk.most_common()),
          'august_tags_on_files_whose_id_differs': len(past), 'chapters_with_an_august_tag': len(set((t['book'], t['chapter']) for t in tags)),
          'sweep_candidates': len(sweep), 'sweep_repeats_dropped': sweep_repeats, 'sweep_adds': sum(1 for x in sweep if x['kind'] == 'add'), 'sweep_anchor_candidates': sum(1 for x in sweep if x['kind'] == 'anchor'), 'sweep_anchor_candidates_routed_to_the_corpus_list': sum(1 for x in sweep if x['kind'] == 'anchor-routed'), 'sweep_books_with_an_add': sum(1 for b in BYSLUG if sweep_files[(b, 'add')]), 'sweep_books_with_an_anchor_candidate': sum(1 for b in BYSLUG if sweep_files[(b, 'anchor')]), 'sweep_by_book': {b: [sweep_files[(b, 'add')], sweep_files[(b, 'anchor')], anchor_lines_with_verse[b]] for b in sorted(set(k[0] for k in sweep_files) | set(anchor_lines_with_verse))},
          'sweep_anchor_lines_not_read': len(unread), 'sweep_candidates_matching_no_theme_file': sum(1 for x in sweep if x['theme'] is None),
          'torrey_headings': len(T), 'torrey_references': len(torrey), 'torrey_references_outside_the_text': outside}
json.dump(counts, open(os.path.join(OUT, 'extracts', 'COUNTS.json'), 'w'), indent=1, ensure_ascii=False, sort_keys=True)
for k, v in counts.items():
    if not isinstance(v, (dict, list)): print(k, v)
print('tag names matching no theme file:', len(unk), dict(unk.most_common(6)))
print('Problems:', len(problems))
for p in problems[:30]: print('  ', p)
