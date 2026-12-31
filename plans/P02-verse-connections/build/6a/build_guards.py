#!/usr/bin/env python3
"""guards.yaml (P02 Item 5 "Guards" and Item 6a): a passage and the searches it must not answer.

    python3 build_guards.py <repo>            write ontology/reading-list/guards.yaml
    python3 build_guards.py <repo> --check    verify the committed file is what the sources give, and attack the checks
    python3 build_guards.py <repo> --report   print what a reviewer should read (families, counts, what widened)

Nothing is written from memory. The sources, in the plan's order (DESIGN.md Item 5):
  1. every exclusion already in a golden fixture, each with its own kind and window (evidence/rev2/existing-guards.py);
  2. the plan's guard table (DESIGN.md Item 5, transcribed in evidence/rev2/guard-families.json);
  3. the bars Jesse approved with the crisis pages (crisis-rows, crisis-rows-2, crisis-rows-3, later-set/changes.json);
  4. ontology/reading-list/guards-by-hand.yaml (names, the bars of fixed pages, and the bars added in Part 6b).

HOW A BAR REACHES A SEARCH. Searches stand in groups. A group CARRIES families. A bar belongs to one or more families
and applies to every search of every group that carries one of them. A group carries
  - the families its own record names (a candidate group's `guards`, a fixed page's `guards`);
  - every family an approved addition names it for (so an addition binds exactly the groups it names, as approved);
  - for a search joined to an approved page: what the groups of that page's searches carry.
One choice here goes past what each batch checked for itself (W1): a bar approved for a family applies to every group
that carries the family, not only to the groups named when it was approved. The earlier batches named only groups
on whose pages the passage stood that day. --report lists every (bar, group) pair this adds.

A SINGLE WORD WITH ITS OWN PAGE is not under a family's bars: by Jesse's rule a single word shows the word's verses,
and the page says by name which verses it keeps off. Those searches are listed under `word_pages`.

The checks:
  G1  every passage parses, lies in one book, and both ends are verses of the text; every hand-written passage
      carries words that stand in it
  G2  the imported section is the import script's output, row for row (135 exclusions, 65 passages, 51 fixtures;
      windows 108 at ten, 2 at three, 14 lead-only, 11 first-three)
  G3  the table section holds the passages DESIGN.md's own table prints, family by family
  G4  every approved addition is present with all its passages, its family has a name, every group it names exists
  G5  no approved page shows a passage barred for a search it answers (a lead-only bar: not within its window),
      apart from the exceptions written on the page; an exception that excuses nothing is a fault
  G6  every search is plain lower case and non-empty; every family is carried by a group; every group carries a family
  G7  a fixture the table names exists, and its searches are read from the fixture
  G8  no ACTIVE golden fixture expects, for a guarded search, a passage that is barred for it (a guard may not
      contradict a result Jesse's fixtures require); where a lead-only bar and a fixture meet, it is reported
  G9  a bar is must-not-appear within 25, or must-not-lead within 1 or 3, as the loader requires; and every bar that
      may appear is written in pins.py with its window: a bar cannot be softened, or invented soft, in one file
"""
import copy, json, os, re, subprocess, sys, tempfile, collections
import yaml
sys.dont_write_bytecode = True   # python -I leaves this folder off the path; no __pycache__ in the repository
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import duplicate_key_problems, load_yaml, open, plant as common_plant
import pins

repo = sys.argv[1]
L = os.path.join(repo, 'ontology', 'reading-list')
R = os.path.join(repo, 'plans', 'P02-verse-connections', 'evidence', 'rev2')
OUT = os.path.join(L, 'guards.yaml')
web = json.load(open(os.path.join(repo, 'pipeline', 'fixtures', 'web-subset.json')))['verses']
TEXT = {(v['book_name'], v['chapter'], v['verse']): v['text'] for v in web}
BOOKS = []
for v in web:
    if v['book_name'] not in BOOKS: BOOKS.append(v['book_name'])
ALIAS = {'Psalm': 'Psalms', 'Song of Songs': 'Song of Solomon'}


BY_BOOK = collections.defaultdict(list)
for _k in TEXT: BY_BOOK[_k[0]].append(_k)
_PARSED = {}


def parse(ref):
    """-> (canonical ref, [verse keys]) or an error string"""
    if ref not in _PARSED: _PARSED[ref] = _parse(ref)
    return _PARSED[ref]


def _parse(ref):
    m = re.fullmatch(r'(.+?) (\d+):(\d+)(?:-(?:(\d+):)?(\d+))?', str(ref))
    if not m: return 'does not parse'
    b = ALIAS.get(m.group(1), m.group(1)); c1, v1 = int(m.group(2)), int(m.group(3))
    c2 = int(m.group(4) or c1); v2 = int(m.group(5) or v1)
    if b not in BOOKS: return f'no book named {b!r} in the text'
    if (c2, v2) < (c1, v1): return 'ends before it begins'
    if (b, c1, v1) not in TEXT: return f'{b} {c1}:{v1} is not a verse of the text'
    if (b, c2, v2) not in TEXT: return f'{b} {c2}:{v2} is not a verse of the text'
    keys = sorted(k for k in BY_BOOK[b] if (c1, v1) <= (k[1], k[2]) <= (c2, v2))
    tail = '' if (c1, v1) == (c2, v2) else (f'-{v2}' if c1 == c2 else f'-{c2}:{v2}')
    return (f'{b} {c1}:{v1}{tail}', keys)


_COVER = {}


def cover(ref):
    if ref not in _COVER:
        p = parse(ref)
        _COVER[ref] = frozenset(p[1]) if not isinstance(p, str) else frozenset()
    return _COVER[ref]


def J(*p): return json.load(open(os.path.join(R, *p)))


def design_table():
    """the passages DESIGN.md's guard table prints in its second column, by row label"""
    rows, on = [], False
    for line in open(os.path.join(repo, 'plans', 'P02-verse-connections', 'DESIGN.md')):
        if line.startswith('| Family | Barred passages'): on = True; continue
        if on and line.startswith('|---'): continue
        if on and not line.startswith('|'): break
        if not on: continue
        cells = [c.strip() for c in line.strip().strip('|').split('|')]
        label, cell = re.sub(r'\s*\(\*\*new family\*\*\)', '', cells[0]), cells[1]
        cell = re.sub(r'\([^)]*\)', '', cell)   # "(second today)" and the like
        refs, book = [], None
        for m in re.finditer(r'(?:((?:[1-3] )?[A-Z][a-z]+) )?(\d+:\d+(?:-\d+)?)', cell):
            if m.group(1): book = m.group(1)
            refs.append(f'{book} {m.group(2)}')
        rows.append((label, refs))
    return rows


def sources():
    S = {}
    S['hand'] = load_yaml(os.path.join(L, 'guards-by-hand.yaml'))
    S['table'] = J('guard-families.json')['families']
    S['design'] = design_table()
    S['candidates'] = {b: J(b, 'candidates.json')['groups'] for b in ('crisis-rows', 'crisis-rows-2', 'crisis-rows-3')}
    S['batches'] = {'crisis-rows': J('crisis-rows', 'pages-amended.json'), 'crisis-rows-2': J('crisis-rows-2', 'pages-amended.json'),
                    'crisis-rows-3': J('crisis-rows-3', 'pages.json')}
    S['later'] = J('later-set', 'changes.json')
    S['theme'] = J('theme-list', 'theme-pages.json')
    S['words'] = J('later-set', 'word-pages.json')
    with tempfile.TemporaryDirectory() as d:
        tmp = os.path.join(d, 'guards-import.json')
        subprocess.run([sys.executable, '-I', os.path.join(R, 'existing-guards.py'), repo, tmp], check=True, stderr=subprocess.DEVNULL)
        with open(tmp) as f: S['import'] = json.load(f)
    S['golden'] = {n[:-5]: json.load(open(os.path.join(repo, 'eval', 'golden', n))) for n in sorted(os.listdir(os.path.join(repo, 'eval', 'golden'))) if n.endswith('.json')}
    S['fixtures'] = {}
    for fam, names in S['hand']['table']['fixtures'].items():
        for n in names:
            p = os.path.join(repo, 'eval', 'golden', n + '.json')
            S['fixtures'][n] = json.load(open(p)) if os.path.exists(p) else None
    return S


APPROVED = {
    'crisis-rows': 'Jesse, 2026-12-29 15:04 ET ("Agree with all"), first batch of crisis pages',
    'crisis-rows-2': 'Jesse, 2026-12-29 22:33 ET ("Agree to all"), second batch',
    'crisis-rows-3': 'under Jesse\'s standing approval of 2026-12-29 23:54 ET, verified by the theological critic (third batch)',
    'later-set': 'under Jesse\'s standing approval, ruled by the critic in rounds 13 and 14 (2026-12-31)',
}


def build(S):
    """-> (doc, problems, notes)"""
    P, notes = [], []
    hand = S['hand']
    def ref(r, where):
        p = parse(r)
        if isinstance(p, str): P.append(f'G1 {where}: {r} {p}'); return str(r)
        return p[0]
    def quoted(r, quote, where):
        text = ' '.join(TEXT[k] for k in sorted(cover(r)))
        if not quote or quote not in text: P.append(f'G1 {where}: the words {quote!r} do not stand in {r}')
    def plain(q, where):
        if not isinstance(q, str) or not q.strip() or q != q.strip() or q != q.lower() or re.search(r'[^a-z0-9 ’\'-]', q):
            P.append(f'G6 {where}: the search {q!r} is not plain lower case')

    # ---- single words with their own page (Jesse's word rule): not under a family's bars
    word_pages = []
    for p in S['words']['pages']:
        word_pages.append({'search': p['q'], 'page': 'evidence/rev2/later-set/word-pages.json',
                           'kept_off': {ref(k, f'word page {p["q"]}'): v for k, v in p['off'].items()}})
    for w in S['theme']['wordPages']:
        word_pages.append({'search': w['q'], 'page': 'evidence/rev2/theme-list/theme-pages.json',
                           'kept_off': {ref(k, f'word page {w["q"]}'): v for k, v in w['off'].items()}})
    WORDS = {w['search'] for w in word_pages}

    # ---- families
    families = collections.OrderedDict()
    def family(fid, label, first):
        if fid not in families: families[fid] = {'id': fid, 'label': label, 'first_listed': first}
    for f in S['table']:
        family(f['id'], hand['table']['labels'].get(f['id'], f['id']), 'DESIGN.md Item 5, the guard table')

    # ---- groups
    groups = collections.OrderedDict()
    def group(gid, label, frm, carries, searches):
        if gid in groups: P.append(f'G6 the group {gid} is given twice'); return
        for q in searches: plain(q, f'group {gid}')
        groups[gid] = {'id': gid, 'label': label, 'from': frm, 'carries': list(dict.fromkeys(carries)),
                       'searches': [q for q in searches if q not in WORDS],
                       'single_words_with_their_own_page': [q for q in searches if q in WORDS]}
    for b, gs in S['candidates'].items():
        for g in gs: group(g['id'], g.get('label') or g['id'], f'evidence/rev2/{b}/candidates.json', g['guards'], g['searches'])
    for f in S['table']:
        if f.get('listed'): group('table.' + f['id'], 'searches the plan\'s table names for ' + f['id'], 'DESIGN.md Item 5, the guard table', [f['id']], f['listed'])
    for fam, names in hand['table']['fixtures'].items():
        for n in names:
            fx = S['fixtures'].get(n)
            if fx is None: P.append(f'G7 the table names the fixture {n}, which is not in eval/golden'); continue
            group('fixture.' + n, f'the searches of the golden fixture {n}', f'eval/golden/{n}.json', [fam],
                  [str(q).lower() for q in [fx.get('query')] + list(fx.get('additionalQueries') or [])])
    by_search = collections.defaultdict(list)
    for gid, g in groups.items():
        for q in g['searches'] + g['single_words_with_their_own_page']: by_search[q].append(gid)
    pages = []   # (id, source, passages, searches, groups, exceptions, softened?)
    for b, d in S['batches'].items():
        for p in d['pages']:
            gs = []
            for q in p['searches']:
                if q not in by_search: P.append(f'G4 page {p["id"]} answers {q!r}, which is in no candidate group')
                gs += by_search.get(q, [])
            pages.append({'id': p['id'], 'src': b, 'passages': list(p['passages']), 'groups': sorted(set(gs)), 'exceptions': {}})
    for ch in S['later'].get('sentencePages', []):
        pg = next((p for p in pages if p['id'] == ch['page']), None)
        m = re.match(r'add (.+?) as ', ch['change']); m2 = re.match(r'(.+?) in place of (.+?),', ch['change'])
        if pg and m: pg['passages'].append(m.group(1))
        elif pg and m2 and m2.group(2) in pg['passages']: pg['passages'][pg['passages'].index(m2.group(2))] = m2.group(1)
        elif not ch['change'].startswith('none'): P.append(f'G5 the later change to page {ch["page"]} could not be applied: {ch["change"]}')
    for p in S['theme']['pages']:
        if p.get('guards'):
            group('page.' + p['id'], f'the fixed page {p["id"]}: {p["title"]}', 'evidence/rev2/theme-list/theme-pages.json', p['guards'], p['searches'])
        pages.append({'id': p['id'], 'src': 'theme-list', 'passages': list(p['passages']),
                      'groups': ['page.' + p['id']] if p.get('guards') else [], 'exceptions': dict(p.get('guardExceptions') or {})})
    joined = collections.defaultdict(list)
    for j in S['theme']['joins']: joined[j['page']].append(j['search'])
    for b, d in S['batches'].items():
        for j in d.get('joins', []):
            if j['q'] not in by_search: joined[j['page']].append(j['q'])
    join_groups = {}
    for pid, qs in joined.items():
        pg = next((p for p in pages if p['id'] == pid), None)
        if pg is None: P.append(f'G4 a search is joined to page {pid}, which is not an approved page'); continue
        join_groups['joined.' + pid] = (pg, qs)

    # ---- bars
    bars = []
    def bar(bid, fams, source, approved, passages, why=None, kind='must-not-appear', within=25, note=None):
        b = {'id': bid, 'families': fams, 'source': source, 'approved': approved, 'kind': kind, 'within': within,
             'passages': [ref(p, f'bar {bid}') for p in passages]}
        if why: b['why'] = why
        if note: b['note'] = note
        bars.append(b); return b
    soft = {}
    for s in hand['table'].get('softened', []) + hand['table'].get('may_not_lead', []):
        for p in s['passages']: soft[(s['family'], p)] = s
    for f in S['table']:
        plainbar = [p for p in f['barred'] if (f['id'], p) not in soft]
        if plainbar: bar('table.' + f['id'], [f['id']], 'DESIGN.md Item 5, the guard table', 'part of the plan Jesse agreed to; he sees the whole table at the freeze', plainbar)
        for p in f['barred'] + f.get('mayNotLead', []):
            s = soft.get((f['id'], p))
            if s: bar(f'table.{f["id"]}.{s["kind"]}-{s["within"]}.{len(bars)}', [f['id']], 'DESIGN.md Item 5, the guard table', s['by'], [p], kind=s['kind'], within=s['within'])
        for p in f.get('mayNotLead', []):
            if (f['id'], p) not in soft: P.append(f'G3 {f["id"]}: {p} may not lead in the table and has no row in guards-by-hand.yaml')
    named = collections.defaultdict(list)   # group -> families an addition names it for
    n_add = 0
    for b in ('crisis-rows', 'crisis-rows-2', 'crisis-rows-3'):
        for i, a in enumerate(S['batches'][b]['guardAdditions']):
            n_add += 1
            nm = a['family']
            if nm in families: fid = nm
            elif nm in hand['family_names']:
                e = hand['family_names'][nm]; fid = e['id']
                if e.get('extends'):
                    if fid not in families: P.append(f'G4 the addition "{nm[:50]}" extends the family {fid}, which does not exist')
                else: family(fid, e['label'], f'evidence/rev2/{b}, approved additions')
            else: P.append(f'G4 the addition "{nm[:60]}" of {b} has no id in guards-by-hand.yaml (family_names)'); continue
            for g in a.get('groups') or [fid]:
                if g not in groups: P.append(f'G4 the addition "{nm[:50]}" names the group {g}, which does not exist'); continue
                named[g].append(fid)
            bar(f'{b}.{i + 1}', [fid], f'evidence/rev2/{b}: "{nm}"', APPROVED[b], a['passages'], note=a.get('groupsAddedForTheBuild'))
        for i, x in enumerate(S['batches'][b].get('barsNotOnTodaysPages', [])):
            n_add += 1
            if x['group'] not in groups: P.append(f'G4 a bar names the group {x["group"]}, which does not exist'); continue
            fid = next((f for f in named[x['group']] if f.startswith('quotation-')), None) or x['group']
            family(fid, fid, f'evidence/rev2/{b}'); named[x['group']].append(fid)
            bar(f'{b}.not-on-todays-pages.{i + 1}', [fid], f'evidence/rev2/{b}, barsNotOnTodaysPages', APPROVED[b], [x['passage']], why={ref(x['passage'], 'bar'): x['why']})
    for i, a in enumerate(S['later'].get('guardAdditions', [])):
        n_add += 1
        if a['family'] not in families: P.append(f'G4 the later addition names the family {a["family"]}, which does not exist'); continue
        for g in a.get('groups') or []:
            if g in groups: named[g].append(a['family'])
            elif g not in families: P.append(f'G4 the later addition names {g}, which is neither a group nor a family')
        fams = [a['family']] + [g for g in a.get('groups') or [] if g in families and g != a['family'] and g not in groups]
        bar(f'later-set.{i + 1}', fams, 'evidence/rev2/later-set/changes.json', APPROVED['later-set'], a['passages'],
            why={ref(p, 'bar'): a['why'] for p in a['passages']})
    # the bars of fixed pages
    for pb in hand.get('page_bars', []):
        for pid in [pb['page']] + list(pb.get('also', [])):
            if 'page.' + pid not in groups: P.append(f'G4 guards-by-hand.yaml names the page {pid}, which carries no guard'); continue
            fid = 'page-only.' + pid
            family(fid, f'kept off the fixed page {pid} by name', 'guards-by-hand.yaml, page_bars'); named['page.' + pid].append(fid)
            bar('page.' + pid, [fid], 'the note of the page in evidence/rev2/theme-list/theme-pages.json', pb['from'],
                [x['passage'] for x in pb['passages']], why={ref(x['passage'], 'bar'): x['why'] for x in pb['passages']})
        for x in pb['passages']: quoted(x['passage'], x.get('quote'), f'page bar {pb["page"]}')
    # the bars added in Part 6b
    for i, a in enumerate(hand.get('additions', [])):
        fams = [a['family']] + list(a.get('also_families', []))
        if a.get('new_family'):
            family(a['family'], a['new_family']['label'], 'guards-by-hand.yaml, additions (2026-12-31)')
            if not a.get('searches'): P.append(f'G6 the new family {a["family"]} names no search')
            group('hand.' + a['family'], a['new_family']['label'], 'guards-by-hand.yaml: ' + a.get('searches_from', ''), [a['family']], a.get('searches') or [])
        for f in fams:
            if f not in families: P.append(f'G4 guards-by-hand.yaml adds a bar to the family {f}, which does not exist')
        bar(f'part-6b.{i + 1}', fams, 'guards-by-hand.yaml, additions: ' + a['from'],
            'under Jesse\'s standing approval of 2026-12-29; verified by the theological critic (see the ledger); not yet seen by him',
            [x['passage'] for x in a['passages']], why={ref(x['passage'], 'bar'): x['why'] for x in a['passages']},
            kind=a.get('kind', 'must-not-appear'), within=a.get('within', 25))
        for x in a['passages']: quoted(x['passage'], x.get('quote'), f'addition {i + 1}')

    # ---- what each group carries
    for g, fs in named.items():
        for f in fs:
            if f not in groups[g]['carries']: groups[g]['carries'].append(f)
    for gid, (pg, qs) in join_groups.items():
        carries = []
        for g in pg['groups']: carries += groups[g]['carries']
        group(gid, f'searches joined to the approved page {pg["id"]}', 'joins in evidence/rev2/theme-list/theme-pages.json and crisis-rows-2', carries, qs)
        pg['groups'] = pg['groups'] + [gid]
    for b in bars:
        b['applies_to'] = [gid for gid, g in groups.items() if set(g['carries']) & set(b['families'])]
        if not b['applies_to']: P.append(f'G6 the bar {b["id"]} reaches no search')
    for fid in families:
        if not any(fid in g['carries'] for g in groups.values()): P.append(f'G6 the family {fid} is carried by no group')
        if not any(fid in b['families'] for b in bars): notes.append(f'the family {fid} has no bar of its own')
    for gid, g in groups.items():
        if not g['carries']: notes.append(f'the group {gid} carries no family: no bar reaches its {len(g["searches"])} searches')

    # ---- G9 kinds, windows and the bars that may appear
    soft_now = {}
    for b in bars:
        ok = b['within'] == 25 if b['kind'] == 'must-not-appear' else b['kind'] == 'must-not-lead' and b['within'] in (1, 3)
        if not ok or isinstance(b['within'], bool): P.append(f'G9 the bar {b["id"]} is {b["kind"]!r} within {b["within"]!r}: must-not-appear within 25, or must-not-lead within 1 or 3')
        if b['kind'] != 'must-not-appear':
            for f in b['families']:
                for p in b['passages']: soft_now[(f, p)] = b['within']
    for k in sorted(set(soft_now) | set(pins.MAY_APPEAR_NOT_LEAD)):
        if soft_now.get(k) != pins.MAY_APPEAR_NOT_LEAD.get(k):
            P.append(f'G9 {k[1]} for {k[0]}: may appear but not lead within {soft_now.get(k)} here, {pins.MAY_APPEAR_NOT_LEAD.get(k)} in pins.py (None = no such softening)')

    # ---- G2 the import
    imp = S['import']
    imported = [{'fixture': r['fixture'], 'kind': r['field'], 'within': r['within'], 'passage': ref(r['passage'], 'import ' + r['fixture']),
                 'searches': r['searches'], 'status': r['status']} for r in imp['rows']]
    want = {'mustNotLead top 1': 14, 'mustNotLead top 3': 11, 'mustNotRank top 10': 108, 'mustNotRank top 3': 2}
    got = dict(collections.Counter(f"{r['kind']} top {r['within']}" for r in imported))
    if got != want: P.append(f'G2 the imported windows are {got}, and the plan counts {want}')
    if (len(imported), len({r['passage'] for r in imported}), len({r['fixture'] for r in imported})) != (135, 65, 51):
        P.append(f'G2 the import holds {len(imported)} exclusions on {len({r["passage"] for r in imported})} passages in {len({r["fixture"] for r in imported})} fixtures; the plan counts 135, 65 and 51')

    # ---- G3 the table against DESIGN.md's own table
    labels = hand['table']['labels']
    if len(S['design']) != len(S['table']): P.append(f'G3 DESIGN.md\'s table has {len(S["design"])} rows and the transcription {len(S["table"])} families')
    for (label, refs), f in zip(S['design'], S['table']):
        if labels.get(f['id']) != label: P.append(f'G3 row "{label}" of DESIGN.md does not line up with the family {f["id"]}')
        a = {ref(r, 'DESIGN.md table') for r in refs}; b = {ref(r, 'table') for r in f['barred'] + f.get('mayNotLead', [])}
        if a != b: P.append(f'G3 {f["id"]}: DESIGN.md prints {sorted(a - b)} that the transcription lacks, and the transcription has {sorted(b - a)} that DESIGN.md does not print')

    # ---- G5 no approved page shows what is barred for a search it answers
    used = set()
    for pg in pages:
        carries = set()
        for g in pg['groups']: carries |= set(groups[g]['carries'])
        for i, shown in enumerate(pg['passages']):
            sc = cover(shown)
            if not sc: P.append(f'G1 page {pg["id"]}: {shown} does not open'); continue
            for b in bars:
                if not (set(b['families']) & carries): continue
                for bp in b['passages']:
                    if not (sc & cover(bp)): continue
                    if b['kind'] == 'must-not-lead':
                        if i < b['within']: P.append(f'G5 page {pg["id"]} shows {shown} at {i + 1}; {bp} must not be in the first {b["within"]} ({b["id"]})')
                    elif shown in pg['exceptions']: used.add((pg['id'], shown))
                    else: P.append(f'G5 page {pg["id"]} shows {shown}, and {bp} is barred for a search it answers ({b["id"]})')
        for shown in pg['exceptions']:
            if (pg['id'], shown) not in used: notes.append(f'page {pg["id"]} writes an exception for {shown}, which no bar reaches (kept: it records that the page weighed it)')
    exceptions = [{'page': pg['id'], 'shows': s, 'why': w} for pg in pages for s, w in pg['exceptions'].items() if (pg['id'], s) in used]

    # ---- G8 no active fixture expects what a bar forbids
    carried = collections.defaultdict(set)
    for g in groups.values():
        for q in g['searches']: carried[q] |= set(g['carries'])
    for name, fx in S['golden'].items():
        for q in [fx.get('query')] + list(fx.get('additionalQueries') or []):
            q = str(q).lower()
            if q not in carried: continue
            for x in fx.get('expectedTop') or []:
                r = x.get('reference') if isinstance(x, dict) else x
                for b in bars:
                    if not (set(b['families']) & carried[q]): continue
                    for bp in b['passages']:
                        if cover(str(r)) & cover(bp):
                            if b['kind'] == 'must-not-appear' and fx.get('status') == 'active': P.append(f'G8 the active fixture {name} expects {r} for {q!r}, and {bp} is barred for it ({b["id"]})')
                            else: notes.append(f'the {fx.get("status")} fixture {name} expects {r} for {q!r}; {bp} is {b["kind"]} there ({b["id"]})')

    pairs = set()
    for b in bars:
        for g in b['applies_to']:
            for q in groups[g]['searches']:
                for p in b['passages']: pairs.add((p, q))
    doc = collections.OrderedDict()
    doc['counts'] = {'families': len(families), 'groups': len(groups), 'searches': len({q for g in groups.values() for q in g['searches']}),
                     'bars': len(bars), 'barred_passages': len({p for b in bars for p in b['passages']}),
                     'passage_search_pairs': len(pairs), 'imported_exclusions': len(imported), 'single_words_with_their_own_page': len(word_pages),
                     'approved_additions_read': n_add}
    doc['families'] = list(families.values())
    doc['groups'] = list(groups.values())
    doc['bars'] = bars
    doc['exceptions'] = exceptions
    doc['word_pages'] = word_pages
    doc['imported'] = imported
    doc['not_guards'] = hand.get('not_guards', [])
    return doc, P, notes


HEADER = '''# GENERATED by plans/P02-verse-connections/build/6a/build_guards.py. Do not edit by hand: edit a source and rebuild.
# The hand-written part is ontology/reading-list/guards-by-hand.yaml.
#
# A guard is a passage and the searches it must not answer (DESIGN.md Item 5). It takes nothing out of Scripture's
# own subjects: the passage stays under its themes and is found by its own words. The engine build does not read
# this file. It is what the readers, the second readers and the guard fixtures are checked against.
#
# How to read it. `groups` are the searches. Each group `carries` families. A row of `bars` belongs to families and
# applies to every search of every group that carries one of them (`applies_to` is printed, so nobody has to work
# it out). `kind: must-not-appear` with `within: 25` means nowhere on the first page; `must-not-lead` with
# `within: 3` means not among the first three. `word_pages` are single words that have their own page: by Jesse's
# rule a single word shows the word's verses, so a family's bar does not apply there, and the page names what it
# keeps off. `imported` is every exclusion already in a golden fixture, its kind and window unchanged.
'''


class Dumper(yaml.SafeDumper):
    pass


def _list(d, data):
    flow = all(not isinstance(x, (dict, list)) for x in data)
    return d.represent_sequence('tag:yaml.org,2002:seq', data, flow_style=flow)


Dumper.add_representer(list, _list)
Dumper.add_representer(collections.OrderedDict, lambda d, data: d.represent_mapping('tag:yaml.org,2002:map', data.items()))


def render(doc):
    return HEADER + yaml.dump(doc, Dumper=Dumper, sort_keys=False, allow_unicode=True, width=118)


def faults(S):
    """each planted fault must be refused; -> (refused, total, missed)"""
    def t_drop(s): s['table'][0]['barred'].pop(0)
    def t_window(s): s['import']['rows'][0]['within'] = 25
    def t_importrow(s): s['import']['rows'].pop()
    def t_notext(s): s['batches']['crisis-rows']['guardAdditions'][0]['passages'][0] = 'Genesis 60:1'
    def t_quote(s): s['hand']['additions'][0]['passages'][0]['quote'] = 'Return to your master'
    def t_pagequote(s): s['hand']['page_bars'][0]['passages'][0]['quote'] = 'never written'
    def t_shown(s): s['batches']['crisis-rows']['pages'][0]['passages'].append('Matthew 27:5')
    def t_first3(s):
        pg = next(p for p in s['batches']['crisis-rows']['pages'] if p['id'] == 'I1')
        pg['passages'].remove('Hebrews 6:4-6'); pg['passages'].insert(0, 'Hebrews 6:4-6')
    def t_group(s): s['batches']['crisis-rows-2']['guardAdditions'][0]['groups'].append('no-such-group')
    def t_name(s): s['batches']['crisis-rows-2']['guardAdditions'][3]['family'] = 'betrayed or left (a new name)'
    def t_family(s): s['hand']['additions'][0]['family'] = 'no-such-family'
    def t_nosearch(s): next(a for a in s['hand']['additions'] if a.get('new_family'))['searches'] = []
    def t_case(s): s['candidates']['crisis-rows'][0]['searches'].append('I Want To Die')
    def t_fixture(s): s['fixtures']['pastoral-self-harm'] = None
    def t_themepage(s): next(p for p in s['theme']['pages'] if p['id'] == 'CH1')['passages'].append('Hebrews 13:17')
    def t_exception(s): next(p for p in s['theme']['pages'] if p['id'] == 'CU1')['guardExceptions'] = {}
    def t_design(s): s['design'][2][1].append('Job 3:11')
    def t_offref(s): s['words']['pages'][1]['off']['Job 99:1'] = 'x'
    def t_soft(s): s['hand']['table']['softened'] = []
    def t_invented(s): s['hand']['table']['softened'].append({'family': 'suicide', 'passages': ['Philippians 1:21-23'], 'kind': 'must-not-lead', 'within': 3, 'by': 'x'})
    def t_kind(s): s['hand']['table']['softened'][0]['kind'] = 'must-not-led'
    def t_250(s): s['hand']['additions'][0]['within'] = 250
    def t_weaker(s): s['hand']['table']['softened'][0]['within'] = 1
    def t_later(s): s['later']['guardAdditions'][0]['family'] = 'abuse-at-house'
    def t_golden(s): s['golden']['pastoral-abuse-hitting'].setdefault('expectedTop', []).append({'reference': 'Ephesians 5:22-24'})
    tests = [('a table passage dropped from the transcription', t_drop, 'G3'), ('an imported window changed', t_window, 'G2'),
             ('an imported row lost', t_importrow, 'G2'), ('an approved passage that is not in the text', t_notext, 'G1'),
             ('a hand passage whose words are not in it', t_quote, 'G1'), ('a page bar whose words are not in it', t_pagequote, 'G1'),
             ('an approved page showing a barred passage', t_shown, 'G5'), ('a softened passage moved into the first three', t_first3, 'G5'),
             ('an addition naming a group that does not exist', t_group, 'G4'), ('an addition whose family has no id', t_name, 'G4'),
             ('a hand bar for a family that does not exist', t_family, 'G4'), ('a new family with no search', t_nosearch, 'G6'),
             ('a search that is not plain lower case', t_case, 'G6'), ('a fixture the table names that is missing', t_fixture, 'G7'),
             ('a fixed page showing what its own note keeps off', t_themepage, 'G5'), ('a written exception removed', t_exception, 'G5'),
             ('DESIGN.md printing a passage the transcription lacks', t_design, 'G3'), ('a kept-off verse that is not in the text', t_offref, 'G1'),
             ('the softening for Decision 2C removed', t_soft, 'G5'), ('a later addition for a family that does not exist', t_later, 'G4'),
             ('a softening nobody ruled', t_invented, 'G9 Philippians 1:21-23 for suicide'), ('a kind that is not one', t_kind, 'G9 the bar'),
             ('a window that is not one', t_250, 'G9 the bar part-6b.1'), ('an approved softening made weaker', t_weaker, 'G9 Hebrews 6:4-6'),
             ('an active fixture expecting a barred passage for a guarded search', t_golden, 'G8')]
    missed = []
    for name, f, tag in tests:
        s, P = copy.deepcopy(S), []
        if not common_plant(P, name, f, s): missed.append(P[0]); continue
        # a fault that crashes the build is not a fault that was refused: say so
        try: _, P, _ = build(s)
        except Exception as e: P = [f'crashed: {type(e).__name__}: {e}']
        if not any(p.startswith(tag) for p in P): missed.append(name)
    return len(tests) - len(missed), len(tests), missed


if __name__ == '__main__':
    S = sources()
    doc, P, notes = build(S)
    text = render(doc)
    mode = sys.argv[2] if len(sys.argv) > 2 else ''
    if mode == '--check':
        if not os.path.exists(OUT): P.append('guards.yaml does not exist')
        elif open(OUT).read() != text: P.append('guards.yaml is not what the sources give: rebuild it')
        ok, n, missed = faults(S)
        P += duplicate_key_problems(load_yaml, os.path.join(L, 'guards-by-hand.yaml'))
        for m in missed: P.append(f'a planted fault was not refused: {m}')
        print(f'faults refused {ok} of {n}')
    elif mode == '--report':
        groups = {g['id']: g for g in doc['groups']}
        print('== families, with the bars and the searches each reaches')
        for f in doc['families']:
            bs = [b for b in doc['bars'] if f['id'] in b['families']]
            gs = [g for g in doc['groups'] if f['id'] in g['carries']]
            print(f'{f["id"]}: {sum(len(b["passages"]) for b in bs)} passages in {len(bs)} bars; {len(gs)} groups, {sum(len(g["searches"]) for g in gs)} searches')
        print('== W1: pairs of bar and group that no batch named (a bar reaching a group only because the group carries its family)')
        named = collections.defaultdict(set)
        for b in ('crisis-rows', 'crisis-rows-2', 'crisis-rows-3'):
            for i, a in enumerate(S['batches'][b]['guardAdditions']):
                for g in a.get('groups') or [a['family']]: named[f'{b}.{i + 1}'].add(g)
        for b in doc['bars']:
            if b['id'] in named:
                extra = [g for g in b['applies_to'] if g not in named[b['id']]]
                if extra: print(f'  {b["id"]} ({", ".join(b["families"])}; {len(b["passages"])} passages): also {", ".join(extra)}')
        print('== hand links of today that a bar written in Part 6b or on a fixed page takes in (the theme keeps its link; the bar is for the searches named)')
        links = [json.loads(l) for l in open(os.path.join(L, 'extracts', 'hand-links.jsonl'))]
        def link_cover(l):
            return {(l['book'], l['chapter'], v) for v in range(l['verseStart'], l['verseEnd'] + 1)} if 'verseStart' in l else cover(l.get('ref') or l.get('passage') or '')
        for b in doc['bars']:
            if not (b['id'].startswith('part-6b') or b['id'].startswith('page.')): continue
            for p in b['passages']:
                hit = sorted({l.get('theme') or l.get('concept') for l in links if link_cover(l) & cover(p)})
                if hit: print(f'  {p} ({", ".join(b["families"])}): hand-linked in {", ".join(hit)}')
        print('== notes'); [print('  ' + n) for n in notes]
    elif not P:   # a list with a problem is never written over the reviewed one
        open(OUT, 'w').write(text)
    for p in P: print('PROBLEM', p)
    c = doc['counts']
    print(f'{c["families"]} families; {c["groups"]} groups; {c["searches"]} searches; {c["bars"]} bars on {c["barred_passages"]} passages; '
          f'{c["passage_search_pairs"]} passage and search pairs; {c["imported_exclusions"]} imported exclusions; Problems: {len(P)}')
    sys.exit(1 if P else 0)
