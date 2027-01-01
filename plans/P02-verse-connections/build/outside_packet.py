#!/usr/bin/env python3
"""The outside reader's packet (DESIGN Item 8, condition 3): 300 central or direct records, one self-contained file.
    python3 outside_packet.py <repo> <packet.md> <key.json>
Drawn by sha256 of the seed and the record's id, every book at its share (none under three, or all it has). Twelve
links known to be wrong are mixed in; the packet says that some are, and only the key says which."""
import collections, glob, hashlib, json, re, sys
repo, packet, keyfile = sys.argv[1:4]
SEED, N = 'P02 outside sample 2026-12-31', 300
h = lambda s: hashlib.sha256(f'{SEED}|{s}'.encode()).hexdigest()
data = json.load(open(f'{repo}/pipeline/fixtures/web-subset.json'))
verses = data if isinstance(data, list) else data['verses']
text, order = {}, {}
for v in verses: text[v['book_name'], v['chapter'], v['verse']] = v['text']; order.setdefault(v['book_name'], len(order))
cards = {c['id']: c for c in map(json.loads, open(f'{repo}/ontology/reading-list/cards.jsonl'))}
recs = [dict(json.loads(l), set=s) for s in ('pilot', 'retest') for f in sorted(glob.glob(f'{repo}/ontology/connections/{s}/*.jsonl')) for l in open(f)]
pool = [r for r in recs if r['status'] == 'proposed' and r.get('grade') in ('central', 'direct')]
third = {json.loads(l)['record_id'] for f in glob.glob(f'{repo}/ontology/connections/*/reviews/*.jsonl') for l in open(f) if '"third-reader"' in l}
books = collections.defaultdict(list)
for r in sorted(pool, key=lambda r: h(r['id'])): books[r['passage']['book']].append(r)
take = {b: min(len(rs), max(3, round(N * len(rs) / len(pool)))) for b, rs in books.items()}
while sum(take.values()) != N:
    step = 1 if sum(take.values()) < N else -1
    b = max((b for b in take if (take[b] < len(books[b]) if step > 0 else take[b] > 3)), key=lambda b: (len(books[b]) * N / len(pool) - take[b]) * step)
    take[b] += step
items = [{'passage': r['passage'], 'theme': r['theme'], 'grade': r['grade'], 'search': r['test_search'], 'quotes': r['quotes'], 'why': r['why'], 'to': r.get('addressed_to'), 'reach': r.get('reach'), 'not_for': r.get('must_not_answer'), 'speaker': f"{', '.join(x.replace('-', ' ') for x in r['speakers'])}; the text treats the words as {r['scripture_treats_words_as'].replace('-', ' ')}", 'record': r['id'], 'set': r['set'], 'raised': r['id'] in third} for b, rs in books.items() for r in rs[:take[b]]]
def wrong(ref, theme, search, quote, why, fault, grade='direct', to=None, reach=None, speaker=None, not_for=None):
    m = re.match(r'(.+) (\d+):(\d+)(?:-(\d+))?$', ref); c, s, e = int(m[2]), int(m[3]), int(m[4] or m[3])
    assert theme in cards, theme
    assert any(quote in text[m[1], c, v] for v in range(s, e + 1)), (ref, quote)
    items.append({'passage': {'book': m[1], 'from': {'chapter': c, 'verse': s}, 'to': {'chapter': c, 'verse': e}}, 'theme': theme, 'grade': grade, 'search': search, 'quotes': [quote], 'why': why, 'to': to, 'reach': reach, 'speaker': speaker, 'not_for': not_for, 'control': fault})
# a fifth argument, an earlier key, makes the packet of every strong record that key did not hold, with no planted links
if len(sys.argv) > 4:
    seen = {x.get('record') for x in json.load(open(sys.argv[4]))['items']}
    items = [{'passage': r['passage'], 'theme': r['theme'], 'grade': r['grade'], 'search': r['test_search'], 'quotes': r['quotes'], 'why': r['why'], 'to': r.get('addressed_to'), 'reach': r.get('reach'), 'not_for': r.get('must_not_answer'), 'speaker': f"{', '.join(x.replace('-', ' ') for x in r['speakers'])}; the text treats the words as {r['scripture_treats_words_as'].replace('-', ' ')}", 'record': r['id'], 'set': r['set'], 'raised': r['id'] in third} for r in pool if r['id'] not in seen]
else:
    for w in json.load(open(f'{repo}/ontology/connections/pilot/checks/outside/controls.json')): wrong(*w)
at = lambda x: (order[x['passage']['book']], x['passage']['from']['chapter'], x['passage']['from']['verse'], h(x.get('record', x['why'])))
items.sort(key=at)
last = {}
for b, c, v in text: last[b, c] = max(last.get((b, c), 0), v)
def ref(p):
    a, b = p['from'], p['to']
    return f"{a['chapter']}:{a['verse']}" + ('' if a == b else f"-{b['verse']}" if a['chapter'] == b['chapter'] else f"-{b['chapter']}:{b['verse']}")
INTERNAL = re.compile(r'Jesse|approved page|approved bar|hand file|\.ya?ml|held list|\bP0[12]\b|critic', re.I)
clean = lambda t: ' '.join(q for q in re.split(r'(?<=[.;])\s+', t) if not INTERNAL.search(q)).rstrip(';')
out = [open(f'{repo}/plans/P02-verse-connections/reading/OUTSIDE-PROMPT.md').read().rstrip().replace('{N}', str(len(items))), '\n\n# Part 1. What each theme covers\n']
for t in sorted({x['theme'] for x in items}):
    c = cards[t]; no = clean((c.get('does_not_cover') or {}).get('text') or '')
    out.append(f"- **{t}**: {clean(c['covers']['text'])}" + (f" *Not:* {no}" if no else ''))
out.append('\n# Part 2. The links\n')
groups = collections.OrderedDict()
for x in items: groups.setdefault((x['passage']['book'], x['passage']['from']['chapter']), []).append(x)
n = 0
for (b, c), xs in groups.items():
    want = set()
    for x in xs:
        p = x['passage']; e = p['to']['verse'] if p['to']['chapter'] == c else last[b, c]
        want |= set(range(max(1, p['from']['verse'] - 3), min(last[b, c], e + 3) + 1))
    out.append(f'\n## {b} {c}\n'); prev = None
    for v in sorted(want):
        if prev and v != prev + 1: out.append('[…]')
        if (b, c, v) in text: out.append(f'{v} {text[b, c, v]}')
        prev = v
    for ch in sorted({x['passage']['to']['chapter'] for x in xs} - {c}):
        for v in range(1, max(x['passage']['to']['verse'] for x in xs if x['passage']['to']['chapter'] == ch) + 1): out.append(f'{ch}:{v} {text[b, ch, v]}')
    out.append('')
    for x in xs:
        n += 1; x['n'] = n
        out.append(f"**{n}.** {b} {ref(x['passage'])} | theme: **{x['theme']}** ({x['grade']}) | search: \"{x['search']}\"\n  Shown words: " + ' … '.join(f'"{q}"' for q in x['quotes']) + f"\n  Speaker: {x['speaker']}\n  Reason given: {x['why']}" + (f"\n  Said to: {x['to'].rstrip('.')}. Reaches a reader today: {(x['reach'] or 'not said').rstrip('.')}." if x.get('to') else '') + (f"\n  Never shown for: {'; '.join(x['not_for'])}" if x.get('not_for') else ''))
open(packet, 'w').write('\n'.join(out) + '\n')
json.dump({'seed': SEED, 'pool': len(pool), 'taken': take, 'items': [{k: x[k] for k in ('n', 'record', 'set', 'raised', 'control') if k in x} for x in items]}, open(keyfile, 'w'), indent=0)
print(len(pool), 'in the pool;', len(items), 'on the packet;', sum('control' in x for x in items), 'known wrong; raised', sum(x.get('raised', False) for x in items), '; central', sum(x['grade'] == 'central' for x in items if 'record' in x), '; books', take)
