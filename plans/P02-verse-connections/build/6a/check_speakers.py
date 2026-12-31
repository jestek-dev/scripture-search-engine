#!/usr/bin/env python3
"""Checks ontology/reading-list/speakers.yaml (P02 Item 5's speaker list; Item 6a).

    python3 check_speakers.py <repo> [--links]

  K1  every range parses, lies in one book, and every verse of it is in the text
  K2  the speaker is one of the fixed speakers or a name in lower case with hyphens
  K3  scripture_treats_words_as is affirmed, corrected, doubtful or not-judged; the adversary, an unclean spirit
      and an opponent are corrected or doubtful, never affirmed and never not-judged (that class is at most
      direct with no exception needed); god and christ are never anything but affirmed
  K4  `by` is given: for affirmed and corrected it names at least one verse, and every verse it names is in the
      text; for doubtful and not-judged it is a sentence saying why the text passes no verdict
  K5  the quote stands in the range's own text (World English Bible)
  K6  no two rows overlap (a verse has one row)
  K7  where a corrected row is answered in its own chapter (its `by` names a verse of that chapter), the answer
      is itself a row marked affirmed, or the row says why not (`no_answer_row`). Without the answer row a sound
      record that quotes only the answer has no honest route
  K8  a row carries only the fields range, speaker, scripture_treats_words_as, by, quote, note, no_answer_row

Reports (for a person to read):
  the rows by class and by book;
  with --links, Item 5 "Done when" 5: every existing hand link whose range takes in a verse of a row that is not
  affirmed (these go to Jesse as questions, not changes).
"""
import collections, copy, json, os, re, sys
import yaml

repo = sys.argv[1]
L = os.path.join(repo, 'ontology', 'reading-list')
FIXED = ['narrator', 'god', 'christ', 'prophet-or-apostle-teaching', 'faithful-person', 'opponent', 'adversary']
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
        if sp == 'narrator': P.append(f'K2 {tag}: the narrator needs no row')
        if tr not in TREATS: P.append(f'K3 {tag}: does not say how the text treats these words ({", ".join(TREATS)})')
        if sp in ('adversary', 'unclean-spirit', 'opponent') and tr in ('affirmed', 'not-judged'): P.append(f'K3 {tag}: the words of {sp} are never {tr}')
        if sp in ('god', 'christ') and tr != 'affirmed': P.append(f'K3 {tag}: the words of {sp} are affirmed')
        by = r.get('by')
        if not isinstance(by, str) or not by.strip(): P.append(f'K4 {tag}: no `by`')
        elif tr in ('affirmed', 'corrected'):
            refs = [parse(m.group(0)) for m in INLINE.finditer(by)]
            if not refs: P.append(f'K4 {tag}: `by` names no verse')
            for m, got in zip(INLINE.finditer(by), refs):
                if isinstance(got, str): P.append(f'K4 {tag}: `by` names {m.group(0)}: {got}')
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
        m = INLINE.search(r['by'])
        got = parse(m.group(0)) if m else None
        if not got or isinstance(got, str): continue
        first = got[0]
        same_chapter = first[0] == vs[0][0] and first[1] in {v[1] for v in vs}
        if not same_chapter or first in vs: continue
        answered = first in owner and rows[owner[first]].get('scripture_treats_words_as') == 'affirmed'
        if not answered and not (isinstance(r.get('no_answer_row'), str) and len(r['no_answer_row'].split()) >= 4):
            P.append(f'K7 row {n + 1} ({r["range"]}): the answer at {first[0]} {first[1]}:{first[2]} is not a row marked affirmed, and the row does not say why')
    return P, parsed

if __name__ == '__main__':
    doc = yaml.safe_load(open(os.path.join(L, 'speakers.yaml')))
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
        'the narrator as a row': (lambda d: row(d, 'Job 8:1-22').__setitem__('speaker', 'narrator'), 'the narrator needs no row'),
    }
    refused = 0
    for what, (plant, want) in FAULTS.items():
        d = copy.deepcopy(doc); plant(d)
        if any(want in g for g in check(d)[0]): refused += 1
        else: problems.append(f'self-test: the planted fault "{what}" was not refused')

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
