#!/usr/bin/env python3
"""Checks ontology/reading-list/speakers.yaml (P02 Item 5's speaker list; Item 6a).

    python3 check_speakers.py <repo> [--links]

  K1  every range parses, lies in one book, and every verse of it is in the text
  K2  the speaker is one of the fixed speakers or a name in lower case with hyphens, and no other name for the
      adversary or an unclean spirit ("serpent", "a-demon"): K3 goes by the name, so a second name would step round it
  K3  scripture_treats_words_as is affirmed, corrected, doubtful or not-judged; the adversary, an unclean spirit
      and an opponent are corrected or doubtful, never affirmed and never not-judged (that class is at most
      direct with no exception needed); god and christ are never anything but affirmed, and neither is
      prophet-or-apostle-teaching: name the speaker of words that are not
  K4  `by` is given: for affirmed and corrected it names at least one verse, and every verse it names is in the
      text; for doubtful and not-judged it is a sentence saying why the text passes no verdict. A corrected row is
      not corrected only by its own verses, unless pins.py says that verse carries the correction itself
  K5  the quote stands in the range's own text (World English Bible)
  K6  no two rows overlap (a verse has one row)
  K7  where a corrected row is answered in its own chapter (ANY verse its `by` names there), the answer is itself
      in a row marked affirmed, or the row says why not (`no_answer_row`). Without the answer row a sound record
      that quotes only the answer has no honest route
  K8  a row carries only the fields range, speaker, scripture_treats_words_as, by, quote, note, no_answer_row
  K9  every verse of pins.NOT_AFFIRMED stands in a row with the treatment written there, whatever the speaker is
      called; every row, affirmed or not, is written there (so a new one is pinned when it is added), and every affirmed verse of pins.AFFIRMED
      still stands in an affirmed row; and the ranges
      of the adversary, an unclean spirit, God and Christ carry that speaker and no other (pins.SPOKEN_BY)

Reports (for a person to read):
  the rows by class and by book;
  with --links, Item 5 "Done when" 5: every existing hand link whose range takes in a verse of a row that is not
  affirmed (these go to Jesse as questions, not changes).
"""
import collections, copy, json, os, re, sys
sys.dont_write_bytecode = True   # python -I leaves this folder off the path; no __pycache__ in the repository
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import duplicate_key_problems, load_yaml, open, plant as common_plant
import pins

repo = sys.argv[1]
L = os.path.join(repo, 'ontology', 'reading-list')
FIXED = ['narrator', 'god', 'christ', 'angel', 'prophet-or-apostle-teaching', 'faithful-person', 'opponent', 'adversary']
TREATS = ['affirmed', 'corrected', 'doubtful', 'not-judged']
KEYS = {'range', 'speaker', 'scripture_treats_words_as', 'by', 'quote', 'note', 'no_answer_row'}

verses = json.load(open(os.path.join(repo, 'pipeline', 'fixtures', 'web-subset.json')))['verses']
BOOKS, TEXT, ORDER = [], {}, {}
for i, v in enumerate(verses):
    if v['book_name'] not in BOOKS: BOOKS.append(v['book_name'])
    TEXT[(v['book_name'], v['chapter'], v['verse'])] = v['text']; ORDER[(v['book_name'], v['chapter'], v['verse'])] = i
REF = re.compile(r'^(.+?) (\d+):(\d+)(?:-(?:(\d+):)?(\d+))?$')
INLINE = re.compile(r'((?:[123] )?[A-Z][a-z]+(?: of [A-Z][a-z]+)?) (\d+):(\d+)(?:-(?:(\d+):)?(\d+))?')

def span(b, c1, v1, c2, v2):
    """the verses from b c1:v1 to b c2:v2 in text order, or a string saying what is wrong"""
    a, z = (b, c1, v1), (b, c2, v2)
    if b not in BOOKS: return f'"{b}" is not a book of the text'
    if a not in ORDER: return f'{b} {c1}:{v1} is not in the text'
    if z not in ORDER: return f'{b} {c2}:{v2} is not in the text'
    if ORDER[z] < ORDER[a]: return 'ends before it begins'
    return [(verses[i]['book_name'], verses[i]['chapter'], verses[i]['verse']) for i in range(ORDER[a], ORDER[z] + 1)]

def parse(ref):
    m = REF.match(str(ref))
    if not m: return 'cannot be read as Book C:V, C:V-V or C:V-C:V'
    b, c1, v1 = m.group(1), int(m.group(2)), int(m.group(3))
    c2 = int(m.group(4)) if m.group(4) else c1; v2 = int(m.group(5)) if m.group(5) else v1
    return span(b, c1, v1, c2, v2)

def norm(s):
    s = s.lower().replace('\u2019', "'").replace('\u2018', "'").replace('\u201c', '"').replace('\u201d', '"')
    return re.sub(r'\s+', ' ', s).strip()

def check(doc):
    P = []
    rows = doc.get('speakers') if isinstance(doc, dict) else None
    if not isinstance(rows, list) or not rows: return ['K1 the file has no list of speakers'], []
    owner, parsed = {}, []
    for n, r in enumerate(rows):
        tag = f'row {n + 1} ({r.get("range")})'
        for k in r:
            if k not in KEYS: P.append(f'K8 {tag}: unknown field {k!r}')
        vs = parse(r.get('range'))
        if isinstance(vs, str): P.append(f'K1 {tag}: {vs}'); parsed.append(None); continue
        parsed.append(vs)
        sp, tr = r.get('speaker'), r.get('scripture_treats_words_as')
        if not isinstance(sp, str) or not (sp in FIXED or re.fullmatch(r'[a-z]+(-[a-z]+)*', sp)): P.append(f'K2 {tag}: the speaker {sp!r} is not a fixed speaker or a lower-case name')
        elif sp != 'unclean-spirit' and re.search(pins.HIDDEN_ADVERSARY, sp): P.append(f'K2 {tag}: {sp!r} is another name for the adversary or an unclean spirit; use `adversary` or `unclean-spirit`')
        if sp == 'narrator': P.append(f'K2 {tag}: the narrator needs no row')
        if tr not in TREATS: P.append(f'K3 {tag}: does not say how the text treats these words ({", ".join(TREATS)})')
        if sp in ('adversary', 'unclean-spirit', 'opponent') and tr in ('affirmed', 'not-judged'): P.append(f'K3 {tag}: the words of {sp} are never {tr}')
        if sp == 'prophet-or-apostle-teaching' and tr != 'affirmed': P.append(f'K3 {tag}: words that are not affirmed are not a prophet\'s or apostle\'s teaching; name the speaker')
        if sp in ('god', 'christ') and tr != 'affirmed': P.append(f'K3 {tag}: the words of {sp} are affirmed')
        by = r.get('by')
        if not isinstance(by, str) or not by.strip(): P.append(f'K4 {tag}: no `by`')
        elif tr in ('affirmed', 'corrected'):
            refs = [parse(m.group(0)) for m in INLINE.finditer(by)]
            if not refs: P.append(f'K4 {tag}: `by` names no verse')
            for m, got in zip(INLINE.finditer(by), refs):
                if isinstance(got, str): P.append(f'K4 {tag}: `by` names {m.group(0)}: {got}')
            if tr == 'corrected' and refs and all(not isinstance(g, str) and set(g) <= set(vs) for g in refs) and r.get('range') not in pins.CORRECTED_BY_ITS_OWN_VERSE:
                P.append(f'K4 {tag}: `by` names only the row\'s own verses, and pins.py does not say they carry the correction')
        elif len(by.split()) < 6: P.append(f'K4 {tag}: a row that is doubtful or not judged says why in a sentence')
        q = r.get('quote')
        if not isinstance(q, str) or len(q.split()) < 2: P.append(f'K5 {tag}: no quote')
        elif norm(q) not in norm(' '.join(TEXT[v] for v in vs)): P.append(f'K5 {tag}: the quote does not stand in the range: {q!r}')
        for v in vs:
            if v in owner: P.append(f'K6 {tag}: {v[0]} {v[1]}:{v[2]} is also in row {owner[v] + 1}')
            else: owner[v] = n
    for n, r in enumerate(rows):
        vs = parsed[n]
        if not vs or r.get('scripture_treats_words_as') != 'corrected' or not isinstance(r.get('by'), str): continue
        if isinstance(r.get('no_answer_row'), str) and len(r['no_answer_row'].split()) >= 4: continue
        for m in INLINE.finditer(r['by']):
            got = parse(m.group(0))
            if isinstance(got, str): continue
            first = got[0]
            same_chapter = first[0] == vs[0][0] and first[1] in {v[1] for v in vs}
            if not same_chapter or first in vs: continue
            if not (first in owner and rows[owner[first]].get('scripture_treats_words_as') == 'affirmed'):
                P.append(f'K7 row {n + 1} ({r["range"]}): the answer at {first[0]} {first[1]}:{first[2]} is not a row marked affirmed, and the row does not say why')
    # K4 again, now that every row is known: words the text does not affirm cannot correct or affirm other words
    for n, r in enumerate(rows):
        if not parsed[n] or r.get('scripture_treats_words_as') not in ('affirmed', 'corrected') or not isinstance(r.get('by'), str): continue
        for m in INLINE.finditer(r['by']):
            got = parse(m.group(0))
            for v in ([] if isinstance(got, str) else got):
                if v in owner and owner[v] != n and rows[owner[v]].get('scripture_treats_words_as') != 'affirmed':
                    P.append(f'K4 row {n + 1} ({r["range"]}): `by` rests on {v[0]} {v[1]}:{v[2]}, itself in a row marked {rows[owner[v]].get("scripture_treats_words_as")}'); break
    owned = {v for ref in pins.AFFIRMED for v in parse(ref)}
    for n, r in enumerate(rows):
        if parsed[n] and r.get('scripture_treats_words_as') == 'affirmed' and any(v not in owned for v in parsed[n]):
            P.append(f'K9 row {n + 1} ({r["range"]}): is affirmed and is not written in pins.py')
    for ref in pins.AFFIRMED:
        for v in parse(ref):
            if v not in owner or rows[owner[v]].get('scripture_treats_words_as') != 'affirmed':
                P.append(f'K9 {v[0]} {v[1]}:{v[2]} must be in a row marked affirmed (pins.py, {ref})'); break
    voice = {v: who for who, refs in pins.SPOKEN_BY.items() for ref in refs for v in parse(ref)}
    for n, r in enumerate(rows):
        for v in parsed[n] or []:
            want = voice.get(v)
            if want != r.get('speaker') and (want or r.get('speaker') in pins.SPOKEN_BY):
                P.append(f'K9 row {n + 1} ({r["range"]}): {v[0]} {v[1]}:{v[2]} is given to {r.get("speaker")!r}; pins.py says ' + (repr(want) if want else 'none of its four speakers speaks there')); break
    pinned = {}
    for treat, refs in pins.NOT_AFFIRMED.items():
        for ref in refs:
            for v in parse(ref):
                pinned[v] = treat
                have = rows[owner[v]].get('scripture_treats_words_as') if v in owner else None
                if have != treat: P.append(f'K9 {v[0]} {v[1]}:{v[2]} must be in a row marked {treat} (pins.py, {ref}); it is ' + (f'marked {have}' if have else 'in no row'))
    for n, r in enumerate(rows):
        if parsed[n] and r.get('scripture_treats_words_as') in TREATS[1:] and any(v not in pinned for v in parsed[n]):
            P.append(f'K9 row {n + 1} ({r["range"]}): is {r["scripture_treats_words_as"]} and is not written in pins.py')
    return P, parsed

if __name__ == '__main__':
    doc = load_yaml(os.path.join(L, 'speakers.yaml'))
    problems, parsed = check(doc)

    def row(d, rng): return next(r for r in d['speakers'] if r['range'] == rng)
    FAULTS = {
        'a verse that is not in the text': (lambda d: row(d, 'Job 8:1-22').__setitem__('range', 'Job 8:1-23'), 'K1 row'),
        'a range across two books': (lambda d: row(d, 'Job 8:1-22').__setitem__('range', 'Job 8:1-Psalms 1:1'), 'K1 row'),
        'a speaker in capitals': (lambda d: row(d, 'Job 8:1-22').__setitem__('speaker', 'Bildad'), 'K2 row'),
        'a row that does not say how the words are treated': (lambda d: row(d, 'Job 8:1-22').pop('scripture_treats_words_as'), 'K3 row'),
        'the adversary affirmed': (lambda d: row(d, 'Matthew 4:6').__setitem__('scripture_treats_words_as', 'affirmed'), 'the words of adversary are never affirmed'),
        'an unclean spirit affirmed': (lambda d: row(d, 'Mark 1:24').__setitem__('scripture_treats_words_as', 'affirmed'), 'the words of unclean-spirit are never affirmed'),
        'an unclean spirit put in the class that needs no exception': (lambda d: row(d, 'Mark 1:24').__setitem__('scripture_treats_words_as', 'not-judged'), 'the words of unclean-spirit are never not-judged'),
        'an opponent put in the class that needs no exception': (lambda d: row(d, 'John 10:33').__setitem__('scripture_treats_words_as', 'not-judged'), 'the words of opponent are never not-judged'),
        'Christ corrected': (lambda d: row(d, 'Matthew 4:4').__setitem__('scripture_treats_words_as', 'corrected'), 'the words of christ are affirmed'),
        'a corrected row with no verse that corrects it': (lambda d: row(d, 'Job 8:1-22').__setitem__('by', 'God says so at the end'), '`by` names no verse'),
        'a `by` verse that is not in the text': (lambda d: row(d, 'Job 8:1-22').__setitem__('by', 'Job 42:70'), 'K4 row'),
        'a doubtful row with no reason': (lambda d: row(d, 'Acts 5:35-39').__setitem__('by', 'unclear'), 'says why in a sentence'),
        'a not-judged row with no reason': (lambda d: row(d, 'Job 33:1-33').__setitem__('by', 'unclear'), 'says why in a sentence'),
        'a quote that is not in the range': (lambda d: row(d, 'Job 8:1-22').__setitem__('quote', 'who ever perished, being innocent'), 'K5 row'),
        'two rows on one verse': (lambda d: d['speakers'].append({'range': 'Job 8:5-6', 'speaker': 'bildad', 'scripture_treats_words_as': 'corrected', 'by': 'Job 42:7', 'quote': 'seek God diligently'}), 'K6 row'),
        'an answer in the chapter that is not a row': (lambda d: d['speakers'].remove(row(d, 'Matthew 4:7')), 'K7 row'),
        'an answer row that is not affirmed': (lambda d: row(d, 'Isaiah 49:15-16').update(speaker='zion', scripture_treats_words_as='not-judged', by='the text passes no verdict on these words at all'), 'K7 row'),
        'a field the checker does not know': (lambda d: row(d, 'Job 8:1-22').__setitem__('grade', 'supporting'), 'K8 row'),
        'the serpent affirmed under his own name': (lambda d: row(d, 'Genesis 3:1').update(speaker='serpent', scripture_treats_words_as='affirmed'), "K2 row 1 (Genesis 3:1): 'serpent' is another name"),
        'an unclean spirit affirmed under a name nobody listed': (lambda d: row(d, 'Matthew 8:29').update(speaker='the-two-men', scripture_treats_words_as='affirmed', by='Matthew 8:32'), 'K9 Matthew 8:29 must be in a row marked doubtful'),
        'a false prophet affirmed': (lambda d: row(d, 'Jeremiah 28:2-4').__setitem__('scripture_treats_words_as', 'affirmed'), 'K9 Jeremiah 28:2 must be in a row marked corrected'),
        'the row of the serpent left out': (lambda d: d['speakers'].remove(row(d, 'Genesis 3:1')), 'K9 Genesis 3:1 must be in a row marked corrected (pins.py, Genesis 3:1); it is in no row'),
        'a friend of Job narrowed by one verse': (lambda d: row(d, 'Job 4:1-21').__setitem__('range', 'Job 4:2-21'), 'K9 Job 4:1 must be in a row'),
        'a new row that is not affirmed and is not pinned': (lambda d: d['speakers'].append({'range': 'Ruth 1:20', 'speaker': 'naomi', 'scripture_treats_words_as': 'doubtful', 'by': 'the text records her grief and passes no verdict', 'quote': 'Call me Mara'}), 'is doubtful and is not written in pins.py'),
        'a row corrected by its own verse': (lambda d: row(d, 'Job 8:1-22').__setitem__('by', 'Job 8:3'), "`by` names only the row's own verses"),
        'an answer hidden behind another chapter\'s verse': (lambda d: (row(d, 'Genesis 4:9').__setitem__('by', 'Genesis 9:5; Genesis 4:10'), d['speakers'].remove(row(d, 'Genesis 4:10-12'))), 'K7 row'),
        'a new affirmed row that is not pinned': (lambda d: d['speakers'].append({'range': 'John 8:48', 'speaker': 'the-jews', 'scripture_treats_words_as': 'affirmed', 'by': 'John 8:48', 'quote': 'and have a demon'}), 'is affirmed and is not written in pins.py'),
        'the verdict on the friends of Job left out': (lambda d: d['speakers'].remove(row(d, 'Job 42:7-8')), 'K9 Job 42:7 must be in a row marked affirmed'),
        'a false prophet called a prophet': (lambda d: row(d, 'Jeremiah 28:2-4').__setitem__('speaker', 'prophet-or-apostle-teaching'), 'words that are not affirmed are not a prophet'),
        'the serpent named eve': (lambda d: row(d, 'Genesis 3:1').__setitem__('speaker', 'eve'), "K9 row 1 (Genesis 3:1): Genesis 3:1 is given to 'eve'; pins.py says 'adversary'"),
        'a psalm of the faithful given to Christ': (lambda d: row(d, 'Psalms 22:1-7').__setitem__('speaker', 'christ'), "is given to 'christ'; pins.py says none"),
        'a friend of Job corrected by another friend': (lambda d: row(d, 'Job 4:1-21').__setitem__('by', 'Job 8:3'), '`by` rests on Job 8:3, itself in a row marked corrected'),
        'the narrator as a row': (lambda d: row(d, 'Job 8:1-22').__setitem__('speaker', 'narrator'), 'the narrator needs no row'),
    }
    refused = 0
    for what, (plant, want) in FAULTS.items():
        d = copy.deepcopy(doc)
        if not common_plant(problems, what, plant, d): continue
        if any(want in g for g in check(d)[0]): refused += 1
        else: problems.append(f'self-test: the planted fault "{what}" was not refused')
    problems += duplicate_key_problems(load_yaml, os.path.join(L, 'speakers.yaml'))

    rows = doc['speakers']
    by_class = collections.Counter(r['scripture_treats_words_as'] for r in rows)
    verses_by_class = collections.Counter()
    for r, vs in zip(rows, parsed):
        if vs: verses_by_class[r['scripture_treats_words_as']] += len(vs)
    print('rows by class:', dict(by_class), '| verses by class:', dict(verses_by_class))
    print('speakers:', ' '.join(f'{k}({n})' for k, n in sorted(collections.Counter(r['speaker'] for r in rows).items())))
    if '--links' in sys.argv:
        flagged = {}
        for r, vs in zip(rows, parsed):
            if vs and r['scripture_treats_words_as'] != 'affirmed':  # corrected, doubtful and not-judged alike
                for v in vs: flagged[v] = r
        hits = collections.defaultdict(list)
        for line in open(os.path.join(L, 'extracts', 'hand-links.jsonl')):
            h = json.loads(line)
            got = span(h['book'], h['chapter'], h['verseStart'], h['chapterEnd'], h['verseEnd'])
            if isinstance(got, str): continue
            touched = sorted({(flagged[v]['range'], flagged[v]['speaker'], flagged[v]['scripture_treats_words_as']) for v in got if v in flagged})
            if touched:
                ref = f"{h['book']} {h['chapter']}:{h['verseStart']}" + ('' if (h['chapter'], h['verseStart']) == (h['chapterEnd'], h['verseEnd']) else f"-{'' if h['chapter'] == h['chapterEnd'] else str(h['chapterEnd']) + ':'}{h['verseEnd']}")
                hits[ref].append((h['theme'], touched))
        print(f'existing hand links that take in a verse of a row that is not affirmed: {sum(len(v) for v in hits.values())} links on {len(hits)} ranges')
        for ref, items in hits.items():
            for theme, touched in items:
                print(f'  {ref} under {theme}: ' + '; '.join(f'{sp} at {rng} ({tr})' for rng, sp, tr in touched))
    for p in problems: print('PROBLEM', p)
    print(f'{len(rows)} rows; faults refused {refused} of {len(FAULTS)}; Problems: {len(problems)}')
    sys.exit(1 if problems else 0)
