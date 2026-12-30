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
    plain=['Genesis 31:38', 'Job 21:10', '1 Corinthians 15:8-10'], hard=['Exodus 23:23-26'], off=dict(JOB316, **{'Hosea 9:14': "kept off by the critic (round 7c, reversing round 5; the build thread's reader asked the same), told to Jesse openly: a prayer asking God for miscarriages, 'Give them a miscarrying womb'. A wish for death is his own ground, and this one asks for this reader's exact loss. On a page this short nothing placed last is hidden"}),
    synonyms={'cast their young': 'Genesis 31:38: the same Hebrew verb as miscarry, of flocks', 'born at the wrong time / untimely birth': '1 Corinthians 15:8, Job 3:16: the word for a birth out of time'},
    notForms={'barren': 'a different thing', 'gives birth prematurely (Exodus 21:22)': 'its meaning is disputed; counting it would take a side'},
    notes={'Exodus 23:23-26': 'shown from verse 23 so that it is plainly a promise to Israel entering Canaan, not a verdict on the reader',
        'bars': 'Hosea 9:11 is barred for the sentences of this family (second batch); the single word shows 9:13-14, last, by his word rule'})
page('stillbirth', 2, r"\bstillb|untimely birth|born at the wrong time", 'N2', N2,
    plain=['1 Corinthians 15:8-10'], hard=['Ecclesiastes 6:3-5'], off=dict(JOB316, **{'Psalms 58:8': "kept off by the critic (round 7c, reversing round 5), told to Jesse openly: a curse wishing men dead, with a stillborn child as the picture"}),
    synonyms={'stillborn': 'Psalm 58:8, Ecclesiastes 6:3: the form this text prints', 'untimely birth / born at the wrong time': 'Job 3:16, 1 Corinthians 15:8: the same Hebrew word as stillborn, and its Greek counterpart'},
    notForms={'Numbers 12:12': 'a description, no such word', 'gives birth prematurely (Exodus 21:22)': 'its meaning is disputed; counting it would take a side'},
    notes={'Ecclesiastes 6:3-5': 'the cut keeps "this one has rest"; a comparison, not a wish for death', 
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
     'faint-hearted': ['Deuteronomy 20:8', '1 Thessalonians 5:14'],
     'give (someone) up: the word itself, with its object between': ['1 Kings 14:16', '2 Chronicles 30:7', 'Nehemiah 4:4', 'Isaiah 43:6', 'Jeremiah 24:9', 'Hosea 11:8', 'Acts 7:42', 'Acts 25:11', 'Romans 1:24', 'Romans 1:26', 'Romans 1:28', 'Galatians 2:20', 'Ephesians 4:19', 'Ephesians 5:2', 'Ephesians 5:25'], 'discouraged': ['Numbers 21:4', 'Numbers 32:7', 'Numbers 32:9', 'Deuteronomy 31:8', 'Isaiah 42:4', 'Colossians 3:21']},
   'first': ['Isaiah 40:28-31', '2 Corinthians 4:1', '2 Thessalonians 3:13', 'Hebrews 12:1-3', 'Deuteronomy 31:8', 'Deuteronomy 20:3-4', 'Jonah 2:7', '1 Thessalonians 5:14', 'Isaiah 42:3-4', 'Job 6:14', 'Isaiah 43:5-7', 'Hosea 11:8-9', 'Ephesians 5:2', 'Galatians 2:20'],
   'plain': ['Ephesians 5:25', 'Numbers 21:4', 'Numbers 32:7-9', 'Deuteronomy 20:8', 'Isaiah 7:4', 'Jeremiah 51:46', 'Ephesians 3:13', 'Colossians 3:21'], 'hard': ['Job 4:5', 'Hebrews 12:5-6', 'Acts 25:11', '1 Kings 14:16', 'Ephesians 4:19', '2 Chronicles 30:7', 'Nehemiah 4:4', 'Jeremiah 24:9', 'Acts 7:42', 'Romans 1:24-28'],
   'notForms': {'faint with hunger, thirst, battle or love (Judges 8:4, 1 Samuel 14:28, Matthew 15:32, Mark 8:3, Song of Solomon 2:5 and the like)': 'the body failing, a different sense',
     'the heart faint with sorrow or dread (Jeremiah 8:18, Lamentations 5:17, Job 23:16, Isaiah 1:5, Ezekiel 21:7)': 'grief or fear, not giving up',
     'the soul faints for God (Psalm 84:2, 119:81)': 'longing'},
   'notes': {'Hosea 11:8-9': "God's own 'How can I give you up, Ephraim?' (named by the build thread's reader)", 'Romans 1:24-28': "hard and low, never in the first 25: 'God gave them up'; one row", 
     'Ephesians 5:2': "'loved us and gave himself up for us'", 'Acts 25:11': "hard: 'I don't refuse to die' reads badly alone",
     'John 19:30': "stays hard, past row 25 (critic, round 7c; the build thread's reader wanted it in view): 'gave up his spirit' means he died, the wording of Job 3:11 and 10:18; Galatians 2:20 and Ephesians 5:2 bring the cross into view and say what it means", 'Mark 15:37': 'as John 19:30',
     'Isaiah 42:3-4': "shown with 'He won't break a bruised reed', which says who 'He' is", 'Hebrews 12:5-6': "hard, and shown to 'whom the Lord loves': it tells a sufferer they are being chastened"}},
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
SYN['divorced'] = dict(SYN['divorce'], first=[], firstTop=['Isaiah 54:5-6'])  # ahead of the adultery sayings (critic, round 7)
# `being hurt`: harm, injure, wound, where a person is the one hurt (critic, round 6). Every such verse is read and placed.
SYN['being hurt'] = {
 'synRegexes': {'harm': r"\bharm(s|ed|ing)?\b", 'injure, injury': r"\binjur(e|es|ed|ing|y|ies)\b", 'wound': r"\bwound(s|ed|ing)?\b", 'unharmed': r"\bunharmed\b"},
 'notFormVerses': {'Exodus 21:35': 'an animal', 'Exodus 22:10': 'an animal', 'Exodus 22:14': 'a borrowed thing or animal', 'Leviticus 22:22': 'an animal for offering',
   'Mark 15:46': "'wound him in the linen cloth': the verb to wind",
   'Revelation 7:2': 'the earth and the sea', 'Revelation 7:3': 'the earth, the sea, the trees'},
 'notForms': {'harmful (2 Kings 4:41, 1 Timothy 6:9, Revelation 16:2)': 'describes a thing, not a person being harmed', 'bruise, strike, beat, afflict, oppress': 'near, but each is its own word'},
 'remove': ['Exodus 21:22'], 'plainTop': ['Ruth 2:22', 'Acts 16:28', 'Isaiah 65:25', 'Numbers 16:15', 'Luke 6:9'], 'lastEnd': ['Acts 18:9-10'],
 'first': ['Jeremiah 30:17', 'Isaiah 53:4-5', '1 Peter 2:24', 'Isaiah 30:26', 'Luke 10:33-34', 'Psalms 109:21-22', 'Psalms 71:12-14', 'Jeremiah 14:17', 'Romans 13:10', 'Matthew 15:30-31'],
 'plain': ['Psalms 71:23-24', 'Nehemiah 6:2', '1 Samuel 24:19', 'Acts 27:10', 'Acts 27:21', 'Psalms 121:6', 'Jonah 4:2', 'Luke 4:35', 'Acts 28:5', 'Revelation 2:11', 'Proverbs 3:30', 'Mark 3:4',
   'Genesis 26:29', 'Genesis 31:52', 'Genesis 42:4', 'Genesis 42:38', 'Genesis 44:29', 'Numbers 35:23', '1 Samuel 24:9', '1 Samuel 25:7', '1 Samuel 25:15',
   '2 Samuel 20:6', 'Esther 9:2', 'Proverbs 26:10', 'Ecclesiastes 5:13', 'Ecclesiastes 10:9', 'Jeremiah 38:4', 'Jeremiah 39:12', 'Zechariah 13:4-6', 'Mark 12:4', 'Luke 20:12', 'Acts 19:16', '1 Corinthians 8:12'],
 'plainLow': ['Judges 9:40', '1 Samuel 17:52', '1 Kings 22:34-35', '2 Kings 8:28-29', '2 Kings 9:15', '2 Chronicles 18:33', '2 Chronicles 22:5-6', '2 Chronicles 24:25', '2 Chronicles 35:23', 'Jeremiah 37:10',
   'Revelation 13:3', 'Revelation 13:12', 'Revelation 13:14'],
 'hard': ['Genesis 4:23', 'Exodus 21:22-25', 'Leviticus 24:19-20', 'Judges 15:3', '1 Samuel 25:34', 'Daniel 3:25', 'Proverbs 31:12', 'Leviticus 21:19', 'Deuteronomy 32:39', '1 Samuel 26:21', '2 Samuel 12:18', '2 Samuel 18:32', '1 Kings 20:37', '2 Kings 14:10', '1 Chronicles 16:19-22', 'Job 5:18', 'Job 9:17', 'Job 24:12',
   'Psalms 38:5', 'Psalms 105:12-15', 'Proverbs 1:33', 'Proverbs 6:33', 'Proverbs 7:26', 'Proverbs 13:20', 'Proverbs 27:6', 'Ecclesiastes 8:5', 'Isaiah 1:6', 'Jeremiah 6:7', 'Jeremiah 10:19', 'Jeremiah 25:6',
   'Jeremiah 30:14', 'Jeremiah 51:52', 'Lamentations 2:12', 'Ezekiel 21:14', 'Ezekiel 21:25', 'Ezekiel 21:29', 'Ezekiel 26:15', 'Ezekiel 28:9', 'Ezekiel 28:23', 'Ezekiel 30:24', 'Daniel 6:23', 'Hosea 5:13',
   'Hosea 6:1', 'Micah 6:13', 'Zechariah 12:3', '2 Corinthians 12:9-10', '1 Peter 3:13-14', 'Revelation 9:10', 'Revelation 9:19', 'Revelation 11:5'],
 'off': {'Jeremiah 15:18': "the same kind as Jeremiah 30:12, which Jesse keeps off: 'my wound incurable' (critic, round 6)",
   'Jeremiah 30:15': "the same oracle and the same kind as Jeremiah 30:12: 'Your pain is incurable' (critic, round 6)",
   'Micah 1:9': "the same kind as Jeremiah 30:12: 'her wounds are incurable' (critic, round 6)", 'Nahum 3:19': "the same kind as Jeremiah 30:12: 'There is no healing your wound' (critic, round 6)",
   'Job 34:6': "the same kind as Jeremiah 30:12: 'My wound is incurable', and Elihu's hostile report of Job (critic, round 7)",
   'Proverbs 20:30': "kept off by the critic (round 7), told to Jesse openly: a proverb, not a lament, of the kind 'being beaten' like Proverbs 23:35, which he keeps off: 'Wounding blows cleanse away evil, and beatings purge the innermost parts' tells a person being beaten that the beating does them good"},
 'notes': {'Jeremiah 30:17': "first: the LORD's own answer in the oracle whose verse 12 Jesse keeps off", 'Isaiah 53:4-5': "shown from verse 4, so that 'his wounds' has its subject",
   'Luke 10:33-34': 'the Samaritan who bound up the wounds', 'Psalms 109:21-22': "a prayer: 'deliver me; for I am poor and needy. My heart is wounded within me'", 'Romans 13:10': "'Love doesn't harm a neighbor'",
   '1 Samuel 26:21': "hard: Saul's promise 'I will no more do you harm'. David did not go back (27:1). Alone it reads as an abuser's promise to be trusted",
   'Psalms 105:12-15': "hard: 'Do my prophets no harm' is used to silence people harmed by leaders; shown from verse 12 so that it is plainly about the patriarchs", '1 Chronicles 16:19-22': 'as Psalm 105:12-15',
   'Proverbs 27:6': "hard: 'The wounds of a friend are faithful' is about honest rebuke; alone it excuses the one who wounds", '2 Corinthians 12:9-10': "hard: 'I take pleasure ... in injuries'; shown with 'My grace is sufficient for you'",
   '1 Peter 3:13-14': "hard: 'who will harm you if you ... good' reads as a verdict; shown with 'even if you should suffer ... you are blessed'", 'Jeremiah 30:14': "hard and low: 'I have wounded you ... for the greatness of your iniquity'; the same oracle as 30:12",
   'Exodus 21:22-25': "hard (critic, round 7): 'eye for eye' alone reads as leave to retaliate, which Jesus answers in Matthew 5:38-39; one row; it touches the held subject of abortion and takes no side",
   'Leviticus 24:19-20': 'hard, as Exodus 21:22-25', 'Acts 18:9-10': "the page's last row (critic, round 7): shown from verse 9, so that it is plainly said to Paul; it opens 'Don't be afraid'",
   'Daniel 3:25': 'hard, beside Daniel 6:22-23: a rescue that others did not get', 'Zechariah 13:4-6': 'shown from verse 4: in context a false prophet explains his scars',
   'Proverbs 31:12': 'hard: to a wife being hurt it can read as her duty to him', '1 Peter 2:24': 'kept to one verse: verses 18 to 20 commend enduring a beating', 'plainLow': 'wounds in battle and the wound of the beast in Revelation, plain and lowest of the plain'}}
# `grief`, `grieving`: sorrow and mourn (critic, round 6). One reading for both pages.
GS = {
 'synRegexes': {'sorrow': r"\bsorrow(s|ed|ing|ful|fully)?\b", 'mourn': r"\bmourn(s|ed|ing|er|ers|ful|fully)?\b", "grief, grieve (the other page's word)": r"\bgrief\b|\bgriev(e|es|ed|ing)\b"},
 'notFormVerses': dict({v: 'the pains of labour' for v in ['Isaiah 13:8', 'Jeremiah 13:21', 'Jeremiah 49:24', 'Hosea 13:13']},
   **{v: 'a land, a gate, a road, wine, pastures or the sea that mourns' for v in ['Isaiah 3:26', 'Isaiah 24:4', 'Isaiah 24:7', 'Isaiah 33:9', 'Jeremiah 4:28', 'Jeremiah 12:4', 'Jeremiah 12:11', 'Jeremiah 23:10',
     'Jeremiah 49:23', 'Lamentations 1:4', 'Hosea 4:3', 'Joel 1:10', 'Amos 1:2']}),
 'notForms': {'weep, lament, wail, anguish, sad': 'too broad, or each its own word (critic, round 6)'},
 'first': ['Isaiah 61:1-3', 'Exodus 3:7', 'Psalms 119:28', 'Jeremiah 31:12-13', 'Jeremiah 31:25', 'Isaiah 35:10', 'Isaiah 51:11', 'Isaiah 60:20', 'Isaiah 57:18-19', 'Psalms 30:10-12', 'Psalms 13:1-6', 'Psalms 42:9-11', 'Psalms 43:2-5',
   'Matthew 26:36-38', 'Mark 14:33-34', 'Acts 20:37-38', 'Genesis 23:2', '1 Chronicles 7:22', '1 Samuel 1:15', 'Ecclesiastes 3:4', 'Jeremiah 8:21'],
 'plainTop': ['John 16:20-22'],
 'plain': ['John 16:6', 'Isaiah 14:3', 'Isaiah 66:10', 'Isaiah 54:5-6', '1 Chronicles 4:9-10', 'Psalms 116:3-5', 'Psalms 38:6', 'Psalms 35:14', 'Psalms 39:2', 'Psalms 107:39', 'Job 5:11', 'Job 29:25', 'Job 30:28', 'Job 30:31', 'Job 17:7',
   'Genesis 50:10-11', 'Exodus 33:4', 'Numbers 14:39', 'Deuteronomy 26:14', 'Deuteronomy 34:8', '1 Samuel 25:1', '1 Samuel 28:3', '2 Samuel 1:12', '2 Samuel 3:31',
   '2 Samuel 13:37', '2 Samuel 14:2', '2 Samuel 19:1', '1 Kings 13:29-30', '2 Chronicles 6:29-30', '2 Chronicles 35:24', 'Ezra 10:6', 'Nehemiah 1:4', 'Nehemiah 2:2', 'Esther 4:3', 'Esther 6:12', 'Esther 9:22',
   'Esther 9:31', 'Proverbs 10:10', 'Proverbs 14:13', 'Jeremiah 8:18', 'Lamentations 5:15', 'Ezekiel 2:10', 'Daniel 10:2', 'Daniel 10:16', 'Joel 2:12-13', 'Zechariah 12:11-12', 'Matthew 9:15',
   'Matthew 11:17', 'Luke 7:32', 'Matthew 26:22', 'Mark 14:19', 'Mark 10:22', 'Mark 16:9-10', 'Luke 23:27', 'Romans 9:2', '2 Corinthians 2:1', '2 Corinthians 2:3',
   '2 Corinthians 2:5', '2 Corinthians 2:7', '2 Corinthians 6:10', '2 Corinthians 7:7'],
 'hardTop': ['Ecclesiastes 7:2-4'], 'remove': ['2 Corinthians 7:8', '2 Corinthians 7:9', '2 Corinthians 7:11', 'Nehemiah 8:10', 'Nehemiah 8:11', 'Isaiah 54:6', 'Lamentations 3:31-33'],
 'hard': ['Genesis 27:41', 'Genesis 42:38', 'Genesis 44:29', 'Genesis 44:31', '1 Corinthians 5:2', '2 Corinthians 12:21', '2 Corinthians 7:8-11', 'Genesis 37:34-35', 'Judges 11:38', '1 Samuel 6:19', '1 Samuel 16:1', '2 Samuel 11:26-27', '1 Kings 14:13', '1 Kings 14:18', 'Nehemiah 8:9-11', 'Job 9:28', 'Job 14:22', 'Job 21:17', 'Psalms 16:4',
   'Psalms 31:10', 'Psalms 32:10', 'Psalms 69:26', 'Psalms 90:10', 'Proverbs 23:29', 'Ecclesiastes 11:10', 'Ecclesiastes 12:5', 'Isaiah 16:7', 'Isaiah 19:8', 'Isaiah 22:12', 'Isaiah 29:2', 'Isaiah 50:11', 'Isaiah 65:14',
   'Jeremiah 6:26', 'Jeremiah 9:17', 'Jeremiah 14:2', 'Jeremiah 15:5', 'Jeremiah 16:5', 'Jeremiah 16:7', 'Jeremiah 45:3', 'Jeremiah 48:31', 'Lamentations 1:12', 'Lamentations 1:18', 'Lamentations 2:5', 'Ezekiel 7:12',
   'Ezekiel 7:27', 'Ezekiel 23:33', 'Ezekiel 27:31', 'Ezekiel 31:15', 'Hosea 9:4', 'Hosea 10:5', 'Joel 1:8', 'Joel 1:9', 'Joel 1:13', 'Amos 5:16', 'Amos 8:8', 'Amos 8:10', 'Amos 9:5', 'Micah 1:8', 'Nahum 3:7',
   'Zechariah 7:5', 'Malachi 3:14', 'Matthew 2:18', 'Matthew 24:30', 'Luke 6:25', 'Luke 8:52-55', 'Philippians 2:25-28', '1 Timothy 6:10', 'James 4:9', 'Revelation 1:7', 'Revelation 18:7',
   'Revelation 18:8', 'Revelation 18:11', 'Revelation 18:15', 'Revelation 18:19'],
 'lastFirst': ['Ezekiel 24:15-24', 'Lamentations 3:31-33'],
 'off': {'Jeremiah 20:18': "kept off by the critic (round 7): it closes a curse on the day of his birth (20:14-18); the same kind as Job 3:11 and 10:18, which Jesse keeps off `giving up`: 'Why did I come out of the womb to see labor and sorrow'"},
 'notes': {'Isaiah 61:1-3': "first: 'to comfort all who mourn'", 'Exodus 3:7': "'I know their sorrows'", 'Matthew 26:36-38': "Jesus himself: 'My soul is exceedingly sorrowful, even to death. Stay here and watch with me'",
   'Genesis 23:2': 'Abraham mourning and weeping for Sarah', '1 Chronicles 7:22': 'a father mourning many days, and his brothers coming to comfort him',
   'John 16:20-22': "shown whole (critic, round 6): in the passage 'I will see you again' is plainly Jesus speaking of himself; it stays off the chosen passages",
   'John 16:6': "alone: verse 7, 'It is to your advantage that I go away', would misread beside a death", 'Ecclesiastes 7:2-4': "top of hard (critic, round 7): true for the visitor to the house of mourning, cold to the one living in it",
   'Genesis 37:34-35': "hard: a father who refuses comfort, 'I will go down to Sheol to my son, mourning'", '1 Samuel 16:1': "hard: 'How long will you mourn for Saul' reads as God putting a limit on mourning",
   '1 Kings 14:13': "hard: a child's death decreed as judgment on his father's house", 'Luke 8:52-55': "hard: 'Don't weep. She isn't dead, but sleeping', to a parent whose child was not raised; shown to verse 55 so that it does not deny a death",
   'Lamentations 3:31-33': "the page's last row (critic, round 7): 'the Lord will not cast off forever ... he does not afflict willingly'", '2 Corinthians 7:8-11': 'hard, one row: sorrow over sin that leads to repentance, not bereavement',
   'Genesis 42:38': 'hard, with 44:29 and 44:31: the same father as Genesis 37:34-35', 'Nehemiah 8:9-11': "hard, one speech: 'Don't mourn, nor weep'", '1 Chronicles 4:9-10': "a mother's sorrow, with Jabez's prayer",
   'Philippians 2:25-28': 'hard: the friend who was spared', 'Matthew 2:18': "hard: 'she wouldn't be comforted, because they are no more'",
   'Ezekiel 24:15-24': "last of all, and whole: a sign commanded to one prophet, 'you shall neither mourn nor weep' for his wife. Ezekiel 24:18 stays off the sentence searches of a spouse's death"}}
SYN['grief'] = GS; SYN['grieving'] = GS
CROSS = {'grief': 'grieving', 'grieving': 'grief'}  # each page also holds the other's verses, in the group they already have (critic, round 7)
# `depression`, `depressed` (searches on approved page A): no verse prints either. PROPOSED for the critic: despair, a crushed spirit, heaviness (of spirit or heart).
DEP = dict(synonyms={'despair': ['1 Samuel 27:1', 'Psalms 42:5', 'Psalms 42:6', 'Psalms 42:11', 'Psalms 43:5', 'Ecclesiastes 2:20', '2 Corinthians 1:8', '2 Corinthians 4:8'],
     'a crushed spirit; crushes, breaks the spirit': ['Psalms 34:18', 'Proverbs 15:4', 'Proverbs 15:13', 'Proverbs 17:22', 'Proverbs 18:14'],
     'heaviness; a heavy heart; a heart weighed down': ['Psalms 69:20', 'Proverbs 12:25', 'Proverbs 14:13', 'Proverbs 25:20', 'Isaiah 61:3'],
     'overwhelmed, of a person, the spirit or the heart': ['Psalms 61:2', 'Psalms 77:3', 'Psalms 102:1', 'Psalms 142:3', 'Psalms 143:4']},
   notForms={'downcast, cast down, low, bowed down (Lamentations 3:20)': 'near, not counted: this text does not use them as names for the condition',
     'a broken spirit (Psalm 51:17)': 'contrition, a different thing', 'overwhelmed by horror, sins, waters or enemies (Psalm 55:5, 65:3, 124:4 and the like)': 'not the spirit or heart sinking',
     'sorrow, grief, anguish, darkness': 'broader or different; found by their own words'},
   notes={'Psalms 69:20': "never the page's end nor row 25: 'for comforters, but I found none'", 'Proverbs 18:14': "hard: 'a crushed spirit, who can bear?'",
     'Proverbs 17:22': "hard: to a depressed person it reads as 'cheer up'", 'Proverbs 25:20': 'rebukes forced cheer',
     'Psalms 142:3-7': "ends 'you will be good to me'", 'Psalms 102:1-2': "the prayer 'of the afflicted, when he is overwhelmed'; not further: verse 10 says 'you have ... thrown me away'", 'Psalms 143:4-8': 'ends in trust', })
for q in ('depression', 'depressed'):
    page(q, 2, r"\bdepress(ed|ion|ing)?\b", 'A', b1['A']['passages'], first=['Psalms 42:6-8', 'Psalms 42:11', '2 Corinthians 4:8-9', 'Isaiah 61:1-3', 'Psalms 61:2-3', 'Psalms 102:1-2', 'Psalms 142:3-7', 'Psalms 143:4-8', 'Proverbs 12:25', 'Psalms 43:5'],  # Psalms 43:5 is moved to the page's last row below (END)
         plain=['1 Samuel 27:1', 'Proverbs 14:13', 'Proverbs 15:13', 'Proverbs 15:4', 'Proverbs 25:20'], hard=['Psalms 77:3', 'Proverbs 17:22', 'Psalms 69:20', 'Proverbs 18:14', 'Ecclesiastes 2:20'], **DEP)
page('alcoholism', 2, r"\balcoholi", 'K1', b2['K1']['passages'], first=['Ephesians 5:18-20', 'Romans 13:13-14'], plain=['Luke 21:34-36', '1 Peter 4:3', 'Ecclesiastes 10:17', '1 Timothy 3:8', 'Titus 1:7', 'Titus 2:3'], hard=['Jeremiah 13:13', 'Ezekiel 23:33', 'Galatians 5:19-23'],
     synonyms={'drunkenness': ['Ecclesiastes 10:17', 'Jeremiah 13:13', 'Ezekiel 23:33', 'Luke 21:34', 'Romans 13:13', 'Galatians 5:21'],
        'drunken with wine; drunken binges (the habit)': ['Ephesians 5:18', '1 Peter 4:3'], 'addicted to, given to, enslaved to (much) wine': ['1 Timothy 3:8', 'Titus 1:7', 'Titus 2:3']},
     notForms={'drunkard': 'names the person; it would belong to a page for `alcoholic`', 'drunk or drunken of one occasion, or as a picture (Job 12:25, Isaiah 29:9, Acts 2:15, Revelation 17:6 and the like)': 'not the condition',
        'Proverbs 23:29-35': 'holds the verse Jesse keeps off `being hurt`, and does not name the condition'},
     notes={'Galatians 5:19-23': "hard: 'those who practice such things will not inherit God's Kingdom'; shown to verse 23 so that the page ends on the fruit of the Spirit, 'self-control'",
        'Romans 13:13-14': "ends 'put on the Lord Jesus Christ'", 'Ephesians 5:18-20': "the command with its remedy: 'be filled with the Spirit'", 'Luke 21:34-36': "Jesus: 'be careful, or your hearts will be loaded down with ... drunkenness'; ends 'praying that you may be counted worthy'"})
# `suicide`, `suicidal` (page A): no verse prints either; 'kill himself' is the plain equivalent (critic, round 7).
DONE = ['1 Samuel 31:4', '1 Samuel 31:5', '2 Samuel 17:23', '1 Kings 16:18', '1 Chronicles 10:4', '1 Chronicles 10:5', 'Matthew 27:5']
for q in ('suicide', 'suicidal'):
    page(q, 1, r"\bsuicid", 'A', b1['A']['passages'], first=['Acts 16:27-31'],
         off=dict({'John 8:22': "kept off by the critic (round 7): a taunt aimed at Jesus, 'Will he kill himself', which says nothing to this reader; the verses after it speak of dying in sin"},
             **{v: "kept off by the critic (round 7b), told to Jesse openly: a death by suicide that was carried out, with its means. Harm of the kind he keeps off (Job 3:11), and stronger" for v in DONE}),
         synonyms={'kill himself': ['John 8:22', 'Acts 16:27'], 'hanged himself; fell on his sword; burned the house over himself (the deaths that were carried out)': DONE},
         notForms={'asked another to kill him (Judges 9:54, 1 Samuel 31:4a)': 'a different act', 'Samson (Judges 16:30)': 'a death in battle against enemies; left off `let me die` already'},
         notes={'Acts 16:27-31': "the one place where a man about to kill himself is stopped: 'Don't harm yourself, for we are all here!', and then 'Believe in the Lord Jesus Christ, and you will be saved'. Verse 27 names a sword; told to Jesse"})
allv = db.execute("select k.name,v.chapter,v.verse,v.text from verses v join books k on k.id=v.book_id where v.translation_id=1 order by k.id,v.chapter,v.verse").fetchall()
base = {p['q']: {k: list(p[k]) for k in ('first', 'lowerPlain', 'lowerHard')} for p in out['pages']}
for pg in out['pages']:
    a = SYN.get(pg['q'])
    if not a: continue
    pg['notForms'] = a.get('notForms', {}); pg['notes'] = a.get('notes', {})
    if pg['q'] in CROSS:
        for k in ('first', 'lowerPlain', 'lowerHard'): pg[k] += [r for r in base[CROSS[pg['q']]][k] if not any(ov(r, x) for kk in ('first', 'lowerPlain', 'lowerHard') for x in pg[kk])]
    for k in ('first', 'lowerPlain', 'lowerHard'): pg[k] = [r for r in pg[k] if r not in a.get('remove', [])]
    if 'synRegexes' in a:
        pat = re.compile(pg['word'], re.I); nf = a.get('notFormVerses', {})
        pg['synRegexes'] = a['synRegexes']; pg['notFormVerses'] = nf
        pg['synonyms'] = {lab: [f'{b} {c}:{v}' for b, c, v, t in allv if re.search(rx, t, re.I) and not pat.search(t) and f'{b} {c}:{v}' not in nf] for lab, rx in a['synRegexes'].items()}
        srt = lambda rows: sorted(rows, key=key)
        pg['first'] += a.get('first', [])
        if pg['q'] in CROSS:
            pg['lowerPlain'] = a.get('plainTop', []) + srt(pg['lowerPlain'] + a.get('plain', [])); pg['lowerHard'] = a.get('hardTop', []) + srt(pg['lowerHard'] + a.get('hard', []))
        else:
            pg['lowerPlain'] = a.get('plainTop', []) + [r for r in pg['lowerPlain'] if r not in a.get('plainTop', [])] + srt(a.get('plain', [])) + a.get('plainLow', []); pg['lowerHard'] += srt(a.get('hard', []))
    else:
        pg['synonyms'] = a['synonyms']
        pg['first'] = a.get('firstTop', []) + pg['first'] + a.get('first', []); pg['lowerPlain'] += a.get('plain', []); pg['lowerHard'] += a.get('hard', [])
    pg['off'].update(a.get('off', {}))
    pg['last'] = a.get('lastFirst', []) + pg['last'] + a.get('lastEnd', [])
out['synonymsStatus'] = "Counted on every word page. `being hurt` (harm, injure, wound), `grief` and `grieving` (sorrow, mourn), `depression` and `depressed` (despair, a crushed spirit, heaviness) were read and placed on 2026-12-30 and are verified by the theological critic (round 7), as were `suicide` and `suicidal` ('kill himself'). `not good enough` is a sentence with no verse of its own and has no synonym list."
out['note'] = out['note'].replace('PROPOSED order; the rule is his.', 'The rule, the verses kept off, and the order are all approved by him: see approvals.')
# What stands in rows 22 to 25, the last rows an app shows if it asks for the engine's default of 25 (critic, round 7c). Within a group the order is free.
WIDEN = {'worthless': {'1 Samuel 30:22': '1 Samuel 30:22-24', '2 Samuel 6:22': '2 Samuel 6:21-22', 'James 1:26': 'James 1:26-27'}}
HARDFIRST = {'worthless': ['1 Samuel 10:27', '1 Samuel 25:17', 'James 1:26-27', '1 Samuel 30:22-24', '2 Samuel 6:21-22'],
             'divorced': ['Deuteronomy 24:1-4', 'Isaiah 50:1', 'Deuteronomy 22:13-19', 'Jeremiah 3:1', 'Jeremiah 3:8', 'Ezra 10:2-3', 'Ezra 10:18-19', 'Ezekiel 44:22', 'Leviticus 21:7', 'Leviticus 21:14'],
             'divorce': ['Deuteronomy 24:1-4', 'Isaiah 50:1', 'Deuteronomy 22:13-19', 'Jeremiah 3:1', 'Ezra 10:2-3', 'Ezra 10:18-19', 'Ezekiel 44:22', 'Jeremiah 3:8', 'Leviticus 21:7', 'Leviticus 21:14']}
SWAP = {'grief': ('2 Samuel 19:2', 'Matthew 26:36-38'), 'grieving': ('2 Samuel 19:2', 'Matthew 26:36-38')}
for pg in out['pages']:
    q = pg['q']
    for k in ('first', 'lowerPlain', 'lowerHard'): pg[k] = [WIDEN.get(q, {}).get(r, r) for r in pg[k]]
    if q in HARDFIRST:
        hf = HARDFIRST[q]
        assert all(r in pg['lowerHard'] for r in hf), (q, [r for r in hf if r not in pg['lowerHard']])
        pg['lowerHard'] = hf + [r for r in pg['lowerHard'] if r not in hf]
    if q in SWAP:
        a_, b_ = SWAP[q]; i, j = pg['first'].index(a_), pg['first'].index(b_); pg['first'][i], pg['first'][j] = b_, a_
    if q == 'worthless': pg.setdefault('notes', {}).update({'1 Samuel 30:22-24': "David overrules the 'worthless fellows': all share alike", '2 Samuel 6:21-22': "row 25: 'the LORD, who chose me'"})
    if q == 'divorced': pg.setdefault('notes', {}).update({'Numbers 30:9': "the page's last row, as Jesse asked ('lowest priority on Numbers but still include'); the critic calls it neutral: her word stands (round 7c). Leviticus 22:13, his own addition, keeps its high place on this page",
        'Leviticus 21:7': 'last of the hard rows: it sets a divorced woman beside a prostitute', 'Deuteronomy 22:28-29': "near last. Counted because 'put her away' is this text's phrase for divorce (Deuteronomy 22:19, Matthew 1:19); the build thread's reader refused it, the critic upheld it (round 7c); named to Jesse"})
    if q == 'divorce': pg.setdefault('notes', {}).update({'Leviticus 21:7': 'last of the hard rows: it sets a divorced woman beside a prostitute', 'Deuteronomy 22:28-29': "near last, seen on this page; Leviticus 22:13 follows as the final row; named to Jesse"})
# How each page ends (critic, round 7b): the last row is the last thing a hurting person reads.
# The build thread confirmed (2026-12-30, 00:36 ET) that a word page returns EVERY row; 25 is only the engine's default when an app names no number.
# So the list's last row is the end a person reads, on every page, and the first 25 rows are what an app that asks for fewer may show.
END = {'worthless': ('1 Peter 1:18-19', "redeemed 'with precious blood' (round 7b)"), 'divorce': ('Leviticus 22:13', 'the divorced daughter is received home and fed (round 7b)'),
       'giving up': ('Galatians 2:20', "'who loved me and gave himself up for me' (the critic's choice of last row seen, round 7c; Isaiah 40:28-31 keeps its high place)"),
       'depression': ('Psalms 43:5', "'Hope in God! For I shall still praise him' (round 7)"), 'depressed': ('Psalms 43:5', "'Hope in God! For I shall still praise him' (round 7)")}
CLOSE = {'raped': 'Psalms 10:17-18', 'miscarriage': 'Psalms 56:8', 'stillbirth': 'Psalms 56:8'}
for pg in out['pages']:
    if pg['q'] in END:
        r, why = END[pg['q']]; assert any(r in pg[k] for k in ('first', 'lowerPlain', 'lowerHard', 'last')), (pg['q'], r)
        for k in ('first', 'lowerPlain', 'lowerHard', 'last'): pg[k] = [x for x in pg[k] if x != r]
        pg['last'].append(r); pg.setdefault('notes', {})[r] = f"the page's last row: {why}"
    if pg['q'] in CLOSE:
        assert CLOSE[pg['q']] in pg['lead']; pg['close'] = CLOSE[pg['q']]
        pg['closeWhy'] = "No verse that prints the word makes a sound ending, so this chosen passage is the page's last row (critic, round 7b). The build cannot show a passage twice (apps key results by reference), so it shows it once, as the last row, and takes it out of its place among the chosen passages (build thread, 2026-12-30). Told to Jesse."
json.dump(out, open('word-pages.json', 'w'), indent=1, ensure_ascii=False)
for p in out['pages']: print(p['q'], '| first', len(p['first']), '| plain', len(p['lowerPlain']), '| hard', len(p['lowerHard']), '| last', len(p['last']), '| off', len(p['off']))
