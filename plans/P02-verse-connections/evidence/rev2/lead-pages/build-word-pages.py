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
# 'addicted' stands in 1 Timothy 3:8 alone. The lead is K1 as amended (../crisis-rows-2/pages-amended.json).
b2 = {x['id']: x for x in json.load(open('../crisis-rows-2/pages-amended.json'))['pages']}
b1 = {x['id']: x for x in json.load(open('../crisis-rows/pages-amended.json'))['pages']}
def page(q, batch, word, leadFrom, lead, first=(), plain=(), hard=(), last=(), off=None, **more):
    out['pages'].append(dict({'q': q, 'batch': batch, 'word': word, 'leadFrom': leadFrom, 'lead': lead, 'themeFollow': [], 'themeLeftOff': {},
        'first': list(first), 'lowerPlain': list(plain), 'lowerHard': list(hard), 'last': list(last), 'off': off or {}, 'reasons': {}}, **more))
page('addiction', 2, r'\baddict(ed|ion|ions|s)?\b', 'K1', b2['K1']['passages'], first=['1 Timothy 3:8'])
# Three more single words, by Jesse's rule restated 2026-12-29 23:54 ET ("include everything that contains that word or a very
# similar synonym"), decided under his standing approval and verified by the theological critic (round 5).
page('raped', 1, r"\brap(e|ed|es|ing)\b|\bravished\b(?! my heart)|forces her and lies|forced her and lay|forced his sister", 'DS', b1['DS']['passages'],
    first=['Deuteronomy 22:25-26', 'Lamentations 5:11'], hard=['2 Samuel 13:11-22', '2 Samuel 13:32', 'Judges 20:4-5'], last=['Isaiah 13:16', 'Zechariah 14:1-3'],
    synonyms={'ravished': 'Lamentations 5:11, Zechariah 14:2: the same act, in this text\'s older word', 'forces her / forced her / forced his sister': 'Deuteronomy 22:25, 2 Samuel 13:14, 13:22, 13:32: the same act, named by its force'},
    notForms={'ravished my heart (Song of Solomon 4:9)': 'a lover\'s praise, a different sense of the word', 'forced (labour, tribute)': 'a different sense; only the four verses named count',
        'humbled her (Genesis 34:2, Deuteronomy 21:14, 22:24, 22:29, Ezekiel 22:10)': 'considered and not counted: this text uses the phrase for several different acts, in Deuteronomy 22:24 of a woman the law treats as consenting; Genesis 34:2 is widely read as rape and is found by its own words',
        'abused her (Judges 19:25)': 'belongs to the word abused'},
    notes={'Deuteronomy 22:25-26': 'first: the law holds her guiltless and likens the act to murder. Stops before verse 27, which rests her innocence on her having cried out; many victims could not',
        '2 Samuel 13:11-22': 'the wrong told whole, with her protest, her grief, and David\'s anger; ends on the verse that names what was done',
        'Judges 20:4-5': 'stops before the dismemberment, told by the man who himself put her out',
        'Zechariah 14:1-3': 'last: the page closes on the LORD going out to fight those nations',
        'bars': 'Judges 20:5 and Isaiah 13:16 are barred for the sentences of this family (first batch); on the single word they show, low, by his word rule, as 1 Corinthians 3:20 does on `worthless`'})
N2 = b2['N2']['passages']
JOB316 = {'Job 3:16': "kept off by the theological critic's blocker: it is the same speech as Job 3:11, which Jesse keeps off (Job wishing he had never lived), and the next verses praise death as rest, to a grieving parent"}
page('miscarriage', 2, r"\bmiscarr|cast their young|born at the wrong time|untimely birth", 'N2', N2,
    plain=['Genesis 31:38', 'Job 21:10', '1 Corinthians 15:8-10'], hard=['Exodus 23:23-26'], last=['Hosea 9:13-14'], off=dict(JOB316),
    synonyms={'cast their young': 'Genesis 31:38: the same Hebrew verb as miscarry, of flocks', 'born at the wrong time / untimely birth': '1 Corinthians 15:8, Job 3:16: the word for a birth out of time'},
    notForms={'barren': 'a different thing', 'gives birth prematurely (Exodus 21:22)': 'its meaning is disputed; counting it would take a side'},
    notes={'Exodus 23:23-26': 'shown from verse 23 so that it is plainly a promise to Israel entering Canaan, not a verdict on the reader',
        'Hosea 9:13-14': 'last: it names Ephraim, a judgment on a nation; the cut leaves out "I will bereave them"',
        'bars': 'Hosea 9:11 is barred for the sentences of this family (second batch); the single word shows 9:13-14, last, by his word rule'})
page('stillbirth', 2, r"\bstillb|untimely birth|born at the wrong time", 'N2', N2,
    plain=['1 Corinthians 15:8-10'], hard=['Ecclesiastes 6:3-5'], last=['Psalms 58:6-8'], off=dict(JOB316),
    synonyms={'stillborn': 'Psalm 58:8, Ecclesiastes 6:3: the form this text prints', 'untimely birth / born at the wrong time': 'Job 3:16, 1 Corinthians 15:8: the same Hebrew word as stillborn, and its Greek counterpart'},
    notForms={'Numbers 12:12': 'a description, no such word', 'gives birth prematurely (Exodus 21:22)': 'its meaning is disputed; counting it would take a side'},
    notes={'Ecclesiastes 6:3-5': 'the cut keeps "this one has rest"; a comparison, not a wish for death', 'Psalms 58:6-8': 'last: the curse is on violent rulers, not on the child',
        'bars': 'Ecclesiastes 6:3 and Psalm 58:8 are barred for the sentences of this family (second batch); the single word shows them, low, by his word rule'})
out['approvals'] = {'rule': "Jesse, 2026-12-29 19:16 ET (his notes and message); restated 23:54 ET with 'or a very similar synonym'", 'off': "Jesse, 2026-12-29 19:54 ET, card: 'Keep these five off'",
    'order': "Jesse, 2026-12-29 23:28 ET: 'Yes' to 'after the chosen passages, put the verses that are safe read alone first, then plain uses of the word, then the harder ones'",
    'addiction': "Jesse, 2026-12-29 23:28 ET: 'Yes' to 1 Timothy 3:8 after the chosen passages",
    'leads': "first batch 2026-12-29 15:04 ET; second batch (J5, J6, Q1, K1, N2) 2026-12-29 22:33 ET 'Agree to all'; K1 and N2 as amended, approved 23:54 ET",
    'raped, miscarriage, stillbirth': "decided under Jesse's standing approval of 2026-12-29 23:54 ET; verified by the theological critic, round 5. The card that asked whether they stay chosen-passages-only was withdrawn: his restated rule names no exception. Job 3:16 is the one verse kept off, for the reason he gave for Job 3:11.",
    'synonyms': "decided under the same standing approval; see synonymsStatus for what is and is not yet counted"}
# Very similar synonyms for the ten earlier pages (Jesse, 2026-12-29 23:54 ET: "include everything that contains that word or
# a very similar synonym for it"). A synonym here is another word or short phrase of this text that means the same thing as
# the word typed. Each counted verse is named; each new row was placed by the same order (first, plain, hard, last).
SYN = {
 'hopeless': {'synonyms': {'no hope / without hope / hope is lost': ['Job 7:6', 'Job 13:15', 'Ezekiel 19:5', 'Ezekiel 37:11', 'Ephesians 2:12', '1 Thessalonians 4:13'],
     'despair': ['1 Samuel 27:1', 'Psalms 42:6', 'Psalms 42:11', 'Psalms 43:5', 'Ecclesiastes 2:20']},
   'first': ['Ezekiel 37:11-14', 'Psalms 42:6-8', 'Psalms 42:11', 'Psalms 43:5', 'Ephesians 2:12-13', '1 Thessalonians 4:13-14'], 'plain': ['1 Samuel 27:1', 'Ezekiel 19:5'],
   'hard': ['Ecclesiastes 2:20', 'Job 7:6'], 'lastFirst': ['Job 13:15-16'],
   'notForms': {'the hope of the wicked will perish (Job 8:13, Proverbs 10:28, 11:7)': 'about whose hope fails, not the word hopeless',
     'where is my hope, plucked my hope up (Job 17:15, 19:10)': 'near in feeling but not the same words; found by their own'},
   'notes': {'Ezekiel 37:11-14': "first of all: God's own answer to 'our hope is lost'", 'Job 13:15-16': "last, and shown with verse 16 ('This also will be my salvation'): resolve, not a wish for death; barred for the sentences of this family, shown low on the single word",
     'despair already in the lead': 'Psalm 42:5, 2 Corinthians 1:8 and 4:8'}},
 'worthless': {'synonyms': {'useless': ['Philemon 1:11', 'Hebrews 7:18', '1 Peter 1:18'], 'unprofitable': ['Job 15:3', 'Isaiah 30:6', 'Matthew 25:30', 'Romans 3:12', 'Titus 3:9'],
     'good for nothing / of no value / worth nothing / of little value / of little worth': ['Job 13:4', 'Job 24:25', 'Matthew 5:13', '1 Kings 10:21', 'Proverbs 10:20'], 'futile': ['Psalms 94:11']},
   'first': ['Philemon 1:10-11', '1 Peter 1:18-19'], 'plain': ['1 Kings 10:21', 'Job 13:4', 'Job 15:3', 'Job 24:25', 'Psalms 94:11', 'Isaiah 30:6-7', 'Titus 3:9', 'Hebrews 7:18-19'],
   'hard': ['Proverbs 10:20', 'Matthew 5:13', 'Romans 3:12'], 'lastFirst': ['Matthew 25:24-30'],
   'notForms': {'vain, vanity': 'empty or fleeting, a different idea', 'unprofitable for you (Hebrews 13:17)': 'means of no advantage, a different sense',
     'vile, nothing, no profit, not worthy': 'too broad or a different idea', 'not futile (1 Corinthians 15:10)': 'of grace that did not fail, a different sense'},
   'notes': {'Psalms 94:11': "1 Corinthians 3:20 quotes this verse with the word 'worthless'", 'Matthew 25:24-30': 'last, and whole, so that it is plainly about a servant who buried what he was given',
     'Isaiah 30:6-7': "names Egypt as the 'unprofitable people'"}},
 'giving up': {'synonyms': {'lose heart': ['Ephesians 3:13'], 'be weary in doing good': ['2 Thessalonians 3:13'],
     'faint, of the heart or courage': ['Deuteronomy 20:3', 'Job 4:5', 'Job 6:14', 'Isaiah 7:4', 'Isaiah 40:28', 'Isaiah 40:30', 'Isaiah 40:31', 'Jeremiah 51:46', 'Jonah 2:7', '2 Corinthians 4:1', 'Hebrews 12:3', 'Hebrews 12:5'],
     'faint-hearted': ['Deuteronomy 20:8', '1 Thessalonians 5:14'], 'discouraged': ['Numbers 21:4', 'Numbers 32:7', 'Numbers 32:9', 'Deuteronomy 31:8', 'Isaiah 42:4', 'Colossians 3:21']},
   'first': ['Isaiah 40:28-31', '2 Corinthians 4:1', '2 Thessalonians 3:13', 'Hebrews 12:1-3', 'Deuteronomy 31:8', 'Deuteronomy 20:3-4', 'Jonah 2:7', '1 Thessalonians 5:14', 'Isaiah 42:3-4', 'Job 6:14'],
   'plain': ['Numbers 21:4', 'Numbers 32:7-9', 'Deuteronomy 20:8', 'Isaiah 7:4', 'Jeremiah 51:46', 'Ephesians 3:13', 'Colossians 3:21'], 'hard': ['Job 4:5', 'Hebrews 12:5-6'],
   'notForms': {'faint with hunger, thirst, battle or love (Judges 8:4, 1 Samuel 14:28, Matthew 15:32, Mark 8:3, Song of Solomon 2:5 and the like)': 'the body failing, a different sense',
     'the heart faint with sorrow or dread (Jeremiah 8:18, Lamentations 5:17, Job 23:16, Isaiah 1:5, Ezekiel 21:7)': 'grief or fear, not giving up',
     'the soul faints for God (Psalm 84:2, 119:81)': 'longing'},
   'notes': {'Isaiah 42:3-4': "shown with 'He won't break a bruised reed', which says who 'He' is", 'Hebrews 12:5-6': "hard, and shown to 'whom the Lord loves': it tells a sufferer they are being chastened"}},
 'divorce': {'synonyms': {'put away (a wife)': ['Deuteronomy 22:19', 'Deuteronomy 22:29', 'Ezra 10:3', 'Ezra 10:19', 'Jeremiah 3:1', 'Ezekiel 44:22', 'Matthew 1:19'], 'cast off (a wife)': ['Isaiah 54:6']},
   'first': ['Isaiah 54:5-6'], 'plain': ['Matthew 1:19-20'], 'hard': ['Deuteronomy 22:13-19', 'Ezra 10:2-3', 'Ezra 10:18-19', 'Jeremiah 3:1', 'Ezekiel 44:22'], 'lastFirst': ['Deuteronomy 22:28-29'],
   'notForms': {'sent her away (Genesis 21:14, Exodus 18:2, Judges 11:38, Matthew 15:23)': 'a sending, not a divorce', 'put away her prostitution (Hosea 2:2)': 'a different object',
     'cast off (a city, a people, restraint)': 'only Isaiah 54:6 speaks of a wife'},
   'notes': {'Deuteronomy 22:13-19': 'whole, so that it shows the husband slandered her and is the one punished', 'Ezra 10:2-3': 'the speaker is Shecaniah, not God, and the matter is foreign wives',
     'Ezra 10:18-19': "so that 'guilty' refers to those marriages", 'Deuteronomy 22:28-29': 'near last: it limits the man and does not praise what he did; it stays barred on abuse and rape searches'}},
 'addiction': {'synonyms': {'enslaved to (much wine)': ['Titus 2:3'], 'given to wine': ['Titus 1:7']}, 'plain': ['Titus 1:7', 'Titus 2:3'],
   'notForms': {'bondservant of sin, brought into bondage (John 8:34, 2 Peter 2:19)': 'describes the thing but is not the word; John 8:34-36 and Romans 6:17-18 already lead the page',
     'drunkard, drunkenness, drinker': 'one kind of the thing, found by its own word'}},
}
SYN['divorced'] = SYN['divorce']
for pg in out['pages']:
    a = SYN.get(pg['q'])
    if not a: continue
    pg['synonyms'] = a['synonyms']; pg['notForms'] = a.get('notForms', {}); pg['notes'] = a.get('notes', {})
    pg['first'] += a.get('first', []); pg['lowerPlain'] += a.get('plain', []); pg['lowerHard'] += a.get('hard', [])
    pg['last'] = a.get('lastFirst', []) + pg['last']
out['synonymsStatus'] = "Counted on: hopeless, worthless, giving up, divorce, divorced, addiction, raped, miscarriage, stillbirth. NOT YET on `being hurt` (harm, injure, wound: about 135 verses) and `grief`, `grieving` (sorrow, mourn: about 200 verses): each verse there has to be read and placed, and that reading is not done."
out['note'] = out['note'].replace('PROPOSED order; the rule is his.', 'The rule, the verses kept off, and the order are all approved by him: see approvals.')
json.dump(out, open('word-pages.json', 'w'), indent=1, ensure_ascii=False)
for p in out['pages']: print(p['q'], '| first', len(p['first']), '| plain', len(p['lowerPlain']), '| hard', len(p['lowerHard']), '| last', len(p['last']), '| off', len(p['off']))
