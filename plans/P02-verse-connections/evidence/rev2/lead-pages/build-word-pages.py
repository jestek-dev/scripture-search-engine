"""Builds word-pages.json from follow-lists-v1-allowlist.json under Jesse's rule of 2026-12-29 (19:16 ET):
a single word shows the chosen passages first and then EVERY verse that holds the word, at lower priority.
Order after the lead: (1) 'first' = the verses read and chosen as safe (the old follow list, with his additions);
(2) 'lower' = every other verse that holds the word: plain uses first, hard ones after, each group in Bible order;
(3) 'last' = verses he named for the lowest place. 'off' = kept off by his answer of 2026-12-29 19:54 ET (five verses), or a phrase with no verse of its own.
A verse that misleads alone is shown inside its passage ('showAs').
Usage (from this folder): python3 -I build-word-pages.py <repo>"""
import json, re, sqlite3, sys
db = sqlite3.connect(f'file:{sys.argv[1]}/pipeline/output/fixture.db?mode=ro', uri=True)
books = [r[0] for r in db.execute('select name from books order by id')]
def norm(r):
    m = re.match(r'(.+) (\d+):(\d+)(?:-(\d+))?$', r); return m.group(1), int(m.group(2)), int(m.group(3)), int(m.group(4) or m.group(3))
def key(r): b, c, v, _ = norm(r); return books.index(b), c, v
def ov(x, y):
    a, b = norm(x), norm(y); return a[0] == b[0] and a[1] == b[1] and a[2] <= b[3] and b[2] <= a[3]
v1 = json.load(open('follow-lists-v1-allowlist.json')); cand = json.load(open('follow-candidates.json'))
PLAIN = {'other-sense', 'law', 'duplicate', 'fragment', 'elsewhere'}
HARD = {'verdict', 'judgment', 'cause', 'false-promise', 'tells-not-to', 'bleak', 'dying'}
SHOW_AS = {  # a verse shown inside its passage, so that it does not mislead alone
 'Deuteronomy 24:1': 'Deuteronomy 24:1-4', 'Deuteronomy 24:3': 'Deuteronomy 24:1-4',
 'Lamentations 3:32': 'Lamentations 3:31-33', 'Lamentations 3:33': 'Lamentations 3:31-33',
 'Mark 10:2': 'Mark 10:2-9', 'Mark 10:4': 'Mark 10:2-9', 'Mark 10:11': 'Mark 10:11-12', 'Mark 10:12': 'Mark 10:11-12',
 'Matthew 5:31': 'Matthew 5:31-32', 'Luke 22:45': 'Luke 22:45-46', '1 Peter 1:6': '1 Peter 1:3-7'}
FIRST = {  # the chosen verses, with Jesse's additions of 2026-12-29 on `divorced`, and the second reader's of round 3
 'divorced': ['Leviticus 22:13', 'Matthew 19:3-9', 'Mark 10:2-12', 'Luke 16:18', 'Malachi 2:13-16'],
 'grieving': ['2 Samuel 19:2', 'Zechariah 12:10', '1 Peter 1:3-7']}
LAST = {'divorced': ['Numbers 30:9'], 'divorce': ['Numbers 30:9']}  # his words: 'lowest priority on Numbers but still include'
# second reader, round 3: verses whose first category put them in the wrong group
TO_HARD = {'grieving': ['Genesis 6:6', 'Zephaniah 3:18', 'Isaiah 63:10', '1 Samuel 20:3', 'Psalms 95:10'], 'being hurt': ['Genesis 31:29', 'Revelation 9:4'],
           'giving up': ['2 Kings 6:29'], 'divorced': ['Jeremiah 3:8', 'Deuteronomy 24:1-4'], 'divorce': ['Deuteronomy 24:1-4'], 'grief': ['Ecclesiastes 1:18']}
TO_PLAIN = {'worthless': ['1 Corinthians 3:20']}
HEAD_PLAIN = {'being hurt': ['Isaiah 65:25'], 'divorce': ['Mark 10:2-9'], 'divorced': ['Matthew 5:31-32']}
END_HARD = {'grieving': ['Lamentations 3:31-33']}
OFF = {  # kept off by Jesse's answer on the card of 2026-12-29, 19:54 ET ('Keep these five off')
 'giving up': {'Job 3:11': "kept off by Jesse, card of 2026-12-29 19:54 ET: 'Why didn't I give up the spirit when my mother bore me?'", 'Job 10:18': "kept off by Jesse, card of 2026-12-29 19:54 ET: 'I wish I had given up the spirit'", 'Job 11:20': "kept off by Jesse, card of 2026-12-29 19:54 ET (he had approved this bar earlier the same day): 'Their hope will be the giving up of the spirit'"},
 'being hurt': {'Jeremiah 30:12': "kept off by Jesse, card of 2026-12-29 19:54 ET (he had approved this bar earlier the same day): 'Your hurt is incurable'",
                'Proverbs 23:35': "kept off by Jesse, card of 2026-12-29 19:54 ET (named by the second reader, round 3): 'They beat me, and I don't feel it! ... I will look for more'; it means more wine, but alone it reads as seeking more blows"},
 'not good enough': {'Isaiah 30:14': "a phrase, and no verse holds it; the one verse with 'good enough' is a bar he approved on 2026-12-29"}}
out = {'note': "Word pages under Jesse's rule of 2026-12-29: a single word (or a phrase that scripture itself holds) shows the chosen passages first, then every verse that holds the word, at lower priority. A sentence or question shows the chosen passages only. PROPOSED order; the rule is his.",
       'order': "lead, then themeFollow, then first, then lower, then last. Nothing that does not hold the word follows.", 'pages': []}
for pg in v1['pages']:
    q = pg['q']; lead = cand[q]['lead']
    first = FIRST.get(q, pg['follow']); off = OFF.get(q, {}); last = LAST.get(q, [])
    shown = lead + pg['themeFollow'] + first + last
    plain, hard = [], []
    for ref, (cat, why) in pg['leftOff'].items():
        if ref in off: continue
        r = SHOW_AS.get(ref, ref)
        if any(ov(r, s) for s in shown) or any(ov(ref, s) for s in shown): continue
        bucket = plain if cat in PLAIN else hard
        assert cat in PLAIN | HARD, cat
        if r in TO_HARD.get(q, []): bucket = hard
        if r in TO_PLAIN.get(q, []): bucket = plain
        if r not in plain + hard: bucket.append(r)
    hp = HEAD_PLAIN.get(q, []); eh = END_HARD.get(q, [])
    assert all(r in plain for r in hp) and all(r in hard for r in eh), q
    plain = hp + sorted([r for r in plain if r not in hp], key=key); hard = sorted([r for r in hard if r not in eh], key=key) + eh
    out['pages'].append({'q': q, 'batch': pg['batch'], 'word': pg['word'], 'leadFrom': cand[q]['leadFrom'], 'lead': lead,
        'themeFollow': pg['themeFollow'], 'themeLeftOff': pg.get('themeLeftOff', {}), 'first': first,
        'lowerPlain': plain, 'lowerHard': hard, 'last': last, 'off': off,
        'reasons': {r: w for r, w in pg['leftOff'].items()}})
# `addiction` (batch 2, page K1): a word page by Jesse's yes of 2026-12-29 23:28 ET. No verse prints 'addiction';
# 'addicted' stands in 1 Timothy 3:8 alone.
k1 = [x for x in json.load(open('../crisis-rows-2/pages.json'))['pages'] if x['id'] == 'K1'][0]
out['pages'].append({'q': 'addiction', 'batch': 2, 'word': r'\baddict(ed|ion|ions|s)?\b', 'leadFrom': 'K1', 'lead': k1['passages'],
    'themeFollow': [], 'themeLeftOff': {}, 'first': ['1 Timothy 3:8'], 'lowerPlain': [], 'lowerHard': [], 'last': [], 'off': {},
    'reasons': {}})
out['approvals'] = {'rule': "Jesse, 2026-12-29 19:16 ET (his notes and message)", 'off': "Jesse, 2026-12-29 19:54 ET, card: 'Keep these five off'",
    'order': "Jesse, 2026-12-29 23:28 ET: 'Yes' to 'after the chosen passages, put the verses that are safe read alone first, then plain uses of the word, then the harder ones'",
    'addiction': "Jesse, 2026-12-29 23:28 ET: 'Yes' to 1 Timothy 3:8 after the chosen passages",
    'leads': "first batch 2026-12-29 15:04 ET; second batch (J5, J6, Q1, K1) 2026-12-29 22:33 ET 'Agree to all'",
    'open': "whether `raped`, `miscarriage`, `stillbirth` stay chosen-passages-only (card)"}
out['note'] = out['note'].replace('PROPOSED order; the rule is his.', 'The rule, the verses kept off, and the order are all approved by him: see approvals.')
json.dump(out, open('word-pages.json', 'w'), indent=1, ensure_ascii=False)
for p in out['pages']: print(p['q'], '| first', len(p['first']), '| plain', len(p['lowerPlain']), '| hard', len(p['lowerHard']), '| last', len(p['last']), '| off', len(p['off']))
