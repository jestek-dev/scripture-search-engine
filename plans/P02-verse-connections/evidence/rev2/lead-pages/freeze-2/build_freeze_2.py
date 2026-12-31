#!/usr/bin/env python3
"""Builds pages.json: every approved page that the critic's second ruling changes, whole.

    python3 -I build_freeze_2.py <repo> [--check]

It reads the pages that stand today (the five approved files of the safety-fixes branch, at a pinned
commit, each checked by hash), applies ops.json in order, and then what section 6 of
../critic-ruling-2-outside-audits-2026-12-31.md says the operations cannot carry. Pages keep the shape
of the approved files, so the safety-fixes build can copy them as they are; `supersedes` names the page
each one replaces. It fails if a page leaves unaccounted a verse that prints a counted form, if a
reference stands on both sides, if two rows of a page overlap in a way the standing page did not, or if
a guard bars a row and the stay table gives no reason (or gives one that no guard needs).

`git fetch origin claude/project-thread-vfila3` first if the pinned commit is not in the clone.
"""
import copy, functools, hashlib, json, re, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = Path(sys.argv[1]).resolve()
AT = 'ccac920'
BASE = 'ontology/aliases/approved/'
APPROVED = {
    'crisis-pages-2026-12-29.json': None, 'crisis-pages-2026-12-29b-second-set.json': None, 'crisis-pages-2026-12-29c-amended.json': None,
    'crisis-pages-2026-12-29d-third-set.json': None, 'crisis-pages-2026-12-29e-word-pages.json': None, 'guard-families.json': None,
}
PINS = json.loads((HERE / 'inputs.json').read_text()) if (HERE / 'inputs.json').exists() else {}


def show(name):
    data = subprocess.run(['git', '-C', str(REPO), 'show', f'{AT}:{BASE}{name}'], capture_output=True, check=True).stdout
    sha = hashlib.sha256(data).hexdigest()
    if PINS.get(name) != sha: sys.exit(f'{name} at {AT} is not the file this build was read against: {sha}')
    return json.loads(data)


# ---- text and references ----
bible = json.loads((REPO / 'pipeline/fixtures/web-subset.json').read_text())
bible = bible if isinstance(bible, list) else bible['verses']
def norm(text): return ' '.join(re.sub(r'[^a-z0-9]+', ' ', re.sub(r"[’'‘]", '', text.lower())).split())
TEXT = {(v['book_name'], v['chapter'], v['verse']): f" {norm(v['text'])} " for v in bible}
BOOKS = {}
for k in TEXT: BOOKS.setdefault(k[0], []).append(k)
@functools.lru_cache(None)
def verses(ref):
    m = re.match(r'(.+?) (\d+):(\d+)(?:-(?:(\d+):)?(\d+))?$', ref)
    if not m: raise SystemExit(f'not a reference: {ref}')
    book, c, a, c2, z = m.groups(); first = (int(c), int(a)); last = (int(c2 or c), int(z or a))
    out = [k for k in BOOKS.get(book, []) if first <= k[1:] <= last]
    if not out or out[0][1:] != first or out[-1][1:] != last: raise SystemExit(f'not in the text: {ref}')
    return out
def name(key): return f'{key[0]} {key[1]}:{key[2]}'
def rng(row): return row if isinstance(row, str) else row['range']
def form(entry): return entry if isinstance(entry, str) else entry['form']
norm_ = functools.lru_cache(None)(norm)
def holds(key, forms): return any(f' {norm_(f)} ' in TEXT[key] for f in forms)
def counted(page): return [form(x) for k in ('wordForms', 'synonyms', 'oppositeWords') for x in page.get(k, [])]
def rows(page): return page['passages'] + [rng(x) for x in page.get('follows', [])]


# ---- the standing pages ----
standing, additions = {}, []
for file in list(APPROVED)[:5]:
    data = show(file)
    additions += data.get('guardAdditions', [])
    for page in data['pages']: standing[page['id'].lower()] = (page, data['approved'])
families = {f['id']: list(f['barred']) for f in show('guard-families.json')['families']}
for a in additions: families.setdefault(re.sub(r' \(new family\)$', '', a['family']), []).extend(a['passages'])

pages, came_off, log = {}, {}, []
def page_of(op_page):
    pid = re.sub('^crisis-', '', op_page)
    if pid not in pages:
        page, date = standing[pid]
        page = copy.deepcopy(page); page['supersedes'] = f"{date} {page['id']}"; pages[pid] = page
    return pages[pid]
def off_note(page, ref, why, kind):
    came_off.setdefault(page['id'], []).append({'ref': ref, 'kind': kind, 'why': why})
def find(page, ref):
    for key in ('passages', 'follows'):
        for i, row in enumerate(page.get(key, [])):
            if rng(row) == ref: return page[key], i
    raise SystemExit(f"{page['id']}: {ref} is not on the page")
def leave_off(page, ref, why):
    """`leftOff` names the verse that prints the counted words, not the whole passage."""
    forms = counted(page) if page.get('mode') == 'lead' else page['searches']
    keys = [name(v) for v in verses(ref) if holds(v, forms)]
    # an uncounted form no longer needs a reason on a word page; a search page always names its verse
    if not keys and page.get('mode') != 'lead': raise SystemExit(f'{page["id"]}: no verse of {ref} prints the search')
    for key in keys: page.setdefault('leftOff', {})[key] = why

stay_why = {}
for op in json.loads((HERE / 'ops.json').read_text()) + json.loads((HERE / 'ops-after.json').read_text()):
    if op.get('owner') == 'other-thread': continue
    page, kind, ref, why = page_of(op['page']), op['op'], op.get('ref'), op.get('why')
    if kind in ('off', 'uncount'):
        row_list, i = find(page, ref); del row_list[i]
        for form_, reason in op.get('dropForms', {}).items():
            before = len(page['synonyms']); page['synonyms'] = [s for s in page['synonyms'] if form(s) != form_]
            if len(page['synonyms']) != before - 1: raise SystemExit(f'{form_} is not a form of {page["id"]}')
            page.setdefault('notCounted', {})[form_] = reason  # notForms is for look-alikes of the page's own word
        leave_off(page, ref, why); off_note(page, ref, why, kind)
    elif kind == 'widen':
        row_list, i = find(page, ref)
        row_list[i] = op['to'] if isinstance(row_list[i], str) else {**row_list[i], 'range': op['to'], 'themeRange': ref}
        for gone in op.get('absorbs', []):
            gone_list, j = find(page, gone)
            if not set(verses(gone)) <= set(verses(op['to'])): raise SystemExit(f'{gone} is not inside {op["to"]}')
            del gone_list[j]
        if ref in page.get('notInFirstThree', []): page['notInFirstThree'] = [op['to'] if r == ref else r for r in page['notInFirstThree']]
        if ref in page.get('new', []): page['new'] = [op['to'] if r == ref else r for r in page['new']]
    elif kind == 'move':
        row_list, i = find(page, ref); row = row_list.pop(i)
        after_list, j = find(page, op['after'])
        if after_list is not row_list: raise SystemExit(f'{page["id"]}: {ref} would leave its part of the page')
        after_list.insert(j + 1, row)
    elif kind == 'add':
        row_list, i = find(page, op['after']); row_list.insert(i + 1, ref)
        for v in verses(ref): page.get('leftOff', {}).pop(name(v), None)
    elif kind == 'reason':
        if ref not in page['leftOff']: raise SystemExit(f'{page["id"]}: {ref} is not left off')
        page['leftOff'][ref] = why
    elif kind == 'opposite':
        for s in op.get('replaces', []):
            page['synonyms'] = [x for x in page['synonyms'] if form(x) != s]
        page.setdefault('oppositeWords', [])
        if op['word'] not in [form(x) for x in page['oppositeWords']]: page['oppositeWords'].append({'form': op['word'], 'why': op['why']})
        if not any(holds(v, [op['word']]) for v in verses(ref)): raise SystemExit(f'{ref} does not print "{op["word"]}"')
    elif kind == 'relabel':
        for x in page['synonyms']:
            if form(x) == op['form']: x.update({'form': op['to'], 'why': why}); break
        else: raise SystemExit(f'{op["form"]} is not a form of {page["id"]}')
    elif kind == 'stay':
        find(page, ref); stay_why[(page['id'], ref)] = why
    elif kind == 'newpage':
        key = page['searches'].pop(op['key'] - 1)
        if key != op['search']: raise SystemExit(f'key {op["key"]} of {page["id"]} is "{key}"')
        like = standing[re.sub('^crisis-', '', op['like'])][0]
        pages[op['id'].lower()] = {'id': op['id'], 'title': op['title'], 'from': op['from'], 'condition': op['condition'], 'passages': op['passages'],
            'new': [], 'searches': [key], 'movedFrom': page['id'], 'why': why, 'families': sorted(set(like['families']) | set(page['families']))}
    elif kind == 'text':
        *path, last = op['field']; at = page
        for f in path: at = at[f]
        if 'old' in op and op['old'] not in at[last]: raise SystemExit(f'{page["id"]}: "{op["old"]}" is not in {last}')
        at[last] = at[last].replace(op['old'], op['text'], 1) if 'old' in op else op['text']
    elif kind == 'bars':
        guard = {'family': op['family'], 'passages': op['passages'], 'pages': [page['id']], 'searches': page['searches'], 'why': why}
        families[op['family']] = op['passages']; page['families'] = sorted({*page['families'], op['family']})
        new_guards = [guard]
    else: raise SystemExit(f'unknown operation {kind}')
for p in pages.values():
    if 'phraseVerses' in p: p['phraseVerses']['follows'] = [r for r in p['phraseVerses']['follows'] if r in p['passages']]

# ---- checks ----
problems = []
def overlaps(page):
    seen, out = {}, set()
    for r in rows(page):
        for v in verses(r):
            if v in seen: out.add((name(v)))
            seen[v] = r
    return out
for pid, page in pages.items():
    before = standing[pid][0] if pid in standing else page; r = rows(page)
    if len(set(r)) != len(r): problems.append(f'{pid}: a row stands twice')
    new = overlaps(page) - overlaps(before)
    if new: problems.append(f'{pid}: rows now overlap at {sorted(new)}')
    if page.get('mode') == 'lead':
        forms = counted(page); shown = {v for x in r for v in verses(x)}; off = {v for x in page.get('leftOff', {}) for v in verses(x)}
        for v in TEXT:
            if holds(v, forms) and v not in shown and v not in off: problems.append(f'{pid}: {name(v)} prints a counted form and is neither shown nor left off')
        for v in shown & off: problems.append(f'{pid}: {name(v)} is shown and left off')
        for v in off:
            if not holds(v, forms): problems.append(f'{pid}: {name(v)} is left off and prints no counted form')
        for f in forms:
            if not any(holds(v, [f]) for v in TEXT) and norm(f) != norm(page['searches'][0]) and f not in counted(before): problems.append(f'{pid}: no verse prints "{f}"')
        for x in page.get('follows', []):
            if isinstance(x, str) and not any(holds(v, forms) for v in verses(x)): problems.append(f'{pid}: {x} follows and prints no counted form')
if len({s for p in pages.values() for s in p['searches']}) != sum(len(p['searches']) for p in pages.values()): problems.append('a search stands on two pages')

# One stay table for every approved page, changed or not, that keeps a verse a guard family bars.
spare = json.loads((HERE / 'stay-spare.json').read_text())
now = {**{pid: s[0] for pid, s in standing.items()}, **pages}
stay, used = [], set()
for pid in sorted(now):
    page = now[pid]
    for fam in page['families']:
        for bar in families[fam]:
            bv = set(verses(bar))
            for row in rows(page):
                if not bv & set(verses(row)): continue
                key = (page['id'], row); why = stay_why.get(key) or spare.get(f'{page["id"]} | {row}')
                if why is None: problems.append(f'{page["id"]}: {row} is barred by {fam} ({bar}) and no reason keeps it'); continue
                used.add(key)
                if not any(s['page'] == page['id'] and s['ref'] == bar for s in stay): stay.append({'page': page['id'], 'ref': bar, 'row': row, 'why': why})
not_needed = [{'page': p, 'row': r} for p, r in stay_why if (p, r) not in used]

out = {
    'note': "The approved pages that change after the two outside audits, whole, in the shape of the approved files. Built by build_freeze_2.py from the standing pages and ops.json (the critic's second ruling, 2026-12-31). A `stay` table here replaces every earlier one.",
    'approvals': {
        'standing': "Jesse, 2026-12-29 23:54 ET: \"I approve these and all future decisions that you are going to make on scripture - word/phrase connections\", each verified by a separate critic.",
        'eleven': 'Jesse, 2026-12-31 11:41 ET, to the eleven questions of the safety fixes: "Agree with all".',
        'scopeOfAnswer7': 'Verses that hold the searched words in another meaning come off `giving up`, the page the question described. On a page of one word a verse that prints the word stays, low, unless it is off for harm or a held subject (his rule of 2026-12-29).'},
    'standingFrom': {'branch': 'claude/project-thread-vfila3', 'commit': AT, 'files': PINS},
    'guardAdditions': new_guards, 'stay': stay, 'stayNotNeeded': not_needed, 'cameOff': came_off,
    'rowCounts': {p['id']: {'before': len(rows(standing[pid][0])) if pid in standing else 0, 'after': len(rows(p))} for pid, p in sorted(pages.items())},
    'pages': [pages[k] for k in sorted(pages)],
}
text = json.dumps(out, ensure_ascii=False, indent=1) + '\n'
target = HERE / 'pages.json'
for p in problems: print('PROBLEM', p)
if problems: sys.exit(1)
if '--check' in sys.argv:
    same = target.read_text() == text; print('pages.json', 'is up to date' if same else 'DIFFERS'); sys.exit(0 if same else 1)
target.write_text(text)
print(len(pages), 'pages; problems 0; sha256', hashlib.sha256(text.encode()).hexdigest())
print('rows', {k: f"{v['before']}->{v['after']}" for k, v in out['rowCounts'].items()})
print('stay', len(stay), '; not needed', not_needed)
